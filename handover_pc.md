# Erby — PC Handover & Setup Guide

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
