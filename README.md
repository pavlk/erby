# Municipal Coats of Arms Atlas (`erby` & `coats`)

Interactive map and curation tool for municipal coats of arms and flags across Europe and the world.

## Live Pages
* **`/` (`erby.html`)**: Frozen Slovakia baseline (`v1.0-slovakia`, 2,778 municipalities) served from `releases/sk-v1/`.
* **`/coats/` (`coats.html`)**: Multi-country viewer with **World › Europe › Country** navigation (`?country=sk`, `?level=europe`, `?level=world`).

## Usage & Docs
* Run `./go --help` for build, deploy, discovery, and stats commands.
* See [`ARCHITECTURE.md`](ARCHITECTURE.md) for data pipelines and module layout.

## Browser Shortcuts
* **`←` / `→`**: Previous / next municipality
* **`1` – `6`**: Rate coat (`1` good, `2` medium, `3` low, `4` verylow, `5` noisy, `6` missing)
* **`V`**: Cycle quality visibility filter
* **`0`**: Export current country's `quality_overrides_<iso2>.tsv`
* **Double-click coat**: Toggle 1:1 pixel zoom
* **Double-click country** (on Europe/World map): Open country
