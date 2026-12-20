# Discovery Pipeline — Data Formats, Algorithms & Optimizations

## 1. Architecture (`scripts/discover/`)
The discovery system uses a **pure Elm (`Platform.worker`) state machine** paired with a **~95-line Node.js I/O shim (`runner.mjs`)**:

* **`src/Main.elm`**: Manages the 48-worker concurrent job pool, waterfall stages, and state transitions.
* **`src/Wikidata.elm`**: Parses raw SPARQL TSV output, deduplicates municipalities, cleans district names, and generates ASCII slugs.
* **`src/Overrides.elm`**: Parses manual `overrides.tsv` rules for bot-protected municipal websites.
* **`src/Sources/Wiki.elm`**: Builds Wikimedia Commons `imageinfo` API queries, unscales Wikipedia `/thumb/` URLs, and filters placeholder filenames.
* **`src/Sources/Homepage.elm`**: Extracts and filters heraldic image URLs from a single fetch of each municipality's official website.
* **`src/Audit.elm` & `src/Codegen.elm`**: Classifies image resolution tiers and generates `media_audit.tsv` and `src/AllPlaces.elm`.
* **`runner.mjs`**: Executes HTTP requests with hard timeouts, memoizes homepage HTML, inspects binary image headers (`SVG`, `PNG`, `JPEG`, `GIF`), and writes files to disk.

---

## 2. Data Formats & Storage Layout

| Artifact | Format | Schema & Role |
| :--- | :--- | :--- |
| **`wikidata_raw.tsv`** | TSV | Raw SPARQL result (`wdt:P17 wd:Q214`): `name \t coord \t distName \t town \t coa \t flag \t site` |
| **`overrides.tsv`** | TSV | Manual overrides: `slug \t coa\|flag \t local_path_or_url` |
| **`media/coats/<slug>.<ext>`** | Binary | Cached coat of arms (`svg`, `png`, `jpg`, `gif`). Replaced only if a higher-scoring file is found. |
| **`media/flags/<slug>.<ext>`** | Binary | Cached municipal flag (`svg`, `png`, `jpg`, `gif`). |
| **`media_audit.tsv`** | TSV | Full audit table: `name \t region \t lat \t lon \t tier \t coa_file \t coa_url \t coa_dim \t flag_file \t flag_url \t flag_dim` |
| **`src/AllPlaces.elm`** | Elm | Generated Elm module exporting `allPlaces : List Place` with `coatQuality` metadata. |

---

## 3. Quality Scoring & Tier Classification
Every downloaded or cached buffer is inspected at the byte level (`measureBuffer`):

* **HTML / Error Guard (`score = 0`)**: Rejects `<!doctype` or `<html` payloads so 404/challenge pages never overwrite valid media.
* **Placeholder Guard (`score = 0`)**: Rejects Wikimedia's blank gray shield SVG (`< 400 bytes` containing `#4d4d4d`).
* **Vector (`SVG`) (`score = 100,000,000`)**: Highest score; immediately completes the job without further network calls.
* **Raster (`PNG` / `JPG` / `GIF`) (`score = width × height`)**: Parsed directly from binary headers (`IHDR`, `SOF0/SOF2`, or GIF screen descriptor).
  * **`Good`**: `SVG` or `max(width, height) >= 600 px`
  * **`Medium`**: `300 px <= max(width, height) < 600 px`
  * **`Low`**: `max(width, height) < 300 px`
  * **`Missing`**: `score == 0`

---

## 4. Discovery Pseudo-Algorithm

```text
ALGORITHM DiscoverMunicipalMedia(flags):
  1. INGEST & CACHE SCAN
     places ← parseAndDedupe(wikidata_raw.tsv)         // 2,778 Slovak towns & villages
     cache  ← scanBinaryHeaders("media/coats", "media/flags")
     queue  ← flatten([ (p, COAT), (p, FLAG) for p in places ])

  2. CONCURRENT WORKER POOL (max 48 active jobs in flight)
     WHILE queue not empty OR activeJobs > 0:
       fillPoolUpTo(48):
         (place, kind) ← queue.pop()
         best ← cache.get(place.slug, kind) OR EmptyResult(score = 0)

         // Fast-path exit: offline sync, cached non-slow run, or already an SVG
         IF flags.offline OR (NOT flags.slow AND best.score > 0) OR best.score == 100_000_000:
           recordResult(place, kind, best)
           CONTINUE

         // Stage 1: Manual Overrides & Direct Wikidata Commons Claim (P94 / P41)
         FOR source IN [ overrides.get(place.slug, kind), place.wikidataClaim(kind) ]:
           best ← upgradeIfBetter(best, resolveViaImageInfoOrDirect(source, best.score))

         // Stage 2: Slovak Wikipedia Infobox API (only if no cached raster exists yet)
         IF best.score == 0:
           FOR title IN [ place.name + " (okres ...)", place.name ]:
             files ← extractUnscaledThumbAndImages(fetchWikiApi(title), kind)
             FOR fn IN files (up to 5):
               best ← upgradeIfBetter(best, resolveViaImageInfo(fn, best.score))

         // Stage 3: Single-Fetch Municipal Homepage DOM Scrape (memoized per URL)
         IF best.score < 100_000_000 AND place.site != "":
           html ← fetchHtmlMemoized(place.site)
           IF NOT isBotChallenge(html):                // Bail out on hCaptcha / Cloudflare
             urls ← extractRelevantAssets(html, kind)  // Matches erb|znak|crest|portals_pictures
             FOR url IN urls (up to 4):
               best ← upgradeIfBetter(best, downloadAndMeasure(url))

         saveBestToDiskIfUpgraded(place.slug, kind, best)
         recordResult(place, kind, best)

  3. EMIT OUTPUTS
     write("media_audit.tsv", toTsv(results))
     write("src/AllPlaces.elm", emitElmModule(results))
     printSummaryTable(results)
```

---

## 5. Key Optimizations
1. **Pre-Download Resolution Check (`imageinfo` API)**: Queries `commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|size` before downloading binary files, skipping transfers if `width × height <= cachedScore` and avoiding `Special:FilePath` `429` rate limits.
2. **Unscaled Wikipedia Thumbnails**: Extracts original filenames from `/thumb/<h1>/<h2>/<File>/<px>-<File>` URLs in Wikipedia infobox HTML instead of downloading low-res thumbnails.
3. **Memoized Homepage Scraping + Early Bot Bailout**: Caches homepage HTML in memory so `coa` and `flag` jobs share one fetch, aborts immediately on `hcaptcha` or `Bezpečnostné overenie`, and filters `<img src>` / `<a href>` attributes for Slovak CMS patterns (Webex `/design/images/erb.*`, WEBy Group `/portals_pictures/...`, Galileo `_lego`).
4. **Hard `Promise.race` Timeouts (1500 ms) & Token-Bucket Pacing**: Bounds every HTTP request (including body reads) with a 1.5-second `Promise.race` deadline so dead municipal servers never stall worker slots, while spacing Wikimedia API requests at 120 ms intervals (~8 req/sec).
