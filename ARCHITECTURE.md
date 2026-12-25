# Architecture Overview

The repository is split into a **compile-free static viewer** (`src/`, `coats.html`) and a **multi-country discovery pipeline** (`scripts/discover/`), connected purely via JSON manifests.

## Directory Layout
```text
countries/
  index.json          # Master list of countries, coordinates, and continents
  <iso2>.json         # Per-country config (Wikidata Q-IDs, map bounds, localized labels)
data/
  meta/               # Continental & global SVG silhouettes (europe.svg, world.svg)
  <iso2>/
    map.svg           # Projected country border SVG (viewBox 1032x533)
    places.json       # Discovered municipalities, coordinates, and coat quality tiers
    quality_overrides.tsv
    media/coats/      # Vector .svg and capped <=800px .jpg coats (with .vN.jpg backups)
    media/flags/      # Cached municipal flags
releases/sk-v1/       # Immutable frozen snapshot of the original Slovakia release
src/                  # Elm 0.19 frontend (Types, Api, Media, Filter, MapLayer, View, Main)
scripts/discover/     # Elm + Node.js/Sharp media discovery & image sanitizer
```

## 1. Discovery Pipeline (`scripts/discover/`)
1. **SPARQL Ingest (`runner.mjs`)**: Queries `query.wikidata.org/sparql` via `curl` POST for cities/towns first, then municipalities, capped at `1,000` places per country.
2. **Candidate Resolution (`Main.elm` + `Sources/`)**: Queries Wikimedia Commons and Wikipedia infoboxes for coat of arms and flag files.
3. **Sanitization & Versioning (`media_check.mjs`)**:
   * Keeps pure vector `.svg` files untouched.
   * Resizes rasters (`.png`, `.gif`, `.jpg`) to max **800×800 px**, flattens alpha onto white, and converts to **`.jpg`**.
   * Backs up any overwritten image as `<slug>.v1.jpg`, `<slug>.v2.jpg`, etc.
4. **Bake Overrides (`scripts/bake_overrides.mjs`)**: Applies `data/<iso2>/quality_overrides.tsv` onto `data/<iso2>/places.json`.

## 2. Frontend Viewer (`src/`)
1. **`coats.html` Bootstrap**: Reads `?country=<iso2>` or `?level=europe|world`, fetches `countries/<iso2>.json` + `data/<iso2>/places.json`, loads `erby_quality_overrides_<iso2>` from `localStorage`, and passes everything as `flags` into `Elm.Main`.
2. **Elm Modules**:
   * `Types.elm`: Core data models, JSON decoders, and equirectangular coordinate projection (`projectCoords`).
   * `View.elm` & `MapLayer.elm`: Renders the breadcrumb bar, SVG pin overlay, Wikipedia summary, flag, search list, and coat stage.
   * `Media.elm` & `Api.elm`: Resolves local cached media or falls back to live Wikimedia Commons / Wikipedia REST APIs.
