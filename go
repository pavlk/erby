#!/usr/bin/env bash
set -euo pipefail

if [[ "${1:-}" == "--overrides" ]]; then
  python3 -c '
import os, signal, collections; signal.signal(signal.SIGPIPE, signal.SIG_DFL)
if not os.path.exists("quality_overrides.tsv"):
    print("No quality_overrides.tsv found (press 0 in UI then run ./go --embed).")
    raise SystemExit(0)
rows = [l.rstrip("\r\n").split("\t") for l in open("quality_overrides.tsv", encoding="utf-8") if "\t" in l]
order = {"good": 1, "medium": 2, "low": 3, "verylow": 4, "noisy": 5, "missing": 6}
rows.sort(key=lambda r: (order.get(r[1], 9), r[0]))
cnt = collections.Counter(r[1] for r in rows)
print(f"Total overrides: {len(rows)}  " + "  ".join(f"{k}={cnt[k]}" for k in order if cnt[k]))
print("-" * 50)
for name, q in rows:
    print(f"[{order.get(q, "?")}] {q:<8} | {name}")
'
  exit 0
fi

if [[ "${1:-}" == "--embedded" ]]; then
  python3 - "${2:-}" << 'PY'
import re, sys, signal, collections; signal.signal(signal.SIGPIPE, signal.SIG_DFL)

filt = sys.argv[1].lower()
order = {"good": 1, "medium": 2, "low": 3, "verylow": 4, "noisy": 5, "missing": 6}
rows = []

for l in open("src/AllPlaces.elm", encoding="utf-8"):
    if ", p \"" not in l:
        continue
    name = l.split("\"")[1]
    m = re.search(r"\((Just \"(good|medium|low|verylow|noisy|missing)\"|Nothing)\)\s*$", l)
    q = m.group(2) if m and m.group(2) else "missing"
    cm = re.search(r"\(Just \"(media/coats/[^\"]+)\"\)", l)
    loc = cm.group(1) if cm else "-"
    rows.append((order[q], q, name, loc))

cnt = collections.Counter(r[1] for r in rows)
print("Embedded totals: " + "  ".join(f"[{order[k]}] {k}={cnt[k]}" for k in order))
print("-" * 65)

shown = [r for r in sorted(rows) if not filt or filt in (r[1], str(r[0]))]
for rk, q, name, loc in shown:
    print(f"[{rk}] {q:<8} | {name:<28} | {loc}")
PY
  exit 0
fi

if [[ "${1:-}" == "--embed" ]]; then
  if [[ -f "$HOME/Downloads/quality_overrides.tsv" ]]; then
    mv -f "$HOME/Downloads/quality_overrides.tsv" quality_overrides.tsv
  else
    CLIP=$(wl-paste 2>/dev/null || xclip -o -selection clipboard 2>/dev/null || xsel -ob 2>/dev/null || python3 -c "import tkinter as tk; r=tk.Tk(); r.withdraw(); print(r.clipboard_get())" 2>/dev/null || true)
    if [[ -n "$CLIP" ]]; then
      printf '%s\n' "$CLIP" > quality_overrides.tsv
    fi
  fi
  python3 scripts/bake_overrides.py
  elm make src/Main.elm --optimize --output=app.js
  exit 0
fi

if [[ "${1:-}" == "--deploy" ]]; then
  ./go --dist
  cp -f dist/erby.html dist/index.html
  touch dist/.nojekyll
  REMOTE=$(git remote get-url origin)
  (
    cd dist
    git init -b gh-pages
    git add -A
    git commit -m "Deploy site"
    git push -f "$REMOTE" gh-pages
    rm -rf .git
  )
  echo "Deployed to gh-pages!"
  exit 0
fi

if [[ "${1:-}" == "--dist" ]]; then
  python3 scripts/bake_overrides.py
  elm make src/Main.elm --optimize --output=app.js
  rm -rf dist && mkdir -p dist
  cp -f erby.html app.js dist/
  cp -f *.css dist/ 2>/dev/null || true
  cp -rf media dist/
  echo "Built clean deployment bundle in ./dist ($(du -sh dist | cut -f1))"
  exit 0
fi

if [[ "${1:-}" == "--compile" ]]; then
  python3 scripts/bake_overrides.py
  elm make src/Main.elm --optimize --output=app.js
  exit 0
fi

if [[ "${1:-}" == "--check" ]]; then
  node scripts/discover/runner.mjs --check "${2:-}"
  exit 0
fi

if [[ "${1:-}" == "--stats" ]]; then
  (cd scripts/discover && elm make src/Main.elm --optimize --output=elm.js >/dev/null)
  node scripts/discover/runner.mjs --offline
  python3 scripts/bake_overrides.py
  exit 0
fi

(cd scripts/discover && elm make src/Main.elm --optimize --output=elm.js >/dev/null)
node scripts/discover/runner.mjs "$@"
python3 scripts/bake_overrides.py
elm make src/Main.elm --optimize --output=app.js
