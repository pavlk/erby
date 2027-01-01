#!/usr/bin/env bash
set -euo pipefail

cd ~/src/erby

echo "=== 1/7 Writing handover_pc.md (including --heavy discovery reminder) ==="
python3 - << 'PY'
import pathlib

content = """# Erby — PC Handover & Setup Guide

Everything needed to back up your current Mac state to GitHub and continue developing, curating, and deploying **Erby** on another PC (macOS, Linux, or Windows/WSL2).

## ⚠️ First Action on the New PC: Finish Heavy Discovery
The `--fast` pass was completed on the Mac before handover. Once cloned on the new PC, run the remaining heavy/well-covered countries (`>= 400` good coats: `CZ`, `FR`, `PL`, `RU`, `SK`, `VE`, `ZA`, etc.):
```bash
node resume.mjs --heavy
python3 scripts/cleanup_media.py
./go --deploy
```

## 1. Before Leaving Your Current Mac (Already Executed via ./run_handover.sh)
- Cleaned up `cv_preview.html` and unreferenced media (`scripts/cleanup_media.py`)
- Applied global `>= 2` duplicate hash check & synced `goodCoats` in `countries/index.json`
- Verified `./go --test` and `./go --stats`
- Committed and pushed everything to `origin/main`
- Built and deployed `./dist` to live GitHub Pages (`./go --deploy`)

## 2. Install Prerequisites on the New PC
- **macOS**: `brew install git node elm python`
- **Ubuntu / WSL2**:
  ```bash
  sudo apt update && sudo apt install -y git curl python3 imagemagick
  curl -fsSL https://nodesource.com | sudo -E bash - && sudo apt install -y nodejs
  curl -L -o elm.gz https://github.com
  gunzip elm.gz && chmod +x elm && sudo mv elm /usr/local/bin/
  ```

## 3. Configure GitHub Access & Clone Locally
```bash
ssh-keygen -t ed25519 -C "pavlk@post.sk" -f ~/.ssh/id_ed25519 -N ""
cat ~/.ssh/id_ed25519.pub   # Add at https://github.com
mkdir -p ~/src && cd ~/src
git clone git@github.com:pavlk/erby.git && cd erby
git config user.name "pavlk" && git config user.email "pavlk@post.sk"
```

## 4. Verify & Run Daily Commands
- `./go --test` — Run Elm unit tests (`DiscoveryTest.elm`)
- `./go --stats` — Print global overview & Top 15 countries table
- `./go --global-stats` — Print full alphabetical table of all countries
- `./go --size` — Check local disk space and remote GitHub repo / `gh-pages` size
- `./go --run` — Build `./dist` and serve locally at `http://localhost:8000/` (`?edit=1` for Edit Mode)
- `./go --deploy` — Build `./dist` and deploy to `gh-pages` (`https://github.io`)
"""
pathlib.Path("handover_pc.md").write_text(content)
print("Saved handover_pc.md!")
PY

echo "=== 2/7 Cleaning up temporary preview & unreferenced media ==="
rm -f cv_preview.html
grep -q "\.undo_" .gitignore || printf "\n.undo_*\ncv_preview.html\n" >> .gitignore
python3 scripts/cleanup_media.py

echo "=== 3/7 Applying global >= 2 duplicate check & syncing countries/index.json ==="
python3 - << 'PY'
import collections, json, pathlib

place_files = sorted(pathlib.Path("data").glob("*/places.json"))
hash_places = collections.defaultdict(list)
for pf in place_files:
    iso = pf.parent.name
    try:
        places = json.loads(pf.read_text())
    except Exception:
        continue
    for p in places:
        h = (p.get("contentHash") or "").strip()
        if h:
            hash_places[h].append((iso, p.get("name", "")))

global_dups = {h for h, items in hash_places.items() if len(items) >= 2}
gov_path = pathlib.Path("data/meta/global_overrides.tsv")
gov_path.parent.mkdir(parents=True, exist_ok=True)
existing = {}
if gov_path.exists():
    for line in gov_path.read_text().splitlines():
        parts = line.split("\t")
        if len(parts) >= 2 and parts[0].strip():
            existing[parts[0].strip()] = parts[1].strip()
for h in global_dups:
    existing[f"@hash:{h}"] = "noisy"
gov_path.write_text("\n".join(f"{k}\t{v}" for k, v in sorted(existing.items())) + "\n")

for pf in place_files:
    manual_good = set()
    ov_path = pf.parent / "quality_overrides.tsv"
    if ov_path.exists():
        for line in ov_path.read_text().splitlines():
            parts = line.split("\t")
            if len(parts) >= 2 and not parts[0].startswith("@") and parts[1].strip() == "good":
                manual_good.add(parts[0].strip())
    places = json.loads(pf.read_text())
    changed = False
    for p in places:
        h = (p.get("contentHash") or "").strip()
        if h in global_dups and p.get("name") not in manual_good and p.get("coatQuality") != "noisy":
            p["coatQuality"] = "noisy"
            p["localPath"] = None
            changed = True
    if changed:
        pf.write_text(json.dumps(places, indent=2, ensure_ascii=False) + "\n")

idx_path = pathlib.Path("countries/index.json")
idx = json.loads(idx_path.read_text())
entries = idx if isinstance(idx, list) else list(idx.values())
for c in entries:
    pf = pathlib.Path("data") / c["iso2"] / "places.json"
    if pf.exists():
        c["goodCoats"] = sum(1 for p in json.loads(pf.read_text()) if p.get("coatQuality") == "good")
idx_path.write_text(json.dumps(idx, indent=2, ensure_ascii=False) + "\n")
print("Synced global duplicates and countries/index.json!")
PY

echo "=== 4/7 Running Elm unit tests & printing global stats ==="
./go --test
./go --stats

echo "=== 5/7 Removing temporary build caches ==="
rm -rf .gh-pages-cache dist /tmp/.npm-cache

echo "=== 6/7 Committing & pushing all changes to origin/main ==="
git add -A
if ! git diff --cached --quiet; then
  git commit -m "Handover snapshot: completed fast world discovery, duplicate cleanup, and handover guide"
fi
git push origin main

echo "=== 7/7 Deploying final build to gh-pages & checking sizes ==="
./go --deploy
./go --size
echo "=== Handover complete! Ready to clone on your new PC. ==="
