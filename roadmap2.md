# Erby — Roadmap 2 & Session Handover

## Handover Prompt (Copy-Paste Into a New Session)
> We are working on **Erby** (`~/src/erby`), a global municipal & national coats-of-arms and flags explorer built in **Elm 0.19.1** (`src/`), a **Pure-Elm + thin Node port** discovery pipeline (`scripts/discover/`), and deployed to GitHub Pages (`https://github.io` via `./go --deploy` -> `gh-pages` branch).
>
> **Current State (as of Dec 29, 2026):**
> - **205 countries** indexed in `countries/index.json`, all with local national flags & coats downloaded in `data/<iso>/flag.*` and `data/<iso>/coat.*` (`localFlag` / `localCoat`).
> - **All 22 European countries** (`sk`, `cz`, `pl`, `hu`, `at`, `de`, `ch`, `fr`, `it`, `es`, `pt`, `ro`, `bg`, `hr`, `ua`, `si`, `lt`, `gb`, `be`, `nl`, `se`, `fi`, `no`) have been discovered with `--fast` mode, cleaned (`scripts/cleanup_media.py`), XML-repaired, and deployed to `gh-pages`.
> - **Pure-Elm World & Continent Map (`src/WorldMap.elm`)**, **English Wikipedia summary/link fallbacks (`src/Main.elm`, `src/View.elm`)**, and **Secret Key-Combo (`Ctrl+Shift+E`) GitHub Sync & Pure-Elm Storage/Routing (`src/Storage.elm`, `src/GitHubSync.elm`)** are implemented and live.
> - **Core Invariant ("Manual Law")**: Manual quality ratings in `data/<iso>/quality_overrides.tsv` (`tier 1..6`, `@dup:`, `@hash:`, `@rule:`, `@shape-rule:`) are sacred and must never be overwritten by automated scripts.
> - **Key Commands**: `./go --compile` (Elm build), `./go --dist` (build `./dist`), `./go --deploy` (build `./dist` & push to `gh-pages`), `./go --eval` (Precision@1/Recall benchmark), `node scripts/discover_heraldry.mjs <iso> --fast` (discovery), `python3 scripts/cleanup_media.py` (95% JPEG raster compression & alternative cap).
>
> Please read `roadmap2.md` in `~/src/erby` and let's start with the current step!

---

## Completed Steps

- [x] **Step 1 — Diagnose & Fix Oversized / Blank National & Municipal Coats (`data/st/coat.svg` & `> 400 KB` SVGs)**
  - Fixed missing/malformed `viewBox` attributes and rasterized pathological multi-megabyte SVGs (`> 500 KB`) to `800px` JPEG/PNG (`95%` quality), updating `localCoat` in `countries/index.json` and `localPath` in `data/<iso>/places.json`.
- [x] **Step 2 — Pure-Elm Proactive Neighbor & Chunked Media Preloader (`src/Media.elm` + `src/Main.elm`)**
  - Replaced DOM-polling preloader in `coats.html` with declarative pure-Elm preloading (`Media.viewPreloadPool`) for the top 12 places on load and `±6` sliding-window neighbors on selection changes.
- [x] **Step 3 — Audit & Re-Run Discovery for India (`in`) Official Emblems, State Seals & Municipal Logos**
  - **Root Causes**: `runner.mjs` queried `https://wikidata.org` instead of `https://wikidata.org` without filtering out hospitals/metro stations; `processImage()` rejected SVGs containing embedded `<image>` tags (failing via `sips`), marking official state seals (`Seal_of_Maharashtra.svg`, `Emblem_of_Karnataka.svg`, `Seal_of_Tamil_Nadu.svg`, `Seal_of_Assam.svg`, `Seal_of_Punjab.svg`, `Seal_of_Gujarat.svg`) as `missing`; `Sources/Wiki.elm` matched generic Wikipedia `Symbol_*` icons across 227 towns.
  - **Fixes**: Updated `Sources/Wiki.elm` to ignore Wikipedia `symbol_*` template icons and additionally query `Emblem of <Place>` and `<Place> Municipal Corporation` for `in`; updated `runner.mjs` SPARQL endpoint to `https://wikidata.org`, filtered SPARQL to administrative/settlement `typeQids`, accepted SVGs with embedded `<image>` tags, widened Indian emblem aspect ratio (`0.55–1.85`), and increased media download timeout to `15000 ms`.

---

- [x] **Step 4 — English-First Town Details, Wikipedia Links & English Page Title (`src/Main.elm`, `src/View.elm`, `coats.html`, `scripts/discover/`)**
  - Updated `src/Main.elm` (`GotWiki`) so town descriptions and Wikipedia links resolve to **English (`en.wikipedia.org`)** first and cleanly fall back to `config.wikiLang` only when no English article/extract exists.
  - Fixed `src/View.elm` fallback Wikipedia link (`https://wikipedia.org...`) and wired the `setPageTitle` port in `src/Main.elm` + `coats.html` so the browser tab title dynamically displays `<Place Name> (<Country>) — Erby`.

---

- [x] **Phase 2 — Type-Integrity Skill & Codebase Audit (`.claude/skills/type-integrity-review/SKILL.md`)**
  - **Skill Created**: Reusable Haskell/Elm diff & codebase review skill targeting string/field stuffing, sentinel values, flat sum-type expansion, weakened types, and suppressed warnings.
  - **Audit Findings Recorded**:
    1. **String Stuffing & Sentinel Abuse (`High`)**: Frontend `src/Types.elm` / `Filter.elm` / `Main.elm` use `coatQuality : Maybe String` with wildcard `_ -> 6` instead of a closed `Quality` ADT; override keys (`"@dup:"`, `"@hash:"`, `"@rule:"`, `"@shape-rule:"`) are string-stuffed instead of a structured `OverrideKey` union type; `100x10` / `score = 1` sentinels were previously used for banners.
    2. **Flat Domain Overloading (`High`)**: `WorldMap.isWorldOrContinent` overloads `CountryConfig` (`iso2 = "world"` / `"europe"`) instead of a hierarchical `Scope` union type, requiring scattered special cases across `View.elm` and `Main.elm`.
    3. **Wildcard Exhaustiveness Evasion (`Medium`)**: Catch-all `_ ->` branches in `src/Main.elm` and `src/Filter.elm` mask unhandled variants from Elm's compiler.
    4. **Untyped JS Business Logic (`Medium`)**: Flag-vs-coat duplicate detection (`existingCache` in `runner.mjs`), zero-regression `prevGoodMap` merging, and `countries/index.json` `goodCoats` aggregation remain in JS/shell scripts instead of tested Elm modules (addressed in Step 5).

## Remaining Steps (In Order)

- [x] **Step 5 — Consolidate Discovery Business Logic into Elm, Remediate Type-Integrity Audit & Repository Cleanup (`scripts/discover/src/Dedup.elm` + `elm-test`)**
  - Move remaining flag-vs-coat duplicate detection, `@dup:`/`@alt:` resolution, and `countries/index.json` `goodCoats` aggregation out of `runner.mjs` and `./go` inline scripts into tested Elm modules (`Dedup.elm`, `Overrides.elm`).
  - Remove obsolete one-off migration scripts in `scripts/`, check `./go --dist` size against GitHub Pages' 1 GB soft limit, add `elm-test` unit tests for Manual Law precedence and shield/emblem classification, and run `./go --deploy`.
  - **Trim `dist/` size from 5.6 GB to < 1 GB for GitHub Pages**:
    - Update `./go --dist` to exclude non-runtime build/cache files (`wikidata_raw.tsv`, `.hash_cache.json`, `media_audit.tsv`, `scripts/`) when assembling `./dist`.
    - Prune unreferenced media files and cap/exclude `.alt*` files from `./dist` (or run `python3 scripts/cleanup_media.py` + aggressive raster resizing) so total `./dist` size stays safely under GitHub Pages' 1 GB soft limit.

- [ ] **Step 6 — Add UI Visibility & `v`-Key Cycle Counts to `./go --stats`**
  - Inspect `CycleMaxTier` in `src/Main.elm` and `src/Filter.elm` to confirm the exact default `maxTier` and each `v`-key press step (`maxTier` progression across quality tiers `1..6`).
  - Add a row in `./go --stats` showing the exact number of coats visible in the UI by default (`0` `v`-presses) and the cumulative count shown after each consecutive `v`-key press (`1× v`, `2× v`, `3× v`, `4× v`, `5× v`).

- [ ] **Step 7 — Add "Super Clean" SVG-Only Mode to the UI (`v`-Key Cycle)**
  - Add an SVG-only filter tier (`localPath` ending in `.svg`, excluding bitmaps) to the `v`-key quality/visibility cycle in `src/Main.elm` and `src/Filter.elm` (either as default or triggered on the first `v`-key press).
  - Reflect the "Super Clean" SVG-only count in the `./go --stats` `v`-key progression breakdown.

- [ ] **Step 8 — Semantic Heraldic Symbol Search (Metadata + CV Pattern Recognition)**
  - Collect heraldic descriptions, blazons, and Commons categories/metadata during discovery (`scripts/discover/`) and store structured symbol tags per place.
  - Extract visual symbol features from coat images using CV pattern recognition matched against reference symbol sets (e.g., heraldic charges from coat of arms editors such as lions, eagles, stars, towers, crosses, crowns).
  - Add semantic symbol search in the UI search bar so queries like `"lion"`, `"eagle"`, or `"crown"` filter matching coats across countries.

- [ ] **Step 9 — "Show Similar" Visual Coat Explorer (Tiled Grid + Map Highlight & Navigation)**
  - Compute perceptual/structural image similarity embeddings across coats so any selected town can query its top 10–20 most visually similar coats (with full scrollable access to all others).
  - Render a tiled raster grid view of similar coats: **single-click** highlights that town's location on the map; **double-click** navigates directly to that town.

- [ ] **Step 10 — Add Short Global Stats Summary Table to the Info View (`📖` Book Icon)**
  - Render a concise global statistics summary table (countries covered, total places, good coats count & percentage, SVG vs. raster counts, and top countries) inside the Info modal/view opened via the book icon (`📖`).

- [ ] **Step 11 — Coat Quality Evaluation Model (Supervised Learning on `1–7` Manual Ratings)**
  - Extract a labeled dataset from manually selected quality ratings (`1` to `7` in `data/<iso>/quality_overrides.tsv` and manual selections) paired with their corresponding coat image files and discovery metadata.
  - Compute domain-specific visual and structural features (aspect ratio, pixel resolution, alpha/background uniformity, dominant color palette, shield contour symmetry, edge density, and filename/Commons signals) and train a supervised quality scoring model.
  - Integrate the trained scorer into `scripts/discover/` (`runner.mjs`) to automatically rank candidate coats and assign calibrated `coatQuality` tiers while preserving Manual Law overrides.
