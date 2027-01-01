import collections, json, math, os, pathlib, shutil, struct, subprocess, sys, tempfile

APPLY = "--apply" in sys.argv
undo_dir = pathlib.Path(".undo_cv_noise")

def analyze_bmp32(bmp_path):
    data = pathlib.Path(bmp_path).read_bytes()
    if len(data) < 54 or data[:2] != b"BM":
        return None
    offset = struct.unpack_from("<I", data, 10)[0]
    w, h = struct.unpack_from("<ii", data, 18)
    bpp = struct.unpack_from("<H", data, 28)[0]
    h = abs(h)
    if w != 32 or h != 32 or bpp not in (24, 32):
        return None
    step = bpp // 8
    row_stride = ((w * step + 3) // 4) * 4
    pixels = []
    for y in range(h):
        row_start = offset + y * row_stride
        row = []
        for x in range(w):
            i = row_start + x * step
            b, g, r = data[i], data[i + 1], data[i + 2]
            row.append((r, g, b))
        pixels.append(row)

    # 1. Corner & outer border uniformity (4 corners, 3x3 patches)
    corners = []
    for cy in (0, 29):
        for cx in (0, 29):
            patch = [pixels[y][x] for y in range(cy, cy + 3) for x in range(cx, cx + 3)]
            avg = tuple(sum(c[k] for c in patch) / 9.0 for k in range(3))
            corners.append(avg)
    top_bottom_diff = math.dist(corners[0], corners[2]) + math.dist(corners[1], corners[3])
    corner_spread = max(math.dist(a, b) for i, a in enumerate(corners) for b in corners[i + 1:])

    # 2. Quantized color concentration (4-bit per channel = 4096 bins)
    bins = collections.Counter()
    for row in pixels:
        for r, g, b in row:
            bins[(r >> 4, g >> 4, b >> 4)] += 1
    top8_share = sum(c for _, c in bins.most_common(8)) / 1024.0

    # 3. Neighbor gradient / micro-texture density
    diffs = 0
    for y in range(32):
        for x in range(31):
            if math.dist(pixels[y][x], pixels[y][x + 1]) > 18:
                diffs += 1
    edge_density = diffs / (32.0 * 31.0)

    # Photo / non-coat score:
    # Full-bleed photos have high corner spread (>80), low top8_share (<0.28), and high edge_density (>0.48)
    is_photo = (
        (corner_spread > 95 and top8_share < 0.30 and edge_density > 0.45)
        or (top_bottom_diff > 160 and top8_share < 0.24)
        or (top8_share < 0.16 and edge_density > 0.55)
    )
    return {
        "is_photo": is_photo,
        "corner_spread": round(corner_spread, 1),
        "top8_share": round(top8_share, 3),
        "edge_density": round(edge_density, 3),
    }

place_files = sorted(pathlib.Path("data").glob("*/places.json"))
candidates = []
for pf in place_files:
    iso = pf.parent.name
    manual_good = set()
    ov_path = pf.parent / "quality_overrides.tsv"
    if ov_path.exists():
        for line in ov_path.read_text().splitlines():
            parts = line.split("\t")
            if len(parts) >= 2 and not parts[0].startswith("@") and parts[1].strip() == "good":
                manual_good.add(parts[0].strip())
    try:
        places = json.loads(pf.read_text())
    except Exception:
        continue
    for idx, p in enumerate(places):
        lp = p.get("localPath") or ""
        if p.get("coatQuality") == "good" and lp.lower().endswith((".jpg", ".jpeg", ".png")) and p.get("name") not in manual_good:
            if os.path.exists(lp):
                candidates.append((pf, iso, idx, p, lp))

print(f"Scanning {len(candidates)} raster 'good' coats via 32x32 visual feature extraction...")
flagged = []
with tempfile.TemporaryDirectory() as tmp:
    for i, (pf, iso, idx, p, lp) in enumerate(candidates):
        bmp = os.path.join(tmp, f"img_{i % 64}.bmp")
        res = subprocess.run(["sips", "-z", "32", "32", "-s", "format", "bmp", lp, "--out", bmp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if res.returncode != 0:
            continue
        metrics = analyze_bmp32(bmp)
        if metrics and metrics["is_photo"]:
            flagged.append((pf, iso, idx, p, lp, metrics))

print(f"\nFlagged {len(flagged)} / {len(candidates)} raster coats as likely photographs / non-coats:")
for pf, iso, idx, p, lp, m in flagged[:30]:
    print(f"  [{iso.upper()}] {p.get('name')} -> {lp} (spread={m['corner_spread']}, top8={m['top8_share']}, edge={m['edge_density']})")

if APPLY and flagged:
    if undo_dir.exists():
        shutil.rmtree(undo_dir)
    undo_dir.mkdir(parents=True)
    by_pf = collections.defaultdict(list)
    for item in flagged:
        by_pf[item[0]].append(item)
    for pf, items in by_pf.items():
        iso = pf.parent.name
        shutil.copy2(pf, undo_dir / f"{iso}_places.json")
        places = json.loads(pf.read_text())
        for _, _, idx, _, lp, _ in items:
            pl = places[idx]
            fname = os.path.basename(lp)
            alts = pl.get("alternatives") or []
            if not any(a.get("file") == fname for a in alts):
                alts.append({"file": fname, "commons": f"https://wikimedia.org:{fname}"})
            pl["alternatives"] = alts
            pl["coatQuality"] = "noisy"
            pl["localPath"] = None
        pf.write_text(json.dumps(places, indent=2, ensure_ascii=False) + "\n")
    print(f"\nDemoted {len(flagged)} non-coat rasters to 'noisy' (kept in alternatives + backed up in .undo_cv_noise/).")
elif not APPLY:
    print("\nDry run complete. Run `python3 cv_filter_noncoats.py --apply` to demote them non-destructively.")
