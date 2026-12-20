# Erby — System Architecture & Handover Manual

## 1. Overview & Decoupled Architecture
`erby` is an offline-first explorer for the coats of arms and flags of all **2,778 Slovak municipalities**. It decouples **asset discovery** (`scripts/discover/`) from the **static Elm web viewer** (`erby.html` + `app.js`) across a strict file boundary:

```text
[Discovery: scripts/discover/] ──emits──> [src/AllPlaces.elm + media/* + media_audit.tsv] ──compiles──> [erby.html + app.js]
```

* **Frontend Independence**: `erby.html` + `app.js` require zero backend; they load local files from `media/` via `src/AllPlaces.elm` (`coatQuality`, `localPath`) and fall back to live `sk.wikipedia.org` API queries only when `localPath` is `Nothing`.
* **Future Country Generalization**: Externalize country Q-IDs, map projection bounds, localized heraldic regexes (`erb|znak`), and `places.json` bundles per ISO-2 code (`?country=sk`) to reuse the viewer for other countries.

---

## 2. Discovery Pipeline (`scripts/discover/`)
A pure Elm (`Platform.worker`) state machine (`src/Main.elm`) paired with a Node.js I/O shim (`runner.mjs`):

* **Modules**: `Wikidata.elm` (SPARQL ingest, deduping, ASCII slugs), `Overrides.elm` (`overrides.tsv` URL rules), `Sources/Wiki.elm` (Wikimedia `imageinfo` API & `/thumb/` unscaling), `Sources/Homepage.elm` (single-fetch CMS scrape for Webex/WEBy/Galileo), `Audit.elm`, `Codegen.elm`.
* **3-Stage Waterfall (48 concurrent workers, 1.5 s `Promise.race` timeout, 120 ms Wikimedia pacing)**:
  1. `overrides.tsv` & Wikidata Commons claims (`P94` coat / `P41` flag) via `imageinfo` pre-check.
  2. Slovak Wikipedia infobox API (only if `score == 0`).
  3. Memoized municipal homepage HTML scrape with early bailout on hCaptcha / Cloudflare.
* **Byte-Level Scoring & Guards**: Rejects HTML error pages and blank gray Wikimedia placeholder SVGs (`< 400 B` with `#4d4d4d`); scores `SVG` at `100,000,000` and rasters at `width × height` (`IHDR`/`SOF`/`GIF`), replacing cached files only when a strictly higher score is found.

---

## 3. Quality Tiers & UI Controls (`erby.html`)
Municipalities sort first by quality rank (`1 → 6`), then alphabetically with Slovak diacritic normalization (`normalizeSlovak`).

| Key | Tier | Internal | Criteria / Behavior |
| :--- | :--- | :--- | :--- |
| **`1`** | **Good** | `"good"` | Crisp `≥ 600 px` raster or `SVG`. |
| **`2`** | **Medium** | `"medium"` | Clear `300–599 px` coat. |
| **`3`** | **Low** | `"low"` | Small/soft `150–299 px` coat. |
| **`4`** | **VeryLow** | `"verylow"` | Tiny `< 150 px` thumbnail, still a valid shield. |
| **`5`** | **Noisy** | `"noisy"` | Non-coat graphic (banner, logo, photo, poster). |
| **`6`** | **Missing** | `"missing"` | Broken/blank/unrenderable (clears `localPath` in UI). |
| **`0`** | **Export** | *(TSV)* | Downloads `~/Downloads/quality_overrides.tsv` & copies TSV to clipboard. |
| **`v`** | **Filter** | *(Cycle)* | Cycles visible map dots & list: **`1–5` (default)** → `1–6` → `1–3` → `1–4` → `1–5`. |
| **`←`/`→`** | **Step** | *(Nav)* | Previous / next visible municipality (`Double-click coat` toggles `1:1` pixel zoom). |

---

## 4. `./go` CLI Reference & Curation Workflow
* **Two-Layer Override Model**: Manual `1–6` ratings in the browser save to `localStorage["erby_quality_overrides"]` (visitor-local). Pressing **`0`** + running `./go --embed` promotes them into `quality_overrides.tsv`, which `scripts/bake_overrides.py` automatically re-applies to `src/AllPlaces.elm` after every discovery or build run.

| Command | Action |
| :--- | :--- |
| **`./go --embed`** | Imports `~/Downloads/quality_overrides.tsv` or clipboard (`wl-paste`/`xclip`/`xsel`/`tkinter`), bakes into `src/AllPlaces.elm`, compiles `app.js`. |
| **`./go --dist`** | Bakes overrides, compiles `app.js`, and builds clean `./dist/` (`erby.html`, `app.js`, CSS, `media/`). |
| **`./go --compile`** | Bakes `quality_overrides.tsv` into `src/AllPlaces.elm` and compiles `app.js`. |
| **`./go --check "<name>"`** | Instant diacritic-insensitive lookup of embedded tier and file path. |
| **`./go --stats`** | Prints 6-tier Elm `Audit` counts across all 2,778 municipalities & 139 towns. |
| **`./go --overrides`** | Shows summary counts and sorted table of manual `quality_overrides.tsv` entries. |
| **`./go --embedded [tier]`** | Lists embedded ratings in `src/AllPlaces.elm` (optional filter: `good`..`missing` or `1`..`6`). |
| **`./go --offline`** | Re-audits `media/`, regenerates `src/AllPlaces.elm`, bakes overrides, compiles `app.js`. |
| **`./go --slow` / `--refresh`** | Runs rate-limited (`--slow`) or full (`--refresh`) online discovery, bakes overrides, compiles `app.js`. |

### Standard Release Cycle
1. Curate in `erby.html` (`1`–`6`), press **`0`**, then run `./go --embed` (fallback: `cat > quality_overrides.tsv` + `./go --compile`).
2. Verify with `./go --overrides | head -n 5` and `./go --stats`.
3. Build bundle with `./go --dist && ls -lh dist/`, deploy `dist/*`, and run `localStorage.removeItem("erby_quality_overrides")` in DevTools to match the live baseline.

---

## 5. GitHub Pages Publishing (`./go --deploy`)

### One-Time Setup
1. **Create a public GitHub repository** (e.g., `erby`) and push `main`:
   ```bash
   git init -b main
   printf "dist/\nelm-stuff/\nscripts/discover/node_modules/\n" >> .gitignore
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
2. **Deploy `dist/` to `gh-pages`**:
   ```bash
   ./go --deploy
   ```
   *(Builds `./dist/`, copies `erby.html` -> `index.html`, adds `.nojekyll`, and force-pushes a clean single-commit `gh-pages` branch.)*
3. **Enable GitHub Pages**:
   * Repo **Settings** -> **Pages** -> **Source**: *Deploy from a branch* -> Branch **`gh-pages`**, folder **`/ (root)`** -> **Save**.
   * Live URL: `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`

### Ongoing Updates
```bash
./go --embed && ./go --deploy
```
*(After deploying, run `localStorage.removeItem("erby_quality_overrides")` in browser DevTools Console so your browser reflects the live baseline.)*
