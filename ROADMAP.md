# Roadmap: Universal Coat-of-Arms Discovery & Evaluation-Driven Learning

## Core Design Principles
1. **Zero Country Corner Cases**: Every stage—Wikidata seeding, Wikipedia/Commons search, candidate ranking, and quality classification—runs one uniform algorithm across all 205 countries.
2. **Closed-Loop Human-in-the-Loop Learning**: Every manual override (`quality_overrides.tsv`) and live rule decision (`@rule:<sig>`) feeds directly back into `Learn.elm` weights so curating one country improves recall and precision across all others.

---

## Phase 1: Universal Seeding & Candidate Recall (Current Milestone)
- **Single Universal Wikidata SPARQL Query (`runner.mjs`)**:
  - Match any entity in `countryQid` with coordinates (`P625`) that either:
    1. Already carries an emblem claim (`P94` coat of arms / `P158` seal), **or**
    2. Is an instance of any subclass (`P31/P279*`) of `Q486972` (*human settlement*) or `Q15284` (*municipality*).
  - Prioritizes items with `P94` and city/town status (`Q515`) first, eliminating empty results in countries where heraldry is attached to municipalities rather than villages.
- **Universal Wikimedia Commons Search (`Sources/Wiki.elm`)**:
  - Combine prefix lookup (`Coat_of_Arms_of_<Place>`, `<ISO3>_<Place>`, `<Place>_`) with full-text Commons `File:` search (`srnamespace=6`) across multilingual heraldic keywords (`COA`, `coat`, `wappen`, `blason`, `herb`, `escudo`, `stemma`, `crest`, `gerb`, `vapp`, `grb`, `cimer`).

---

## Phase 2: Small-Batch Multi-Country Calibration (`LIMIT=25` Across Diverse Regions)
1. **Select a 12-Country Calibration Set** spanning different languages, scripts, and Wikimedia conventions:
   - Europe: `ee` (Estonia), `lv` (Latvia), `pl` (Poland), `de` (Germany), `fr` (France), `it` (Italy), `es` (Spain), `ro` (Romania)
   - Global: `jp` (Japan), `br` (Brazil), `ca` (Canada), `za` (South Africa)
2. **Run Capped Discovery (`LIMIT=25 ./go --refresh --slow`)** on each calibration country:
   - Fast (~15–30s per country), producing 25 towns/municipalities with up to 9 ranked alternatives each.
3. **Rapid Manual Curation in Browser (`coats.html?country=<iso2>`)**:
   - Inspect the 25 towns using `←`/`→`, double-click to open the **Chessboard** alternative picker when a better SVG exists, and press `1`–`6` to mark quality tiers.
   - **Live Rule Propagation (`@rule:<sig>`)** automatically applies each rule decision across matching entries; press `0` to export `quality_overrides.tsv`.

---

## Phase 3: Feature-Rich Evaluation Learning (`Learn.elm`)
1. **Expand `Learn.elm` Signals Beyond Prefix + Extension**:
   - Learn weights from curated `places.json` + `quality_overrides.tsv` across:
     - **Source channel** (`wikidata-P94`, `wikipedia-infobox`, `commons-prefix`, `commons-search`, `homepage`).
     - **Filename structure** (place-name token overlap ratio, heraldic keyword position, administrative suffix match, negative penalties for maps/flags/seals/logos).
     - **Geometry & aspect ratio** (SVG vs. raster dimensions, square/shield aspect ratio `0.72–1.15` vs. wide banners).
2. **Automated Regression Benchmark (`./go --eval`)**:
   - Measure precision@1 and `good` recall across all curated countries (`sk`, `cz`, `lt`, + 12 calibration countries) before and after weight updates.

---

## Phase 4: Full-Scale Rollout Across All 205 Countries
1. Run `ISO2=<iso2> ./go --refresh` (fast Wikidata `P94`/`P41` + cache pass) across all 205 countries to populate baseline emblems everywhere.
2. Run `--slow` discovery batches on priority countries, curate outliers via `@rule:` propagation in `coats.html`, re-train `data/learned_weights.json`, and build `./dist/` via `./go --dist`.

---

## Phase 5: Content-Based Duplicate & Placeholder Discard Propagation
When a detected coat-of-arms image (such as a generic "missing coat of arms" placeholder, national flag, or administrative banner) repeats identically across multiple towns, manually discarding it in one town (`noisy` or `missing`) automatically discards every matching occurrence:

1. **Multi-Stage Content Fingerprint (`runner.mjs` -> `places.json`)**:
   - Compute a deterministic content signature for every sanitized coat file (`data/<iso2>/media/coats/<file>`):
     - **Stage 1 (Metadata Fast Filter)**: File extension (`svg` vs. `jpg`) + exact pixel dimensions (`WxH`) + byte length.
     - **Stage 2 (Exact File / Pixel Digest)**: SHA-256 hash of normalized SVG bytes or decoded raw RGB pixel buffer (via `sips` / Canvas pixel sampling) so re-encoded or differently named copies of the same graphic produce the exact same `contentHash`.
   - Emit `"contentHash"` on every entry in `places.json` via `Codegen.elm`.
2. **Live Frontend Discard Propagation (`src/Main.elm` + `src/Filter.elm`)**:
   - When the user marks a place's coat as discarded (`5` = `noisy` or `6` = `missing`), match all other places in `model.places` sharing the same `contentHash` (and same file type + dimensions).
   - Propagate the discard decision (`@hash:<contentHash>\t<quality>`) across all matching towns immediately, show the count of deduplicated towns in the undo toast, and export `@hash:` rules into `quality_overrides.tsv`.
3. **Backend Training & Auto-Suppression (`Learn.elm` + `Audit.elm`)**:
   - In `Learn.elm`, treat any `contentHash` appearing on `>= 3` towns (or marked discarded once in `quality_overrides.tsv`) as a known placeholder/non-coat signature so future `--slow` / `--refresh` runs reject it automatically at download time and promote the next clean alternative (`.alt1`).
