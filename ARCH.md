Erby — World Municipal Heraldry Atlas

An interactive, zero-backend atlas of municipal coats of arms and flags across 205 countries and territories, built with Elm, Node.js, and Wikidata/Wikimedia Commons.

1. User Manual


Navigation & Map Views

• World & Continent Maps: Click any country to preview its national coat of arms; double-click a country (or select it in the list) to enter its municipal atlas. Darker blue shading indicates more verified good coats of arms.
• Country View:
	• Click any map pin or list item to view a town's coat of arms, flag, and Wikipedia summary.
	• Arrow Keys (← / →): Step backward or forward through filtered places.
	• Search Box: Filter municipalities by name or administrative region (accent-insensitive).
	• Double-Click Coat of Arms: Open the Chessboard multi-alternative viewer.

Quality Grading & Manual Overrides ("Manual Law")

Every manual human decision is permanent and overrides all automatic heuristics or future learning runs:
• 1 – 6: Grade the current coat (1 Good, 2 Medium, 3 Low, 4 Very Low, 5 Noisy, 6 Missing).
• 7 (or 7:Dup in Chessboard): Mark the current image as a suppressed duplicate (@dup: + exact @hash:), automatically promoting the highest-resolution remaining alternative. Click a DUP tile in Chessboard to restore it.
• Original Resolution Toggle: Displays small coats at native pixel size while scaling oversized images to fit inside the right frame with a 23% margin.
• Ctrl + Shift + E (or Option + Shift + E): Embeds local browser overrides directly into data/<iso2>/quality_overrides.tsv, commits to main, and triggers a live gh-pages redeploy.

2. Architecture

Zobraziť kód
Stiahnuť diagram SVG

Data & Precedence Pipeline

1. Discovery (runner.mjs + scripts/discover/src/*.elm): Queries Wikidata SPARQL for settlements and P94/P41 media, ranks candidates with Learn.elm, deduplicates via SHA-256 + 128px perceptual bitmaps, and suppresses coats identical to a town's own flag.
2. Override Precedence (Codegen.elm & Filter.elm):
	1. Explicit per-place manual decision (place.name / @alt: / @dup:) — always wins.
	2. Exact content-hash rules (@hash:).
	3. Positive verified shield rules (@shape-rule: / @rule:).
	4. Automatic Audit.elm classification.
3. Static Deployment (./go --deploy): Runs a global flag-duplicate sweep, bundles ./dist, and pushes to gh-pages.

---

## 4. Deployment & Rollback (GitHub Pages)
- **Deploy (`./go --deploy`)**: Compiles the Elm frontend and discovery worker, packages `coats.html` (defaulting to `?level=world`) into `./dist/`, and commits on top of the `gh-pages` branch without force-pushing so all prior deployments remain preserved in git history.
- **Rollback to Previous Site**:
  ```zsh
  (cd .gh-pages-cache && git revert --no-edit HEAD && git push origin gh-pages)
  ```
- **Restore Frozen Slovakia v1 (`releases/sk-v1/`)**: Either revert the commit on `main` that updated `--dist` in `./go`, or copy `releases/sk-v1/` back into `dist/` and run `./go --deploy`.
