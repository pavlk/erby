# Erby — World Municipal Heraldry Atlas

An interactive, zero-backend atlas of municipal coats of arms and flags across 205 countries and territories, built with **Elm**, **Node.js**, and **Wikidata/Wikimedia Commons**.

## 1. User Manual

### Navigation & Map Views
* **World & Continent Maps**: Click any country to preview its national coat of arms; **double-click** a country (or select it in the list) to enter its municipal atlas. Darker blue shading indicates more verified `good` coats of arms.
* **Country View**:
  * **Click** any map pin or list item to view a town's coat of arms, flag, and Wikipedia summary.
  * **Arrow Keys (`←` / `→`)**: Step backward or forward through filtered places.
  * **Search Box**: Filter municipalities by name or administrative region (accent-insensitive).
  * **Double-Click Coat of Arms**: Open the **Chessboard** multi-alternative viewer.

### Quality Grading & Manual Overrides ("Manual Law")
Every manual human decision is permanent and overrides all automatic heuristics or future learning runs:
* **`1` – `6`**: Grade the current coat (`1` Good, `2` Medium, `3` Low, `4` Very Low, `5` Noisy, `6` Missing).
* **`7` (or `7:Dup` in Chessboard)**: Mark the current image as a suppressed duplicate (`@dup:` + exact `@hash:`), automatically promoting the highest-resolution remaining alternative. Click a `DUP` tile in Chessboard to restore it.
* **Original Resolution Toggle**: Displays small coats at native pixel size while scaling oversized images to fit inside the right frame with a `23%` margin.
* **`Ctrl + Shift + E` (or `Option + Shift + E`)**: Embeds local browser overrides directly into `data/<iso2>/quality_overrides.tsv`, commits to `main`, and triggers a live `gh-pages` redeploy.

## 2. Architecture

* **`coats.html` / `layout.css` / `theme.css`**: Shell page, parchment frame layout, world/continent SVG polygon mounting, and GitHub API global embed shortcut.
* **`src/` (`Main.elm`, `View.elm`, `Chessboard.elm`, `Filter.elm`, `Types.elm`)**: Frontend Elm application compiled to `app.js`.
* **`scripts/discover/` (`runner.mjs` + `src/*.elm`)**: Discovery state machine in Elm (`Main.elm`, `Audit.elm`, `Learn.elm`, `Codegen.elm`) paired with a thin Node.js I/O runner.
* **`countries/<iso2>.json` & `data/<iso2>/`**: Per-country bounds/SPARQL configs, generated `places.json`, `quality_overrides.tsv`, and local SVG/raster media.
* **`go`**: Unified CLI (`--run`, `--compile`, `--offline`, `--slow`, `--deploy`, `--render`).
