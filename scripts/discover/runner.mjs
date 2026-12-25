import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { sanitizeMedia, measureBuffer, saveWithBackup, scanCache, downloadAlternativeCoats } from "./media_check.mjs";
import { discoverAllCoatCandidates, fetchSlovakHeraldry } from "./rank_candidates.mjs";

const argv = process.argv.slice(2);
const cIdx = argv.indexOf("--country");
const iso2 = (cIdx >= 0 && argv[cIdx + 1] ? argv[cIdx + 1] : "sk").toLowerCase();
const dataDir = `data/${iso2}`;
const placesFile = `${dataDir}/places.json`;

if (argv.includes("--check")) {
  const norm = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = norm(argv[argv.indexOf("--check") + 1] || "");
  for (const p of JSON.parse(fs.readFileSync(placesFile, "utf8"))) {
    if (norm(p.name).includes(q)) console.log(`${p.name} | quality: ${p.coatQuality} | file: ${p.localPath || "-"}`);
  }
  process.exit(0);
}

const req = createRequire(import.meta.url);
const { Elm } = req("./elm.js");
const cfg = JSON.parse(fs.readFileSync(`countries/${iso2}.json`, "utf8"));
const UA = "CoatsAtlasBot/1.0 (https://wikidata.org; coats-atlas@proton.me)";
const args = new Set(argv);
const START = Date.now();
fs.mkdirSync(`${dataDir}/media/coats`, { recursive: true });
fs.mkdirSync(`${dataDir}/media/flags`, { recursive: true });

function drawProgress(done, total) {
  const pct = total > 0 ? Math.floor((done * 100) / total) : 0, filled = Math.floor((pct * 32) / 100);
  const sec = Math.floor((Date.now() - START) / 1000);
  process.stdout.write(`\r\x1b[2K  [${iso2.toUpperCase()}] [${"#".repeat(filled)}${"-".repeat(32 - filled)}] ${String(pct).padStart(3)}% (${done}/${total}) | ${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`);
}

let nextWikiSlot = 0;
const htmlMemo = new Map();
async function fetchTimed(url, ms = 5000) {
  if (/wik(ipedia|imedia)\.org/.test(url) && !url.includes("upload.wikimedia.org")) {
    const wait = Math.max(0, nextWikiSlot - Date.now());
    nextWikiSlot = Math.max(Date.now(), nextWikiSlot) + 120;
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
  }
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/tab-separated-values,application/json;q=0.9,*/*;q=0.8" }, signal: ctrl.signal });
    return res.ok ? { ct: res.headers.get("content-type") || "", buf: Buffer.from(await res.arrayBuffer()) } : null;
  } catch { return null; } finally { clearTimeout(timer); }
}

const rawTsvPath = `${dataDir}/wikidata_raw.tsv`;
if (args.has("--refresh") || !fs.existsSync(rawTsvPath)) {
  const limit = cfg.maxPlaces || 2500;
  const langs = Array.from(new Set([...(cfg.wikiLangs || [cfg.wikiLang || "en"]), "en"]));
  const langList = langs.join(",");
  const runSparqlWithBackoff = (q) => {
    const ep = ["https:/", "query.wikidata.org", "sparql"].join("/");
    const delays = new Array(2, 12, 25, 45, 75);
    for (let attempt = 0; attempt < delays.length; attempt++) {
      execFileSync("sleep", [String(delays[attempt])]);
      try {
        return execFileSync("curl", ["-sS", "-f", "-A", UA, "-H", "Accept: text/tab-separated-values", "--data-urlencode", `query=${q}`, ep], { encoding: "utf8", timeout: 90000, stdio: ["ignore", "pipe", "pipe"] });
      } catch (err) {
        const msg = String(err.stderr || err.message || "");
        if (attempt < delays.length - 1 && (msg.includes("429") || msg.includes("504") || msg.includes("timed out"))) {
          process.stdout.write(`\n  [SPARQL] Rate-limited/busy for ${iso2}, retrying in ${delays[attempt + 1]}s...\n`);
          continue;
        }
        throw err;
      }
    }
  };
  const fetchQid = (qid, isTown, lim) => {
    const directQ = `SELECT DISTINCT ?name ?coord ?distName ?town ?coa ?flag ?site WHERE { ?item wdt:P17 wd:${cfg.countryQid} ; wdt:P31 wd:${qid} ; wdt:P625 ?coord . BIND("${isTown ? "1" : ""}" AS ?town) BIND("${cfg.name}" AS ?distName) OPTIONAL { ?item wdt:P94 ?coa_coa. }
  OPTIONAL { ?item wdt:P158 ?coa_seal. }
  OPTIONAL { ?item wdt:P154 ?coa_logo. }
  BIND(COALESCE(?coa_coa, ?coa_seal, ?coa_logo) AS ?coa) OPTIONAL { ?item wdt:P41 ?flag . } OPTIONAL { ?item wdt:P856 ?site . } SERVICE wikibase:label { bd:serviceParam wikibase:language "${langList}". ?item rdfs:label ?name. } } LIMIT ${lim}`;
    let lines = runSparqlWithBackoff(directQ).trim().split("\n");
    if (lines.length < 50) {
      const subQ = `SELECT DISTINCT ?name ?coord ?distName ?town ?coa ?flag ?site WHERE { ?item wdt:P17 wd:${cfg.countryQid} ; wdt:P31/wdt:P279* wd:${qid} ; wdt:P625 ?coord . BIND("${isTown ? "1" : ""}" AS ?town) BIND("${cfg.name}" AS ?distName) OPTIONAL { ?item wdt:P94 ?coa_coa. }
  OPTIONAL { ?item wdt:P158 ?coa_seal. }
  OPTIONAL { ?item wdt:P154 ?coa_logo. }
  BIND(COALESCE(?coa_coa, ?coa_seal, ?coa_logo) AS ?coa) OPTIONAL { ?item wdt:P41 ?flag . } OPTIONAL { ?item wdt:P856 ?site . } SERVICE wikibase:label { bd:serviceParam wikibase:language "${langList}". ?item rdfs:label ?name. } } LIMIT ${lim}`;
      const subLines = runSparqlWithBackoff(subQ).trim().split("\n");
      if (subLines.length > lines.length) lines = subLines;
    }
    return lines;
  };
  let lines = fetchQid(cfg.townQids[0], true, limit);
  if (lines.length - 1 < limit && cfg.typeQids[0] !== cfg.townQids[0]) {
    const extra = fetchQid(cfg.typeQids[0], false, limit - Math.max(0, lines.length - 1));
    lines = lines.length > 1 ? [...lines, ...extra.slice(1)] : extra;
  }
  if (lines.length > 1 && lines[0].startsWith("?name")) fs.writeFileSync(rawTsvPath, lines.join("\n") + "\n");
  else { console.error("Wikidata SPARQL returned no rows for " + iso2); process.exit(1); }
}

const app = Elm.Main.init({ flags: {
  refresh: args.has("--refresh"), offline: args.has("--offline"), slow: args.has("--slow"), wikiLang: cfg.wikiLang, wikiLangs: Array.from(new Set([...(cfg.wikiLangs || [cfg.wikiLang || "en"]), "en"])), targetGood: cfg.targetGood || (iso2 === "sk" ? 3000 : 1000),
  rawTsv: fs.readFileSync(rawTsvPath, "utf8").replace(/(?:%[0-9A-Fa-f]{2})+/g, (m) => { try { return decodeURIComponent(m); } catch { return m; } }),
  overridesTsv: fs.existsSync(`${dataDir}/quality_overrides.tsv`) ? fs.readFileSync(`${dataDir}/quality_overrides.tsv`, "utf8") : "",
  existingCache: [...await scanCache(`${dataDir}/media/coats`, "coa"), ...await scanCache(`${dataDir}/media/flags`, "flag")]
}});

app.ports.sendCommand.subscribe(async cmd => {
  if (cmd.type === "finish") {
    fs.writeFileSync(`${dataDir}/media_audit.tsv`, cmd.auditTsv);
    const places = JSON.parse(cmd.placesJson);
    {
      const coatsDir = `${dataDir}/media/coats`;
      const diskFiles = fs.readdirSync(coatsDir);
      let idx = 0;
      const workers = Array.from({ length: 6 }, async () => {
        while (idx < places.length) {
          const p = places[idx++];
          const slug = p.localPath ? path.parse(p.localPath).name : p.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
          const cachedAlts = diskFiles.filter(f => f.startsWith(`${slug}.alt`)).sort();
          if ((args.has("--offline") || !args.has("--refresh")) && cachedAlts.length > 0) {
            const mainF = p.localPath ? path.basename(p.localPath) : "";
            p.alternatives = [...(mainF ? [{ file: mainF, commons: p.file, sources: ["cached"] }] : []), ...cachedAlts.map(f => ({ file: f, commons: f, sources: ["cached"] }))];
            continue;
          }
          if (args.has("--offline")) continue;
          let qid = p.qid || "";
          if (!qid) {
            const sr = await fetchTimed(`https://wikidata.org{encodeURIComponent(p.name)}&language=${cfg.wikiLang || "en"}&limit=2&format=json`, 2500);
            try { qid = JSON.parse(sr.buf.toString()).search?.[0]?.id || ""; } catch {}
          }
          const cands = await discoverAllCoatCandidates({ placeName: p.name, localLang: cfg.wikiLang, iso3: cfg.iso3 || "", wikidataId: qid, iso2, countryCfg: cfg });
          if (cands.length) console.log("[ALT-CANDS]", p.name, cands.slice(0, 3).map(c => `${c.commons}(${c.score})`));
          p.alternatives = await downloadAlternativeCoats(coatsDir, slug, cands, fetchTimed, cfg.wikiLang || "en");
          if (p.alternatives.length > 0 && (!p.localPath || p.coatQuality === "missing" || p.coatQuality === "noisy" || p.coatQuality === "verylow")) {
            p.localPath = `${coatsDir}/${p.alternatives[0].file}`;
            p.file = p.alternatives[0].commons;
            p.coatQuality = "good";
          }
        }
      });
      await Promise.all(workers);
    }
    fs.writeFileSync(placesFile, JSON.stringify(places, null, 2));
    console.log(`\n${cmd.summary}`);
    process.exit(0);
  }
  drawProgress(cmd.done, cmd.total);
  if (cmd.type === "text" || cmd.type === "html") {
    if (cmd.type === "html" && htmlMemo.has(cmd.url)) return app.ports.recvEvent.send({ type: "html", jid: cmd.jid, body: htmlMemo.get(cmd.url) });
    const res = await fetchTimed(cmd.url, 1500);
    const body = res ? res.buf.toString("utf8") : "";
    if (cmd.type === "html") htmlMemo.set(cmd.url, body);
    app.ports.recvEvent.send({ type: cmd.type, jid: cmd.jid, body });
  }
  if (cmd.type === "media") {
    const r = fs.existsSync(cmd.url) ? { ct: "", buf: fs.readFileSync(cmd.url) } : await fetchTimed(cmd.url, 1500);
    let m = { score: 0, dim: "0x0", ext: "" }, filePath = "";
    if (r && r.buf && !/html|text/i.test(r.ct)) {
      const c = await sanitizeMedia(r.buf, /<svg/i.test(r.buf.subarray(0, 512).toString("utf8")));
      if (c) { m = await measureBuffer(c.buf); if (m.score > 0) filePath = saveWithBackup(path.join(dataDir, cmd.dir), cmd.slug, c.ext, c.buf); }
    }
    app.ports.recvEvent.send({ type: "media", jid: cmd.jid, path: filePath, dim: m.dim, score: m.score });
  }
});

process.on("exit", code => { if (code === 0) try { execFileSync("node", ["scripts/bake_overrides.mjs", iso2], { stdio: "inherit" }); } catch {} });
