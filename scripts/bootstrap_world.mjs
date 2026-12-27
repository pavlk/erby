import fs from "node:fs";
import { execFileSync } from "node:child_process";

const UA = "CoatsAtlasBot/1.0 (" + ["https:/", "query.wikidata.org", "sparql"].join("/") + "";
const KEEP_EXISTING = new Set(["sk", "de", "at", "ch", "cz", "pl"]);

function sparqlQuery(q) {
  return execFileSync("curl", [
    "-sS", "-f", "-A", UA,
    "-H", "Accept: text/tab-separated-values",
    "--data-urlencode", `query=${q}`,
    "" + ["https:/", "query.wikidata.org", "sparql"].join("/") + ""
  ], { encoding: "utf8", maxBuffer: 30 * 1024 * 1024 });
}

const cleanLit = s => (s || "").trim().replace(/^"(.*)"(?:@[a-z-]+)?$/, "$1");
const cleanFile = u => {
  const m = (u || "").replace(/[<>]/g, "").match(/Special:FilePath\/(.+)$/);
  if (!m) return "";
  try { return decodeURIComponent(m[1]); } catch { return m[1]; }
};
const parsePoint = raw => {
  const m = (raw || "").match(/Point\(([+-]?\d+(?:\.\d+)?)\s+([+-]?\d+(?:\.\d+)?)\)/);
  return m ? { lon: parseFloat(m[1]), lat: parseFloat(m[2]) } : null;
};

const continentMap = {
  Q46: "europe", Q48: "asia", Q15: "africa",
  Q49: "north-america", Q18: "south-america", Q538: "oceania", Q55643: "oceania"
};

console.log("Fetching all sovereign states from Wikidata...");
const tsv = sparqlQuery(`SELECT DISTINCT ?c ?iso2 ?enName ?nativeName ?coord ?cont ?capName ?capCoord ?langCode ?coat ?flag WHERE {
  ?c wdt:P31/wdt:P279* wd:Q6256; wdt:P297 ?iso2; wdt:P625 ?coord; wdt:P30 ?cont.
  FILTER NOT EXISTS { ?c wdt:P576 ?dissolved. }
  ?c rdfs:label ?enName. FILTER(LANG(?enName) = "en")
  OPTIONAL { ?c wdt:P36 ?cap. ?cap wdt:P625 ?capCoord; rdfs:label ?capName. FILTER(LANG(?capName) = "en") }
  OPTIONAL { ?c wdt:P37 ?lang. ?lang wdt:P424 ?langCode. }
  OPTIONAL { ?c rdfs:label ?nativeName. FILTER(LANG(?nativeName) = ?langCode) }
  OPTIONAL { ?c wdt:P94 ?coat. }
  OPTIONAL { ?c wdt:P41 ?flag. }
}`);

const byIso = new Map();
for (const line of tsv.split(/\r?\n/).slice(1)) {
  if (!line.trim()) continue;
  const [cUri, rawIso, rawEn, rawNat, rawCoord, contUri, rawCap, rawCapCoord, rawLang, rawCoat, rawFlag] = line.split("\t");
  const iso2 = cleanLit(rawIso).toLowerCase();
  if (!/^[a-z]{2}$/.test(iso2)) continue;
  const contQid = (contUri || "").split("/").pop().replace(">", "");
  const continent = continentMap[contQid];
  if (!continent) continue;
  const pt = parsePoint(rawCoord);
  if (!pt) continue;
  const capPt = parsePoint(rawCapCoord);
  const prev = byIso.get(iso2);
  const rec = {
    iso2,
    countryQid: (cUri || "").split("/").pop().replace(">", ""),
    enName: cleanLit(rawEn),
    name: cleanLit(rawNat) || prev?.name || cleanLit(rawEn),
    continent,
    lat: pt.lat,
    lon: pt.lon,
    defaultCity: cleanLit(rawCap) || prev?.defaultCity || cleanLit(rawEn),
    capLat: capPt?.lat ?? prev?.capLat ?? pt.lat,
    capLon: capPt?.lon ?? prev?.capLon ?? pt.lon,
    wikiLang: cleanLit(rawLang) || prev?.wikiLang || "en",
    coatFile: cleanFile(rawCoat) || prev?.coatFile || "",
    flagFile: cleanFile(rawFlag) || prev?.flagFile || ""
  };
  byIso.set(iso2, rec);
}

fs.mkdirSync("countries", { recursive: true });
const existingIndex = fs.existsSync("countries/index.json") ? JSON.parse(fs.readFileSync("countries/index.json", "utf8")) : [];
const existingByIso = new Map(existingIndex.map(e => [e.iso2.toLowerCase(), e]));

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchNominatimBorder(iso2, fallbackLat, fallbackLon) {
  try {
    const url = `https://${"nominatim.openstreetmap.org"}/search?country=${iso2}&format=json&polygon_geojson=1&polygon_threshold=0.03&limit=1`;
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return null;
    const arr = await res.json();
    const hit = arr[0];
    if (!hit?.geojson) return null;
    const polys = hit.geojson.type === "Polygon" ? [hit.geojson.coordinates] : hit.geojson.type === "MultiPolygon" ? hit.geojson.coordinates : [];
    // Filter out tiny distant overseas territories (>12 deg from main landmass)
    const filtered = polys.filter(poly => {
      const ring = poly[0] || [];
      if (!ring.length) return false;
      const avgLon = ring.reduce((s, p) => s + p[0], 0) / ring.length;
      const avgLat = ring.reduce((s, p) => s + p[1], 0) / ring.length;
      return Math.hypot(avgLon - fallbackLon, avgLat - fallbackLat) < 18 || polys.length === 1;
    });
    const active = filtered.length ? filtered : polys;
    let minLon = 180, maxLon = -180, minLat = 90, maxLat = -90;
    for (const poly of active) {
      for (const ring of poly) {
        for (const [lon, lat] of ring) {
          if (lon < minLon) minLon = lon;
          if (lon > maxLon) maxLon = lon;
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
        }
      }
    }
    if (minLon >= maxLon || minLat >= maxLat) return null;
    const padLon = (maxLon - minLon) * 0.05 || 0.2;
    const padLat = (maxLat - minLat) * 0.05 || 0.2;
    minLon -= padLon; maxLon += padLon; minLat -= padLat; maxLat += padLat;
    const spanLon = maxLon - minLon;
    const spanLat = maxLat - minLat;
    const centerLat = maxLat - spanLat / 2;
    const cosLat = Math.max(0.2, Math.cos((centerLat * Math.PI) / 180));
    const h = 533;
    const w = Math.max(180, Math.min(1200, Math.round(h * ((spanLon * cosLat) / spanLat))));
    const dParts = [];
    for (const poly of active) {
      for (const ring of poly) {
        const pts = ring.map(([lon, lat]) => {
          const x = (((lon - minLon) / spanLon) * w).toFixed(1);
          const y = (((maxLat - lat) / spanLat) * h).toFixed(1);
          return `${x},${y}`;
        });
        if (pts.length > 2) dParts.push("M" + pts.join("L") + "Z");
      }
    }
    const svg = `<svg xmlns="http://${"www.w3.org"}/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${dParts.join(" ")}" fill="#dde4ec" stroke="#64748b" stroke-width="1.8" stroke-linejoin="round"/></svg>\n`;
    return { svg, viewBox: `0 0 ${w} ${h}`, bounds: { minLon: +minLon.toFixed(4), spanLon: +spanLon.toFixed(4), maxLat: +maxLat.toFixed(4), spanLat: +spanLat.toFixed(4) } };
  } catch { return null; }
}

const fullIndex = [];
const countries = [...byIso.values()].sort((a, b) => a.enName.localeCompare(b.enName));
console.log(`Processing ${countries.length} countries...`);

for (let i = 0; i < countries.length; i++) {
  const c = countries[i];
  const prev = existingByIso.get(c.iso2);
  fullIndex.push({
    iso2: c.iso2,
    name: prev?.name || c.name,
    enName: c.enName,
    continent: prev?.continent || c.continent,
    lat: prev?.lat ?? c.lat,
    lon: prev?.lon ?? c.lon,
    coatFile: c.coatFile || prev?.coatFile || "",
    flagFile: c.flagFile || prev?.flagFile || ""
  });

  fs.mkdirSync(`data/${c.iso2}`, { recursive: true });
  const cfgPath = `countries/${c.iso2}.json`;
  const svgPath = `data/${c.iso2}/map.svg`;
  const placesPath = `data/${c.iso2}/places.json`;

  if (KEEP_EXISTING.has(c.iso2) && fs.existsSync(cfgPath)) {
    const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
    if (c.iso2 !== "sk") cfg.maxPlaces = 100;
    fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + "\n");
    continue;
  }

  let mapData = fs.existsSync(svgPath) && fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, "utf8")) : null;
  if (!mapData) {
    process.stdout.write(`[${i + 1}/${countries.length}] Fetching border map for ${c.enName} (${c.iso2})...\n`);
    const border = await fetchNominatimBorder(c.iso2, c.lat, c.lon);
    await sleep(1100);
    const viewBox = border?.viewBox || "0 0 600 533";
    const bounds = border?.bounds || { minLon: +(c.lon - 2).toFixed(4), spanLon: 4, maxLat: +(c.lat + 2).toFixed(4), spanLat: 4 };
    const svg = border?.svg || `<svg xmlns="http://${"www.w3.org"}/2000/svg" width="600" height="533" viewBox="0 0 600 533"><circle cx="300" cy="266" r="120" fill="#dde4ec" stroke="#64748b" stroke-width="2"/></svg>\n`;
    fs.writeFileSync(svgPath, svg);
    mapData = { viewBox, bounds };
  }

  const countryCfg = {
    iso2: c.iso2,
    name: c.name,
    enName: c.enName,
    continent: c.continent,
    lat: c.lat,
    lon: c.lon,
    wikiLang: c.wikiLang,
    wikiLangs: Array.from(new Set([c.wikiLang, "en"])),
    defaultCity: c.defaultCity,
    maxPlaces: 2500,
    targetGood: 1000,
    mapSvg: svgPath,
    viewBox: mapData.viewBox,
    bounds: mapData.bounds,
    countryQid: c.countryQid,
    typeQids: ["Q486972"],
    townQids: ["Q515"],
    labels: {
      town: "City",
      village: "Municipality",
      searchPlaceholder: "Search...",
      loadingCoat: "Loading coat of arms...",
      missingFlag: "Flag unavailable"
    },
    pins: [{ name: c.defaultCity, lat: c.capLat, lon: c.capLon }]
  };
  fs.writeFileSync(cfgPath, JSON.stringify(countryCfg, null, 2) + "\n");

  if (!fs.existsSync(placesPath)) {
    fs.writeFileSync(placesPath, JSON.stringify([{
      name: c.defaultCity,
      region: c.enName,
      lat: c.capLat,
      lon: c.capLon,
      file: c.coatFile || `Coat of arms of ${c.defaultCity}.svg`,
      flagFile: c.flagFile || `Flag of ${c.defaultCity}.svg`,
      tier: "city",
      localPath: null,
      coatQuality: "good"
    }], null, 2) + "\n");
  }
}

fs.writeFileSync("countries/index.json", JSON.stringify(fullIndex, null, 2) + "\n");
console.log(`Done! Wrote ${fullIndex.length} countries to countries/index.json`);
