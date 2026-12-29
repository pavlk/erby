import os
import glob, hashlib, json, pathlib, re, subprocess

removed_bytes = 0
def rm_file(p):
    global removed_bytes
    try:
        removed_bytes += p.stat().st_size
        p.unlink()
    except Exception:
        pass

for f in glob.glob("data/*/media/**/*", recursive=True):
    p = pathlib.Path(f)
    if not p.is_file():
        continue
    if re.search(r"\.v\d+\.[^.]+$", p.name) or ("/flags/" in f and re.search(r"\.alt\d+\.[^.]+$", p.name)):
        rm_file(p)

for pf_str in sorted(glob.glob("data/*/places.json")):
    if pathlib.Path(pf_str).parent.name == os.environ.get("ACTIVE_ISO"): continue
    pf = pathlib.Path(pf_str)
    c_dir = pf.parent / "media" / "coats"
    f_dir = pf.parent / "media" / "flags"
    for d in (c_dir, f_dir):
        if not d.exists():
            continue
        for img in sorted(d.iterdir()):
            if not img.is_file() or img.suffix.lower() in (".svg", ".json", ".tsv") or img.name.startswith("."):
                continue
            out_jpg = img.with_suffix(".jpg")
            tmp_jpg = img.with_suffix(".tmp.jpg")
            subprocess.run(
                ["sips", "-s", "format", "jpeg", "-s", "formatOptions", "95", "-Z", "600", str(img), "--out", str(tmp_jpg)],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
            )
            if tmp_jpg.exists() and tmp_jpg.stat().st_size > 0:
                if img != out_jpg:
                    rm_file(img)
                tmp_jpg.replace(out_jpg)
            elif tmp_jpg.exists():
                tmp_jpg.unlink()

    try:
        places = json.loads(pf.read_text())
    except Exception:
        continue
    good_seen = 0
    keep_files = set()
    for pl in places:
        is_good = pl.get("coatQuality") == "good"
        cap = 4 if good_seen < 1000 else 2
        if is_good:
            good_seen += 1
        lp = pl.get("localPath") or ""
        if lp:
            lp_jpg = re.sub(r"\.(png|webp|gif|jpeg)$", ".jpg", lp, flags=re.I)
            if pathlib.Path(lp_jpg).exists():
                pl["localPath"] = lp_jpg
            keep_files.add(pathlib.Path(pl["localPath"]).name)
        alts = pl.get("alternatives") or []
        kept_alts = []
        seen_hashes = set()
        for a in alts:
            af = re.sub(r"\.(png|webp|gif|jpeg)$", ".jpg", a.get("file", ""), flags=re.I)
            ap = c_dir / af
            if not ap.exists():
                continue
            h = hashlib.sha256(ap.read_bytes()).hexdigest()[:16]
            if h in seen_hashes:
                continue
            seen_hashes.add(h)
            a["file"] = af
            kept_alts.append(a)
            if len(kept_alts) >= cap:
                break
        pl["alternatives"] = kept_alts
        for a in kept_alts:
            keep_files.add(a["file"])
    pf.write_text(json.dumps(places, indent=2, ensure_ascii=False) + "\n")
    if c_dir.exists():
        for f in c_dir.iterdir():
            if f.is_file() and f.name not in keep_files:
                rm_file(f)

print(f"Reclaimed {removed_bytes / (1024**3):.2f} GB from data/!")
