# Erby — Manual & CLI Reference

Interactive map and visual browser for the coats of arms (*erby*) and flags (*vlajky*) of all **2,778** Slovak towns and villages, built with Elm and backed by a local media discovery, computer-vision heraldry scoring, and image sanitization pipeline.

---

## 1. User Interface & Keyboard Shortcuts

All keyboard shortcuts work anywhere in `erby.html` **except** when typing inside the search input (`INPUT` / `TEXTAREA`).

### Navigation & Display

| Key / Control | Action |
| :--- | :--- |
| **`←` / `→`** | Step to the previous / next municipality in the currently visible list. |
| **`v`** | Cycle visible quality tiers on both the map dots and sidebar list: **`1–5` (default)** → **`1–6`** → **`1–3`** → **`1–4`** → **`1–5`**. |
| **Double-click coat** | Toggle between scaled fit-to-frame view and native `1:1` pixel resolution. |

### Quality Assessment Hotkeys (`1–6` & `0`)
Pressing **`1`–`6`** assigns a quality tier to the currently selected municipality, immediately re-sorts it into its target section, saves the rating in your browser's `localStorage["erby_quality_overrides"]`, and advances focus to the next item.

| Key | Tier | Internal Value | Sort Rank | Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **`1`** | **Good** | `"good"` | `1` (Top) | Crisp high-resolution (`≥ 600 px`) or vector (`SVG`) coat of arms. |
| **`2`** | **Medium** | `"medium"` | `2` | Clear, valid coat of arms at medium resolution (`300–599 px`). |
| **`3`** | **Low** | `"low"` | `3` | Valid coat of arms, noticeably small or soft (`150–299 px`). |
| **`4`** | **VeryLow** | `"verylow"` | `4` | Very small or pixelated thumbnail (`< 150 px`), still a real shield. |
| **`5`** | **Noisy** | `"noisy"` | `5` | Non-coat graphic (banner, header logo, photo, poster, or non-shield image). |
| **`6`** | **Missing** | `"missing"` | `6` (Bottom) | Broken link, blank image, or unrenderable coat (clears `localPath` in UI). |
| **`0`** | **Export TSV** | *(Clipboard)* | — | Copies all manual ratings in your browser's `localStorage` as `Municipality\ttier` TSV lines (and logs them to the console). |

---

## 2. `./go` Command-Line Reference

`./go` is the single entry point for inspecting data, baking manual ratings, running offline/online discovery, and compiling `app.js`.

| Command | Description |
| :--- | :--- |
| **`./go --embed`** | Pulls TSV overrides from the system clipboard (`xclip` / `xsel`), saves them to `quality_overrides.tsv`, bakes them into `src/AllPlaces.elm`, and compiles `app.js`. |
| **`./go --dist`** | Bakes `quality_overrides.tsv`, compiles `app.js`, and builds a clean `./dist/` folder containing only production web files (`erby.html`, `app.js`, CSS, `media/`). |
| **`./go --compile`** | Applies existing `quality_overrides.tsv` to `src/AllPlaces.elm` via `scripts/bake_overrides.py` and compiles `app.js`. |
| **`./go --check "<name>"`** | Instant case- and diacritic-insensitive lookup of a municipality's embedded quality tier and local file path (e.g., `./go --check "Cakany"`). |
| **`./go --stats`** | Runs the Elm `Audit` summary across all 2,778 municipalities and 139 towns, printing counts for all 6 tiers, and re-applies `quality_overrides.tsv`. |
| **`./go --overrides`** | Displays a summary count and sorted table of all manual ratings stored in `quality_overrides.tsv`. |
| **`./go --embedded [tier]`** | Lists embedded ratings directly from `src/AllPlaces.elm` with per-tier totals. Optionally filter by tier name or number (`1`–`6`, e.g., `./go --embedded medium` or `./go --embedded 2`). |
| **`./go --offline`** | Re-audits local files in `media/`, sanitizes oversized/corrupt images, regenerates `src/AllPlaces.elm`, bakes `quality_overrides.tsv`, and compiles `app.js`. |
| **`./go --slow`** | Runs polite rate-limited online discovery to fetch replacements for `Noisy` and `Missing` coats, sanitizes downloads, bakes `quality_overrides.tsv`, and compiles `app.js`. |
| **`./go --refresh`** | Runs full online discovery across sources, updates local media, bakes `quality_overrides.tsv`, and compiles `app.js`. |

---

## 3. Admin vs. Visitor Sorting Architecture

The application separates your global curated baseline from each visitor's personal browser adjustments:

1. **Global Admin Baseline (`src/AllPlaces.elm` → `app.js`)**:
   * Every visitor initially sees the ordering compiled into `app.js` (default view: tiers **`1–5`**, hiding only `6` `Missing`).
   * Whenever `runner.mjs` regenerates `src/AllPlaces.elm`, `scripts/bake_overrides.py` automatically re-applies `quality_overrides.tsv` so your manual `1–6` decisions are never overwritten by discovery runs.
2. **Per-User Local Overrides (`localStorage["erby_quality_overrides"]`)**:
   * If a visitor presses `1`–`6` in their browser, changes are stored strictly in their own `localStorage` and layered on top of the deployed `AllPlaces.elm` on reload without affecting other users.

---

## 4. Curating & Deploying Updates

1. **Curate in Browser**: Open `erby.html`, use **`v`** to switch to `1–6` if reviewing missing/noisy items, and rate coats with **`1`–`6`**.
2. **Export & Embed**: Press **`0`** in the browser to copy your overrides, then run:
   ```bash
   ./go --embed
   ```
3. **Verify**: Check totals and spot-check entries with `./go --stats` and `./go --check "<name>"`.
4. **Build & Deploy**: Build the clean deployment folder and verify its contents:
   ```bash
   ./go --dist && ls -lh dist/
   ```
   Upload the contents of `dist/` (`erby.html`, `app.js`, stylesheets, and `media/`).
5. **Reset Admin Browser Cache**: Clear `localStorage.removeItem("erby_quality_overrides")` in browser DevTools so your own browser reflects the exact deployed baseline.

---

## 5. Step-by-Step Guide: Next Embedding Cycle

1. **Rate in Browser**: Open `erby.html` (hard-refresh `Ctrl+Shift+R`), press **`v`** if needed to cycle tiers (`1–5` → `1–6` → `1–3` → `1–4`), and press **`1`–`6`** to classify coats. All ratings accumulate in `localStorage["erby_quality_overrides"]`.
2. **Export (`0`)**: Press **`0`** in `erby.html` to download `~/Downloads/quality_overrides.tsv` and copy the full TSV to your clipboard.
3. **Embed & Compile**: Type `./go --embed` in `/home/pal/src/erby` (avoid copying another command first if using clipboard fallback). `./go --embed` resolves `~/Downloads/quality_overrides.tsv` or your clipboard (`wl-paste` / `xclip` / `xsel` / Python `tkinter`), updates `quality_overrides.tsv`, runs `scripts/bake_overrides.py` on `src/AllPlaces.elm`, and compiles `app.js`.
4. **Manual Fallback**: If neither download nor clipboard is available, run `cat > quality_overrides.tsv`, paste (`Ctrl+Shift+V`), press `Enter` + `Ctrl+D`, and run `./go --compile`.
5. **Verify & Clean Browser Cache**: Check `./go --overrides | head -n 5` and `./go --stats`. After deploying `erby.html`, `app.js`, CSS, and `media/`, run `localStorage.removeItem("erby_quality_overrides")` in DevTools Console so your browser reflects the live baseline.
