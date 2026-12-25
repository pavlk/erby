# Handover: Municipal Coat of Arms Atlas (`~/src/erby`)

## 1. Project Architecture
- **Frontend (Elm 0.19.3):** `src/Main.elm`, `src/View.elm`, `src/Chessboard.elm`, `src/Filter.elm`, `src/Api.elm`, `src/Types.elm`, `src/DiscoveryRules.elm`
- **Build & Serve CLI:** `./go` (`--run`, `--compile`, `--dist`, `--deploy`, `--embed`, `--check`, `--stats`, `--global-stats`, `--world`, `--clean-alts`)
- **Discovery Pipeline (Node.js + Elm Worker):**
  - `scripts/discover/runner.mjs` (fetches SPARQL `wikidata_raw.tsv`, runs `scripts/discover/elm.js`, calls `discoverAllCoatCandidates` + `downloadAlternativeCoats`, saves `data/<iso2>/places.json`)
  - `scripts/discover/src/Main.elm` & `scripts/discover/src/Sources/Wiki.elm` (Elm worker querying Commons + local Wikipedia `imageinfo` and `parse` APIs)
  - `scripts/discover/rank_candidates.mjs` (scrapes Wikidata `P94`/`P154`, `<lang>wiki` + `enwiki` REST HTML & `prop=images`, Commons `allimages` prefix, and Slovak `ives.minv.sk/heraldreg` ASP.NET POST)
  - `scripts/discover/media_check.mjs` (image sanitization via `sharp`, `scoreHeraldry`, `measureBuffer`, `downloadAlternativeCoats`)
  - `scripts/bake_overrides.mjs` & `scripts/learn_weights.mjs` (applies manual overrides and learns feature weights in `data/learned_weights.json`)

## 2. Current Symptoms & Root Causes to Fix Next

### Issue A: US Wikipedia Links Still Missing (`countries/us.json` + `src/Api.elm`)
- **Symptom:** US places (e.g., *Alton*) have no clickable Wikipedia link in `View.elm` (`viewTitleNav`).
- **Root Cause to Check:**
  1. Verify `countries/us.json` has `"wikiLang": "en"` (was previously `"ch"`).
  2. In `src/Api.elm` (`fetchWikiSummary`), when `p.wikiUrl` is `Nothing`, it queries `https://wikipedia.org<p.name>` (e.g. `Alton`), which returns a disambiguation page (`type: "disambiguation"`) or 404 for ambiguous US city names (`Alton, Illinois`, `Springfield`, etc.).
  3. **Fix Needed:**
     - Include `?sitelink` (`schema:about ?item ; schema:isPartOf <https://wikipedia.org>`) in the SPARQL query in `scripts/discover/runner.mjs` and preserve `wikiUrl` in `scripts/discover/src/Wikidata.elm` -> `Codegen.elm` -> `places.json`.
     - In `src/Api.elm`, if `fetchWikiSummary` returns `type == "disambiguation"` (or fails) and `p.region` is non-empty, fall back to `p.name ++ ", " ++ p.region` (e.g., `Alton, Illinois`), and also fetch state name in SPARQL (`OPTIONAL { ?item wdt:P131* ?state . ?state wdt:P31 wd:Q35657 . }`) so `p.region` is the US state rather than `"United States"`.

### Issue B: US Coats of Arms Still Wrong / Low Quality (e.g., *Alton*)
- **Symptom:** Cities like *Alton* still get bad/missing coats or generic rectangular/repeated images.
- **Root Cause to Check:**
  1. `data/us/wikidata_raw.tsv` had `"United States"` as `?distName` instead of the actual US state (`Illinois`), so state-scoped Wikipedia & Commons queries (`Alton, Illinois`, `Seal of Alton, Illinois`) never ran.
  2. In `scripts/discover/media_check.mjs`, check that `downloadAlternativeCoats` uses valid `https://wikimedia.org{encoded}` and `https://${localLang}.wikipedia.org/wiki/Special:FilePath/${encoded}` URLs (some earlier string replacements had stripped `/wiki/Special:FilePath/`).
  3. Deduplicate repeated identical images across different places in the same country (if the exact same SHA-1 image hash appears on >2 places in `data/<iso2>/places.json`, reject it as a generic state/portal banner).
  4. In `scripts/discover/src/Sources/Wiki.elm`, search disambiguated titles (`<Name>, <State>`) when `lang == "en"` and `place.region` is a US state.

### Issue C: Verify Recent Fixes Across Countries
1. ** Austria (`at`):** `Sources/Wiki.elm` now tries `<Name> (<Bundesland>)` on `de.wikipedia.org` and `AUT_<Name>_COA` / `Wappen_at_<name>` on Commons. Re-run `node scripts/discover/runner.mjs --country at --refresh` and verify `Wilfersdorf (Niederösterreich)` and `Windhaag bei Freistadt`.
2. **Slovakia (`sk`):** `fetchSlovakHeraldry` in `scripts/discover/rank_candidates.mjs` submits ASP.NET WebForms `POST` to `https://minv.sk`. Test with a missing Slovak village to verify `wp_detail.aspx?ID=...` image extraction.
3. **Cyrillic & Localized `File:` Prefixes:** Ensure `FILE_PREFIX` in `rank_candidates.mjs` and `cleanFile` in `DiscoveryRules.elm` cover `Файл:` (`ru`/`uk`/`bg`/`be`) and other localized Wikipedia file namespaces.

## 3. Useful Commands
- Recompile discovery Elm worker: `(cd scripts/discover && npx elm make src/Main.elm --output=elm.js)`
- Rediscover specific countries: `for c in us at sk; do node scripts/discover/runner.mjs --country "$c" --refresh; done`
- Check single place: `ISO2=us ./go --check "Alton"`
- Country & global stats: `ISO2=us ./go --stats` and `./go --global-stats`
- Build & serve UI: `./go --run`
