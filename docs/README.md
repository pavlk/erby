# Slovak Municipal Coats of Arms & Flags (`erby`) — Architecture Overview

## 1. System Architecture
`erby` is an offline-first civic heraldry explorer covering **2,778 Slovak municipalities** (cities, towns, and villages). It splits **asset discovery** from **interactive presentation** so the web viewer (`erby.html` + `app.js`) runs as a fast, zero-backend static application.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│  OFFLINE DISCOVERY PIPELINE (scripts/discover/)                         │
│  Wikidata SPARQL + Commons imageinfo + sk.wikipedia + Municipal Sites   │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ emits
                                     ▼
            ┌─────────────────────────────────────────────────┐
            │  DECOUPLING BOUNDARY (Static Generated Assets)  │
            │  • src/AllPlaces.elm  (typed metadata + tiers)  │
            │  • media/coats/*      (validated SVG/rasters)   │
            │  • media/flags/*      (validated SVG/rasters)   │
            │  • media_audit.tsv    (coverage & audit log)    │
            └────────────────────────┬────────────────────────┘
                                     │ compiled into
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  STATIC WEB APPLICATION (erby.html + app.js)                            │
│  Interactive map, quality-first navigation, live Wiki & fallback loader │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. How the Data Format Keeps Discovery and `erby.html` Independent
The discovery worker and the frontend viewer never import each other's modules or share runtime dependencies. They communicate strictly across a **static file boundary**:

1. **Compile-Time Elm Module (`src/AllPlaces.elm`):**
   * The discovery worker emits a pure Elm list (`allPlaces : List Place`) conforming to the `Place` record schema in `src/Types.elm`.
   * Elm's type checker verifies schema compatibility at compile time (`elm make src/Main.elm --output=app.js`).
   * The frontend has zero knowledge of *how* an asset was discovered (Wikidata, Wikipedia, CMS scrape, or `overrides.tsv`)—it only consumes `localPath` and `coatQuality`.
2. **Deterministic Local Asset Paths (`media/coats/<slug>.<ext>`):**
   * Validated images are saved under normalized ASCII slugs (`zvolen.svg`, `banska-bystrica.png`).
   * `erby.html` loads local files directly via relative paths with zero runtime scraping or CORS issues, falling back to live Wikimedia API queries only when `localPath` is `Nothing`.
3. **Plain-Text Audit Log (`media_audit.tsv`):**
   * Tab-separated plain text lets shell scripts (`./media_stats.sh`), spreadsheets, or CI checks audit coverage independently of Elm or Node.js.

---

## 3. Making the System Country-Independent in the Future
To generalize `erby` beyond Slovakia while preserving the frozen Slovak baseline:

1. **Freeze the Slovak Reference Baseline:**
   * Tag the completed Slovak dataset (`v1-slovakia-complete`) and keep `overrides.tsv` + `media_audit.tsv` as a regression benchmark.
2. **Externalize Country Profiles (`config/countries/<iso2>.json`):**
   * Move country-specific rules out of `Wikidata.elm` and `Sources/` into declarative JSON configs:
     * Wikidata country Q-ID (`Q214` for Slovakia, `Q213` for Czechia, etc.) and administrative unit classes (`Q6784672`, `Q515`, `Q3957`).
     * Wikipedia language code (`sk`, `cs`, `pl`, `de`).
     * Localized heraldic keywords (`erb|znak|pecat` vs. `znak|prapor` vs. `wappen|flagge`) and diacritic normalization maps.
3. **Switch from Generated `.elm` to Per-Country JSON Bundles (`data/<iso2>/places.json`):**
   * Instead of compiling one country's records into `app.js`, emit `data/<iso2>/places.json` alongside `media/<iso2>/coats/`.
   * Update `erby.html` to accept a country selector (`?country=sk`), fetch the corresponding JSON bundle and SVG/TopoJSON map outline dynamically, and reuse the exact same Elm UI, quality sorting, and `1:1` zoom viewer for any country.
