import collections, concurrent.futures, json, math, os, pathlib, re, shutil, struct, subprocess, sys, tempfile, time

APPLY = "--apply" in sys.argv
APPLY_LIST = sys.argv[sys.argv.index("--apply-list") + 1] if "--apply-list" in sys.argv else None
undo_dir = pathlib.Path(".undo_cv_noise")

def apply_demotions(target_paths):
    target_set = set(target_paths)
    if undo_dir.exists():
        shutil.rmtree(undo_dir)
    undo_dir.mkdir(parents=True)
    demoted = 0
    for pf in sorted(pathlib.Path("data").glob("*/places.json")):
        iso = pf.parent.name
        places = json.loads(pf.read_text())
        changed = False
        for pl in places:
            lp = pl.get("localPath") or ""
            if lp in target_set and pl.get("coatQuality") == "good":
                if not changed:
                    shutil.copy2(pf, undo_dir / f"{iso}_places.json")
                    changed = True
                fname = os.path.basename(lp)
                alts = pl.get("alternatives") or []
                if not any(a.get("file") == fname for a in alts):
                    alts.append({"file": fname, "commons": f"https://wikimedia.org{fname}"})
                pl["alternatives"] = alts
                pl["coatQuality"] = "noisy"
                pl["localPath"] = None
                demoted += 1
        if changed:
            pf.write_text(json.dumps(places, indent=2, ensure_ascii=False) + "\n")
    print(f"Demoted {demoted} checked items to 'noisy' (kept in alternatives + backed up in .undo_cv_noise/).")

if APPLY_LIST is not None:
    apply_demotions(json.loads(APPLY_LIST))
    sys.exit(0)

NON_COAT_SVG_WORDS = re.compile(
    r"(^|[\s_.-])(map|maps|locator|location|karte|mapa|carte|logo|icon|flag|drapeau|bandeira|bandera|chart|graph|diagram|stub|wiktionary|wikipedia|commons-logo|blank|question_book)([\s_.-]|$)",
    re.I,
)
VB_RE = re.compile(r'\bviewBox=["\']\s*([0-9eE.+-]+)\s+([0-9eE.+-]+)\s+([0-9eE.+-]+)\s+([0-9eE.+-]+)\s*["\']', re.I)
PRIM_RE = re.compile(r"<(path|polygon|polyline|circle|ellipse|rect|use|image)\b", re.I)

def analyze_svg(svg_path, wiki_file):
    p = pathlib.Path(svg_path)
    try:
        raw = p.read_text(errors="ignore")
    except Exception:
        return None
    if NON_COAT_SVG_WORDS.search(wiki_file or "") or NON_COAT_SVG_WORDS.search(p.name):
        return {"reason": "svg-keyword"}
    m = VB_RE.search(raw[:4000])
    if m:
        _, _, vw, vh = map(float, m.groups())
        if vh > 0:
            ratio = vw / vh
            if ratio < 0.55 or ratio > 1.45:
                return {"reason": f"svg-aspect({ratio:.2f})"}
    prims = len(PRIM_RE.findall(raw))
    if len(raw) < 1500 and prims <= 2:
        return {"reason": f"svg-trivial(prims={prims})"}
    return None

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

    corners = []
    for cy in (0, 29):
        for cx in (0, 29):
            patch = [pixels[y][x] for y in range(cy, cy + 3) for x in range(cx, cx + 3)]
            avg = tuple(sum(c[k] for c in patch) / 9.0 for k in range(3))
            corners.append(avg)
    top_bottom_diff = math.dist(corners[0], corners[2]) + math.dist(corners[1], corners[3])
    corner_spread = max(math.dist(a, b) for i, a in enumerate(corners) for b in corners[i + 1:])

    bins = collections.Counter()
    for row in pixels:
        for r, g, b in row:
            bins[(r >> 4, g >> 4, b >> 4)] += 1
    top8_share = sum(c for _, c in bins.most_common(8)) / 1024.0

    diffs = 0
    for y in range(32):
        for x in range(31):
            if math.dist(pixels[y][x], pixels[y][x + 1]) > 18:
                diffs += 1
    edge_density = diffs / (32.0 * 31.0)

    is_photo = (
        (corner_spread > 210 and top_bottom_diff > 340)
        or (corner_spread > 95 and top8_share < 0.30 and edge_density > 0.45)
        or (top_bottom_diff > 160 and top8_share < 0.24)
        or (top8_share < 0.16 and edge_density > 0.55)
    )
    if not is_photo:
        return None
    return {"reason": f"photo(spread={corner_spread:.0f},top8={top8_share:.2f},edge={edge_density:.2f})"}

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
        if p.get("coatQuality") == "good" and lp.lower().endswith((".jpg", ".jpeg", ".png", ".svg")) and p.get("name") not in manual_good:
            if os.path.exists(lp):
                candidates.append((pf, iso, idx, p, lp))

total = len(candidates)
print(f"Scanning {total} 'good' coats (rasters + SVGs, 8 parallel workers)...")
flagged = []
start = time.time()

with tempfile.TemporaryDirectory() as tmp:
    def check_item(args):
        i, item = args
        pf, iso, idx, p, lp = item
        if lp.lower().endswith(".svg"):
            info = analyze_svg(lp, p.get("file") or "")
            return (pf, iso, idx, p, lp, info) if info else None
        bmp = os.path.join(tmp, f"img_{i}.bmp")
        res = subprocess.run(["sips", "-z", "32", "32", "-s", "format", "bmp", lp, "--out", bmp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if res.returncode != 0 or not os.path.exists(bmp):
            return None
        info = analyze_bmp32(bmp)
        os.remove(bmp)
        return (pf, iso, idx, p, lp, info) if info else None

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        for done, res in enumerate(ex.map(check_item, enumerate(candidates)), 1):
            if res:
                flagged.append(res)
            if done % 100 == 0 or done == total:
                pct = int(done * 100 / max(total, 1))
                filled = int(pct * 25 / 100)
                el = time.time() - start
                eta = (el / done) * (total - done) if done else 0
                sys.stdout.write(f"\r[CV SCAN] [{'#' * filled}{'-' * (25 - filled)}] {pct:3d}% ({done}/{total}) | flagged: {len(flagged)} | {el:.1f}s (ETA {eta:.1f}s)")
                sys.stdout.flush()

print(f"\n\nFlagged {len(flagged)} / {total} coats (rasters + SVGs).")

if APPLY:
    apply_demotions([x[4] for x in flagged])
else:
    cards = "".join(
        f"<label style='border:1px solid #334155;padding:6px;border-radius:6px;text-align:center;cursor:pointer;display:block;background:#1e293b'>"
        f"<input type='checkbox' checked data-lp='{lp}' onchange='updCount()' style='transform:scale(1.2);margin-bottom:4px'><br>"
        f"<img src='{lp}' style='width:120px;height:120px;object-fit:contain;background:#fff;border-radius:4px'>"
        f"<div style='font-size:11px;margin-top:4px'><b>[{iso.upper()}] {p.get('name')}</b><br><span style='color:#94a3b8'>{m['reason']}</span></div></label>"
        for _, iso, _, p, lp, m in flagged
    )
    html = f"""<!doctype html><html><body style='background:#0f172a;color:#e2e8f0;font-family:sans-serif;padding:16px'>
<div style='position:sticky;top:0;z-index:10;background:#1e293b;padding:12px 16px;border-radius:8px;margin-bottom:14px;display:flex;gap:14px;align-items:center;border:1px solid #334155'>
  <span><b>CV Review (<span id='cnt'>{len(flagged)}</span> / {len(flagged)} checked)</b> — Uncheck real coats you want to KEEP:</span>
  <button onclick="setAll(true)" style='padding:6px 10px;background:#334155;color:#fff;border:none;border-radius:6px;cursor:pointer'>Check All</button>
  <button onclick="setAll(false)" style='padding:6px 10px;background:#334155;color:#fff;border:none;border-radius:6px;cursor:pointer'>Uncheck All</button>
  <button onclick="copyCmd()" style='padding:8px 14px;background:#2563eb;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold'>Copy Demote Command</button>
  <span id='msg' style='color:#4ade80;font-weight:bold'></span>
</div>
<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:10px'>{cards}</div>
<script>
function updCount() {{ document.getElementById('cnt').textContent = document.querySelectorAll('input:checked').length; }}
function setAll(v) {{ document.querySelectorAll('input[type=checkbox]').forEach(el => el.checked = v); updCount(); }}
function copyCmd() {{
  const paths = [...document.querySelectorAll('input:checked')].map(el => el.dataset.lp);
  const cmd = "python3 scripts/cv_filter_noncoats.py --apply-list '" + JSON.stringify(paths) + "' && rm -f cv_preview.html";
  navigator.clipboard.writeText(cmd);
  document.getElementById('msg').textContent = `Copied command for ${{paths.length}} items! Paste in terminal.`;
}}
</script></body></html>"""
    pathlib.Path("cv_preview.html").write_text(html)
    print("Wrote interactive review grid to cv_preview.html! Opening in browser...")
