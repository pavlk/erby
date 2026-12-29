# Erby — Roadmap 2 & Session Handover

## Handover Prompt (Copy-Paste Into a New Session)
> We are working on **Erby** (`~/src/erby`), a global municipal & national coats-of-arms and flags explorer built in **Elm 0.19.1** (`src/`), a **Pure-Elm + thin Node port** discovery pipeline (`scripts/discover/`), and deployed to GitHub Pages (`https://github.io` via `./go --deploy` -> `gh-pages` branch).
>
> **Current State (as of Dec 29, 2026):**
> - **205 countries** indexed in `countries/index.json`, all with local national flags & coats downloaded in `data/<iso>/flag.*` and `data/<iso>/coat.*` (`localFlag` / `localCoat`).
> - **All 22 European countries** (`sk`, `cz`, `pl`, `hu`, `at`, `de`, `ch`, `fr`, `it`, `es`, `pt`, `ro`, `bg`, `hr`, `ua`, `si`, `lt`, `gb`, `be`, `nl`, `se`, `fi`, `no`) have been discovered with `--fast` mode, cleaned (`scripts/cleanup_media.py`), XML-repaired, and deployed to `gh-pages`.
> - **Pure-Elm World & Continent Map (`src/WorldMap.elm`)** and **English Wikipedia summary/link fallbacks (`src/Main.elm`, `src/View.elm`)** are implemented and live.
> - **Core Invariant ("Manual Law")**: Manual quality ratings in `data/<iso>/quality_overrides.tsv` (`tier 1..6`, `@dup:`, `@hash:`, `@rule:`, `@shape-rule:`) are sacred and must never be overwritten by automated scripts.
> - **Key Commands**: `./go --compile` (Elm build), `./go --dist` (build `./dist`), `./go --deploy` (build `./dist` & push to `gh-pages`), `./go --eval` (Precision@1/Recall benchmark), `node scripts/discover_heraldry.mjs <iso> --fast` (discovery), `python3 scripts/cleanup_media.py` (95% JPEG raster compression & alternative cap).
>
> Please read `roadmap2.md` in `~/src/erby` and let's start with **Step 1** (fixing `data/st/coat.svg` & oversized SVGs) or whichever step I ask for next!

---

## Remaining Steps (In Order)

### Step 1 — Diagnose & Fix Oversized / Blank National & Municipal Coats (`data/st/coat.svg` & `> 400 KB` SVGs)
- Inspect `data/st/coat.svg` (`1.8 MB`) and all `.svg` files across `data/` exceeding `400 KB` (`find data -name '*.svg' -size +400k`).
- Fix missing/malformed `viewBox` or complex SVG constructs that render blank in browsers, and rasterize pathological multi-megabyte SVGs (`> 500 KB`) to crisp `800px` PNG/WebP (`95%` quality) while updating `localCoat` in `countries/index.json` and `localPath` in `data/<iso>/places.json` (respecting Manual Law).
- Verify São Tomé and Príncipe (`?level=world` -> São Tomé and Príncipe) renders both its flag and coat cleanly.

### Step 2 — Pure-Elm Proactive Neighbor & Chunked Media Preloader (`src/Media.elm` + `src/Main.elm`)
- Remove the `150 ms` DOM-polling `installNeighborPreloader` `<script>` from `coats.html`.
- Implement declarative background preloading in pure Elm (`src/Media.elm` + `src/View.elm` hidden preload container or port):
  - On initial country/continent load, immediately preload the **top 12** places' coats and flags.
  - On every selection change, preload a sliding window of **`±6` neighbors** (`coats` + `flags`) in the active filtered list so `←`/`→` keyboard and pin navigation feels instantaneous (`0 ms` perceived wait).

### Step 3 — Audit & Re-Run Discovery for India (`in`) Official Emblems, State Seals & Municipal Logos
- Inspect `countries/in.json`, `data/in/places.json`, and `scripts/discover/` scoring/classification rules to determine why Indian state and city emblems degraded to low quality (European shield heuristics penalizing circular/national emblems and Wikidata `P158` seals / `P154` logos).
- Update `scripts/discover/` (`Wikidata.elm`, `Audit.elm`, `Learn.elm`, `runner.mjs`) to recognize and score Indian official emblems & seals (`Emblem of ...`, `Seal of ...`, `P158`, `P154`) as `good` when verified.
- Re-run `node scripts/discover_heraldry.mjs in` and `python3 scripts/cleanup_media.py`, verify top Indian states & cities (Mumbai, Delhi, Bengaluru, Chennai, Kolkata, Hyderabad, Pune, etc.), and update `countries/index.json` `goodCoats`.

### Step 4 — Secret Key-Combo (`Ctrl+Shift+E`) Global Embed & Pure-Elm Storage/Routing (`src/Storage.elm` + `src/GitHubSync.elm`)
- Move `localStorage` override sanitization, `@hash:` merging, and query-param routing from inline JS in `coats.html` into pure Elm (`src/Storage.elm`).
- Add a hidden keyboard shortcut (`Ctrl+Shift+E`) on the live site (`src/GitHubSync.elm`) that uses a browser-stored GitHub token to commit `data/<iso>/quality_overrides.tsv` and `data/<iso>/places.json` directly to `main` via the GitHub Contents API and trigger a `gh-pages` redeploy.

### Step 5 — Consolidate Discovery Business Logic into Elm & Repository Cleanup (`scripts/discover/src/Dedup.elm` + `elm-test`)
- Move remaining flag-vs-coat duplicate detection, `@dup:`/`@alt:` resolution, and `countries/index.json` `goodCoats` aggregation out of `runner.mjs` and `./go` inline scripts into tested Elm modules (`Dedup.elm`, `Overrides.elm`).
- Remove obsolete one-off migration scripts in `scripts/`, check `./go --dist` size against GitHub Pages' 1 GB soft limit, add `elm-test` unit tests for Manual Law precedence and shield/emblem classification, and run `./go --deploy`.
