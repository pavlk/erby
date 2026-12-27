# Roadmap: Universal Coat-of-Arms Discovery & Evaluation-Driven Learning

## Done
- [x] **Pure-Elm Discovery Core & Flag Alignment**: Fixed `Types.Flags` vs `runner.mjs` mismatch and verified `scripts/discover` worker.
- [x] **World Country Arrow Navigation & Fast Local Media**: Updated `coats.html` world view to step alphabetically across all 205 countries, cached 512px national coats/flags in `data/meta/`, and added `±2` neighbor preloading.
- [x] **Live Rule Propagation (`@rule:<sig>`) & Undo**: Added rule signatures in `Codegen.elm` and live propagation + Undo toast in `src/Main.elm` / `src/View.elm`.
- [x] **Universal Wikidata SPARQL Query & Commons Search**: Expanded `runner.mjs` SPARQL query (`Q515`, `Q3957`, `Q15284`, `P94`, plus `cfg.typeQids` with `P131` timeout fallback & `--retry 2`), fixed `commonsFileApiUrl`/`prefixUrls`/`searchUrl`, and added local-Wikipedia `imageinfo` fallback in `Main.elm`.
- [x] **Architecture Docs & GitHub Pages Deployment**: Documented layout and rollback in `ARCH.md` and deployed the world coats page as root on `gh-pages`.
- [x] **Step 1 — Prioritize Towns & `P94` Rows in `Wikidata.elm`**: Merged duplicate SPARQL rows and sorted towns + `P94` items first so `LIMIT=25` batches test key towns first (verified on `ee`: 23/25 `good` + 75 alternatives).
- [x] **Step 2 — Restore & Boost Slovakia (`sk`) Towns Coverage**: Removed 1,000-row truncation in `Main.elm`, restored 2,098 missing coats from `releases/sk-v1/`, tagged all 140 Slovak towns (`Q515`/`Q3957`), and reached 2,835 total places / 113 `good` towns (80.7%).
- [x] **Step 3 — Content-Based Duplicate & Placeholder Discard Propagation (`@hash:`)**: Computed `contentHash` (`ext:dim:sha256_16` via normalized SVG / raw BMP pixel digest) in `runner.mjs` -> `Codegen.elm`, auto-suppressed repeated placeholders (`>= 3` towns), and wired live `@hash:` discard propagation in `src/Main.elm` + `src/Filter.elm`.
- [x] **Step 4 — Chessboard Top Quality Bar & Shield-Shape Quality Propagation (`@shape-rule:`)**: Added top quality display & selector (`1`–`6`) to `Chessboard.elm`, emitted `shape` + `shapeRule` in `Codegen.elm`, and wired live `@shape-rule:` propagation + persistence on shield approval.
- [x] **Step 5 — Shield-Aware Quality Classification (`Audit.elm` + `Learn.elm` + SVG Aspect Scoring)**: Relaxed raster resolution threshold for shield-shaped coats (`0.74 <= w/h <= 0.98`, `>= 200px`), trained shield weights in `Learn.elm` (boosting `sk` `good` coats to 1,136 / 40.1%), and scored shield SVGs above wide banner SVGs in `runner.mjs`.
- [x] **Step 6 — Deduplicate & Merge Near-Identical Alternative Coats by Resolution**: Computed resolution-invariant perceptual `dhash` (`computeVisualKey`) in `runner.mjs` and merged duplicate alternatives in `Main.elm`, keeping only the highest-resolution version.
- [x] **Step 7 — 12-Country `LIMIT=25` Calibration & Universal Emblem/Navbox Hardening**: Calibrated `ee`, `lv`, `pl`, `de`, `fr`, `it`, `es`, `ro`, `jp`, `br`, `ca`, `za`, penalized regional navbox SVGs (`provincia_`, `regione-`, etc.) below town-matched coats, and added municipal emblem tokens (`emblem`, `symbol`, `chapter`, `章`).
- [x] **Step 8 — Multi-Feature Evaluation Learning (`Learn.elm` + `./go --eval`)**: Expanded `Learn.elm` weights (`prefixes`, `exts`, `shapes`, `sources`, `tokens`, and `@rule:` / `@shape-rule:` training) and added `./go --eval` Precision@1 and Recall benchmark (`86.3%` macro Prec@1 across 146 countries).
- [x] **Step 9 — Cross-Place Duplicate Coat & Non-Latin Slug Purge (`Wikidata.elm` + `Codegen.elm`)**: Fixed `slugify` in `Wikidata.elm` to preserve Cyrillic/Unicode letters instead of collapsing to `place.svg`, purged collided `place.*` files, and refreshed `contentHash` duplicate suppression across all countries.

## Next Steps (In Order)
- All planned roadmap milestones are complete! Ready for full discovery on Russia/non-Latin countries (`ISO2=ru ./go --slow`) and deployment (`./go --deploy`).
