Here is a concise, self-contained handover summary you can paste directly into a fresh session to pick up right where we left off.

Project Handover: Slovak Municipal Coats of Arms & Flags Pipeline (/home/pal/src/erby)


1. Architecture & Files

• discover_crests.sh: Orchestrator script. Sources fetch_normalize.sh and probe_worker.sh, runs process_norm_row across 2,782 Slovak municipalities (xargs -P 8), and generates media_audit.tsv and src/AllPlaces.elm.
• fetch_normalize.sh: Queries Wikidata SPARQL (VALUES ?type { wd:Q6784672 wd:Q515 wd:Q3957 }, wdt:P17 wd:Q214) for Slovak municipalities, coordinates (P625), districts (P131), coats of arms (P94), flags (P41), and official websites (P856), writing wikidata_raw.tsv and tmp_discover/normalized.tsv.
• probe_worker.sh: Worker functions (extract_wiki_candidates, measure_file, download_and_measure, process_norm_row) that validate/score cached media (SVG = 100000000, raster = width * height) and fall back through:
	1. wikidata_commons (Special:FilePath)
	2. sk_wikipedia_infobox (sk.wikipedia.org/w/api.php?action=parse&prop=images|text)
	3. municipal_homepage (currently static URL path guesses)

2. Fixes Completed in This Session

• Corrupt SVG / 404 HTML cache poisoning: Removed blind [[ "$f" == *.svg ]] shortcut in measure_file() so saved HTML 404 pages score 0|0x0 and get overwritten.
• Argument list too long on large Wikipedia pages: Changed extract_wiki_candidates() to read Wikipedia API JSON via stdin instead of passing $body as a CLI argument.
• Parsoid Wikipedia HTML: Updated extract_wiki_candidates() to parse thumb.wikimedia.org URLs and strip /120px-... suffixes.
• Giraltovce resolution: Resolved via Wikidata/Commons (media/coats/giraltovce.png, 151x181), and verified that placing the higher-res vector from https://giraltovce.sk into media/coats/giraltovce.svg (downloaded manually due to hCaptcha on giraltovce.sk) will be preserved permanently because ex_sc == 100000000.

3. Current Audit Baseline (n = 2782 municipalities)

• Flags: 2728 Good (98.1%), 54 Missing (1.9%)
• Coats of Arms: 584 Good (21.0%), 60 Medium (2.2%), 416 Low (15.0%), 1722 Missing (61.9%)

4. Key Findings & Next Steps for Fresh Session

1. Why 1,722 coats of arms are missing (municipal_homepage misses):
	• Slovak municipal websites use predictable CMS platforms whose media URLs cannot all be guessed without parsing the homepage HTML:
		• WEBy Group / UNI CMS (e.g., giraltovce.sk): /portals_pictures/i_XXXXXX/i_XXXXXXX.{svg,png} (note: some instances use hCaptcha).
		• Webex Digital / ECHELON 2 (e.g., nandraz.sk): /design/images/erb.svg (and flag-sk.svg / vlajka.svg).
		• Galileo Corporation (e.g., velkaves.sk): both _lego (/skins/<slug>_lego/images/crest.png) and _lego2.
2. Wikimedia HTTP 429 & Tail Latency:
	• Running 8 parallel workers (xargs -P 8) triggers HTTP 429 rate limits on commons.wikimedia.org, and slow/unresponsive municipal sites cause long tail stalls (--max-time 8 across ~20–40 fallback URLs per missing municipality).
3. Planned Improvements to Implement Next:
	• HTML homepage scraping in probe_worker.sh: Fetch $origin once (with --connect-timeout 2 --max-time 4), skip if hCaptcha/challenge page, and extract <img src> / <a href> candidates matching erb|znak|crest|portals_pictures|design/images.
	• Speed & rate-limit tuning: Add a 2-second reachability check before probing a municipal domain, tighten curl timeouts (--connect-timeout 3 --max-time 5), and throttle Wikimedia concurrency (-P 3 or -P 4) to prevent HTTP 429 drops.
	• Optional overrides.tsv: Support a persistent override mapping (slug -> url_or_local_file) for hCaptcha-protected sites like giraltovce.sk.
Would you like any tweaks to this handover note, or are you ready to start the fresh session with it?

