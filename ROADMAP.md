# Roadmap: Universal Coat-of-Arms Discovery & Evaluation-Driven Learning

## Done
- [x] **Pure-Elm Discovery Core & Flag Alignment**: Fixed `Types.Flags` vs `runner.mjs` mismatch and verified `scripts/discover` worker.
- [x] **World Country Arrow Navigation & Fast Local Media**: Updated `coats.html` world view to step alphabetically across all 205 countries, cached 512px national coats/flags in `data/meta/`, and added `±2` neighbor preloading.
- [x] **Live Rule Propagation (`@rule:<sig>`) & Undo**: Added rule signatures in `Codegen.elm` and live propagation + Undo toast in `src/Main.elm` / `src/View.elm`.
- [x] **Universal Wikidata SPARQL Query & Commons Search**: Expanded `runner.mjs` SPARQL query (`Q515`, `Q3957`, `Q15284`, `Q486972`, `P94`) and fixed `commonsFileApiUrl` + multilingual Commons search in `Sources/Wiki.elm`.
- [x] **Architecture Docs & GitHub Pages Deployment**: Documented layout and rollback in `ARCH.md` and deployed the world coats page as root on `gh-pages`.
- [x] **Step 1 — Prioritize Towns & `P94` Rows in `Wikidata.elm`**: Merged duplicate SPARQL rows and sorted towns + `P94` items first so `LIMIT=25` batches test key towns first (verified on `ee`: 23/25 `good` + 75 alternatives).

## Next Steps (In Order)
1. **Step 2 — Restore & Boost Slovakia (`sk`) Towns Coverage**: Cross-check `releases/sk-v1/` against `data/sk/` (`wikidata_raw.tsv`, `quality_overrides.tsv`, `media/coats/`) to recover missing/regressed Slovak town coats and bring `sk` towns back to full `good` coverage.
2. **Step 3 — Content-Based Duplicate & Placeholder Discard Propagation (`@hash:`)**: Compute deterministic `contentHash` (type + dimensions + normalized/pixel SHA-256 digest) in `runner.mjs` -> `Codegen.elm`, propagate manual discards (`5`/`6`) across identical images in `src/Main.elm`, and auto-suppress repeated placeholders (`>= 3` towns) in `Learn.elm`.
3. **Step 4 — 12-Country `LIMIT=25` Calibration & Manual Curation**: Run `LIMIT=25 ./go --refresh --slow` across `ee`, `lv`, `pl`, `de`, `fr`, `it`, `es`, `ro`, `jp`, `br`, `ca`, `za` and curate via `coats.html` (`@rule:` + `@hash:` propagation).
4. **Step 5 — Multi-Feature Evaluation Learning (`Learn.elm` + `./go --eval`)**: Expand `Learn.elm` weights (source channel, token overlap, aspect ratio) and benchmark precision@1 and `good` recall across all curated countries before full 205-country rollout.
