import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";

const argv = process.argv.slice(2);
const cIdx = argv.indexOf("--country");
const iso2 = (cIdx >= 0 && argv[cIdx + 1] ? argv[cIdx + 1] : "sk").toLowerCase();
const lIdx = argv.indexOf("--limit");
const limit = lIdx >= 0 ? Number(argv[lIdx + 1] || 0) : 0;
const dataDir = `data/${iso2}`;
const placesFile = `${dataDir}/places.json`;
const UA = "CoatsAtlasBot/1.0 (https://wikidata.org; coats-atlas@proton.me)";
const args = new Set(argv);
const START = Date.now();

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
fs.mkdirSync(`${dataDir}/media/coats`, { recursive: true });
fs.mkdirSync(`${dataDir}/media/flags`, { recursive: true });

let nextSlot = 0;
async function fetchTimed(url, ms = 12000, attempt = 0) {
  const cleanUrl = url.replace(/\?utm_source=.*$/, "");
  if (!/wik(ipedia|imedia|idata)\.org/i.test(cleanUrl)) return null;
  if (/wik(ipedia|imedia)\.org/.test(cleanUrl)) {
    const wait = Math.max(0, nextSlot - Date.now());
    nextSlot = Math.max(Date.now(), nextSlot) + 135;
    if (wait > 0) await new Promise(res => setTimeout(res, wait));
  }
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(cleanUrl, { headers: { "User-Agent": UA, Accept: "application/json,image/*,*/*;q=0.8" }, signal: ctrl.signal });
    if ((res.status === 429 || res.status === 503) && attempt < 2) {
      const retrySec = Number(res.headers.get("retry-after") || 2);
      nextSlot = Math.max(nextSlot, Date.now() + retrySec * 1000);
      await new Promise(res => setTimeout(res, retrySec * 1000));
      return fetchTimed(url, ms, attempt + 1);
    }
    return res.ok ? { ct: res.headers.get("content-type") || "", buf: Buffer.from(await res.arrayBuffer()) } : null;
  } catch { return null; } finally { clearTimeout(t); }
}

function processImage(buf) {
  if (!buf || buf.length < 32) return null;
  const head = buf.subarray(0, 512).toString("utf8").trimStart().toLowerCase();
  if (head.startsWith("<!doctype") || head.startsWith("<html")) return null;
  if (head.includes("<svg")) {
    let fullSvg = /iso-8859-1/i.test(head) ? buf.toString("latin1").replace(/iso-8859-1/i, "UTF-8") : buf.toString("utf8");
    fullSvg = fullSvg.replace(/<svg\b([^>]*)>/i, (_, a) => `<svg${a}${/xmlns=/i.test(a) ? "" : ` xmlns="http://www.w3.org/2000/svg"`}${!/viewBox=/i.test(a) && /\bwidth=["\x27]([0-9.]+)/i.test(a) && /\bheight=["\x27]([0-9.]+)/i.test(a) ? ` viewBox="0 0 ${a.match(/\bwidth=["\x27]([0-9.]+)/i)[1]} ${a.match(/\bheight=["\x27]([0-9.]+)/i)[1]}"` : ""}>`);
    buf = Buffer.from(fullSvg, "utf8");
    const svgTxt = fullSvg.slice(0, 4096);
    const vb = svgTxt.match(/viewBox=["']\s*[0-9.-]+\s+[0-9.-]+\s+([0-9.]+)\s+([0-9.]+)/i);
    const wm = svgTxt.match(/\bwidth=["']([0-9.]+)/i), hm = svgTxt.match(/\bheight=["']([0-9.]+)/i);
    const w = vb ? Number(vb[1]) : (wm ? Number(wm[1]) : 1), h = vb ? Number(vb[2]) : (hm ? Number(hm[1]) : 1);
    const aspect = h > 0 ? w / h : 1;
    const maxAsp = iso2 === "in" ? 1.85 : 1.35, minAsp = iso2 === "in" ? 0.55 : 0.68; const wideIso = ["in", "jp", "kr", "cn", "th"].includes(iso2);
    if (aspect > (wideIso ? 1.85 : 1.38) || aspect < (wideIso ? 0.55 : 0.62)) return null;
    return { buf, ext: "svg", dim: "SVG", score: 100000000 };
  }
  const tmpIn = path.join(os.tmpdir(), `erby_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2)}.img`);
  const tmpOut = `${tmpIn}.jpg`;
  try {
    fs.writeFileSync(tmpIn, buf);
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "95", "-Z", "600", tmpIn, "--out", tmpOut], { stdio: "ignore" });
    if (!fs.existsSync(tmpOut)) return null;
    const out = fs.readFileSync(tmpOut);
    const info = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", tmpOut], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    const w = Number((info.match(/pixelWidth:\s*(\d+)/) || [])[1] || 0);
    const h = Number((info.match(/pixelHeight:\s*(\d+)/) || [])[1] || 0);
    if (!w || !h) return null;
    const aspect = w / h;
    const wideIso = ["in", "jp", "kr", "cn", "th"].includes(iso2);
    if (aspect > (wideIso ? 1.85 : 1.38) || aspect < (wideIso ? 0.55 : 0.62) || Math.max(w, h) < 200) return null;
    return { buf: out, ext: "jpg", dim: `${w}x${h}`, score: w * h };
  } catch { return null; }
  finally { try { fs.unlinkSync(tmpIn); } catch {} try { fs.unlinkSync(tmpOut); } catch {} }
}

function saveImageFile(dir, slug, altIdx, img) {
  if (dir.endsWith("/flags") && altIdx > 0) return "";
  const filename = altIdx === 0 ? `${slug}.${img.ext}` : `${slug}.alt${altIdx}.${img.ext}`;
  const dest = path.join(dir, filename);
  fs.writeFileSync(dest, img.buf);
  return dest;
}



function computeVisualKey(filePath, ext) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return "";
    if (ext === "svg") {
      const norm = fs.readFileSync(filePath, "utf8").replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ").trim();
      return "svg:" + crypto.createHash("sha256").update(norm).digest("hex").slice(0, 16);
    }
    const tmpBmp = path.join(os.tmpdir(), `erby_dh_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2)}.bmp`);
    try {
      execFileSync("sips", ["-s", "format", "bmp", "-z", "8", "9", filePath, "--out", tmpBmp], { stdio: "ignore" });
      if (fs.existsSync(tmpBmp)) {
        const b = fs.readFileSync(tmpBmp);
        const off = b.readUInt32LE(10);
        const rowBytes = Math.ceil((9 * 3) / 4) * 4;
        let bits = "";
        for (let y = 0; y < 8; y++) {
          const rowOff = off + y * rowBytes;
          for (let x = 0; x < 8; x++) {
            const i1 = rowOff + x * 3, i2 = rowOff + (x + 1) * 3;
            const g1 = b[i1] + b[i1 + 1] + b[i1 + 2];
            const g2 = b[i2] + b[i2 + 1] + b[i2 + 2];
            bits += g1 > g2 ? "1" : "0";
          }
        }
        return "dhash:" + BigInt("0b" + bits).toString(16).padStart(16, "0");
      }
    } finally { try { fs.unlinkSync(tmpBmp); } catch {} }
    return "";
  } catch { return ""; }
}

function computeContentHash(filePath, ext, dim) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return "";
    if (ext === "svg") {
      const norm = fs.readFileSync(filePath, "utf8").replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ").trim();
      return "svg:SVG:" + crypto.createHash("sha256").update(norm).digest("hex").slice(0, 16);
    }
    const tmpBmp = path.join(os.tmpdir(), `erby_px_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2)}.bmp`);
    try {
      execFileSync("sips", ["-s", "format", "bmp", "-Z", "128", filePath, "--out", tmpBmp], { stdio: "ignore" });
      if (fs.existsSync(tmpBmp)) {
        const px = fs.readFileSync(tmpBmp).subarray(54);
        return `${ext}:${dim}:` + crypto.createHash("sha256").update(px).digest("hex").slice(0, 16);
      }
    } finally { try { fs.unlinkSync(tmpBmp); } catch {} }
    return `${ext}:${dim}:` + crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex").slice(0, 16);
  } catch { return ""; }
}

const hashCacheFile = `${dataDir}/.hash_cache.json`;
let hashCache = {};
try { if (fs.existsSync(hashCacheFile)) hashCache = JSON.parse(fs.readFileSync(hashCacheFile, "utf8")); } catch {}
let hashCacheDirty = false;
function cachedMeta(filePath, computeFn) {
  try {
    const st = fs.statSync(filePath);
    const key = `${path.basename(filePath)}:${st.size}:${Math.floor(st.mtimeMs)}`;
    if (hashCache[key]) return hashCache[key];
    const val = computeFn();
    hashCache[key] = val;
    hashCacheDirty = true;
    return val;
  } catch { return computeFn(); }
}
function scanDir(dir, kind) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => !f.startsWith(".") && !/\.v\d+\./.test(f)).sort().map(f => {
    const p = path.join(dir, f), isAlt = /\.alt\d+\./.test(f), slug = f.replace(/\.alt\d+\.[^.]+$/, "").replace(/\.[^.]+$/, "");
    if (f.endsWith(".svg")) return cachedMeta(p, () => ({ kind, slug, file: f, path: p, dim: "SVG", score: 100000000, isAlt, contentHash: computeContentHash(p, "svg", "SVG"), visualKey: computeVisualKey(p, "svg") }));
    try {
      const info = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", p], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
      const w = Number((info.match(/pixelWidth:\s*(\d+)/) || [])[1] || 0), h = Number((info.match(/pixelHeight:\s*(\d+)/) || [])[1] || 0);
      return cachedMeta(p, () => { const dim = `${w}x${h}`; return { kind, slug, file: f, path: p, dim, score: w * h, isAlt, contentHash: computeContentHash(p, "jpg", dim), visualKey: computeVisualKey(p, "jpg") }; });
    } catch { return { kind, slug, file: f, path: p, dim: "0x0", score: 0, isAlt }; }
  }).filter(x => x.score > 0);
}

function loadTrainingData() {
  return fs.readdirSync("data").filter(d => fs.existsSync(`data/${d}/places.json`)).map(iso => {
    const ovFile = `data/${iso}/quality_overrides.tsv`;
    const overrides = fs.existsSync(ovFile) ? fs.readFileSync(ovFile, "utf8").split(/\r?\n/).filter(l => l.includes("\t")).map(l => { const [name, quality] = l.split("\t"); return { name: name || "", quality: quality || "" }; }) : [];
    const places = JSON.parse(fs.readFileSync(`data/${iso}/places.json`, "utf8")).map(p => ({
      name: p.name || "", quality: p.coatQuality || "missing", file: p.file || "", shape: p.shape || "", source: (p.rule || "").split("|")[0].replace("src:", ""),
      alternatives: Array.isArray(p.alternatives) ? p.alternatives.map(a => a.commons || a.file || "") : []
    }));
    return { iso2: iso, overrides, places };
  });
}

const rawTsvPath = `${dataDir}/wikidata_raw.tsv`;
if (args.has("--refresh") || !fs.existsSync(rawTsvPath)) {
  const maxP = cfg.maxPlaces || 2500, langs = Array.from(new Set(["en", ...(cfg.wikiLangs || [cfg.wikiLang || "en"])])).join(",");
  const typeVals = Array.from(new Set(["Q515", "Q3957", "Q15284", ...(cfg.typeQids || [])])).filter(t => t !== "Q486972").map(t => "wd:" + t).join(" "); const townVals = Array.from(new Set(["Q515", "Q3957", ...(cfg.townQids || [])])).map(t => "wd:" + t).join(", "); const q = `SELECT DISTINCT ?name ?coord ?distName ?town ?coa ?flag ?site WHERE { VALUES ?type { ${typeVals} } ?item wdt:P17 wd:${cfg.countryQid} ; wdt:P31 ?type ; wdt:P625 ?coord . OPTIONAL { ?item wdt:P31 ?t2 . FILTER(?t2 IN (${townVals})) } BIND(IF(BOUND(?t2), "1", "") AS ?town) OPTIONAL { ?item wdt:P131 ?adm . ?adm rdfs:label ?distLabel . FILTER(LANG(?distLabel) = "en") } BIND(COALESCE(?distLabel, "${cfg.name}") AS ?distName) OPTIONAL { ?item wdt:P94 ?coa_coa. } OPTIONAL { ?item wdt:P158 ?coa_seal. } OPTIONAL { ?item wdt:P154 ?coa_logo. } BIND(COALESCE(?coa_coa, ?coa_seal, ?coa_logo) AS ?coa) OPTIONAL { ?item wdt:P41 ?flag . } OPTIONAL { ?item wdt:P856 ?site . } SERVICE wikibase:label { bd:serviceParam wikibase:language "${langs}". ?item rdfs:label ?name. } } LIMIT ${maxP}`;
  const res = await fetch("https://query.wikidata.org/sparql", { method: "POST", headers: { "User-Agent": UA, "Accept": "text/tab-separated-values", "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ query: q }) });
  const out = res.ok ? await res.text() : "";
  if (out.startsWith("?name")) fs.writeFileSync(rawTsvPath, out);
}

const overrides = {};
if (fs.existsSync("data/hash_overrides.tsv")) {
  for (const line of fs.readFileSync("data/hash_overrides.tsv", "utf8").split("\n")) {
    const [k, v] = line.split("\t");
    if (k && v) overrides[k.trim()] = v.trim();
  }
}
if (fs.existsSync(`${dataDir}/quality_overrides.tsv`)) {
  for (const line of fs.readFileSync(`${dataDir}/quality_overrides.tsv`, "utf8").split("\n")) {
    const [k, v] = line.split("\t");
    if (k && v) overrides[k.trim()] = v.trim();
  }
}

const prevGoodMap = new Map();
if (fs.existsSync(placesFile)) {
  try {
    for (const p of JSON.parse(fs.readFileSync(placesFile, "utf8"))) {
      if (p.coatQuality === "good" && p.localPath && fs.existsSync(p.localPath)) prevGoodMap.set(p.name, p);
    }
  } catch {}
}
let rawTsvText = fs.readFileSync(rawTsvPath, "utf8").replace(/(?:%[0-9A-Fa-f]{2})+/g, m => { try { return decodeURIComponent(m); } catch { return m; } });
if (prevGoodMap.size > 0) {
  const existingNames = new Set(rawTsvText.split("\n").slice(1).map(l => (l.split("\t")[0] || "").replace(/^"|"@[a-z-]+$/g, "")));
  const extraRows = [];
  for (const [name, p] of prevGoodMap) {
    if (!existingNames.has(name) && p.lat != null && p.lon != null) {
      const coaUrl = p.file ? `https://wikimedia.org{encodeURIComponent(p.file)}` : "";
      const flagUrl = p.flagFile ? `https://wikimedia.org{encodeURIComponent(p.flagFile)}` : "";
      extraRows.push(`"${name}"@en\t"Point(${p.lon} ${p.lat})"\t"${p.region || cfg.name}"\t"${p.tier === "town" ? "1" : ""}"\t${coaUrl}\t${flagUrl}\t`);
    }
  }
  if (extraRows.length > 0) rawTsvText = rawTsvText.trimEnd() + "\n" + extraRows.join("\n") + "\n";
}

const app = Elm.Main.init({
  flags: {
    iso2, iso3: cfg.iso3 || "", refresh: args.has("--refresh"), offline: args.has("--offline"), slow: args.has("--slow"), limit,
    wikiLang: cfg.wikiLang || "en", wikiLangs: Array.from(new Set([...(cfg.wikiLangs || [cfg.wikiLang || "en"]), "en"])),
    targetGood: cfg.targetGood || 10000, coatPrefixes: cfg.coatPrefixes || [],
    rawTsv: fs.readFileSync(rawTsvPath, "utf8").replace(/(?:%[0-9A-Fa-f]{2})+/g, m => { try { return decodeURIComponent(m); } catch { return m; } }),
    overridesTsv: fs.existsSync(`${dataDir}/quality_overrides.tsv`) ? fs.readFileSync(`${dataDir}/quality_overrides.tsv`, "utf8") : "",
    existingCache: (() => {
      const coas = scanDir(`${dataDir}/media/coats`, "coa");
      const flags = scanDir(`${dataDir}/media/flags`, "flag");
      const flagBySlug = new Map(flags.map(fl => [fl.slug, fl]));
      const dupKeys = new Set();
      const filteredCoas = coas.filter(c => {
        if (overrides[`@dup:${iso2}:${c.file}`]) return false;
        const fl = flagBySlug.get(c.slug);
        if (fl && ((c.contentHash && c.contentHash === fl.contentHash) || (c.visualKey && c.visualKey === fl.visualKey))) {
          dupKeys.add(`@dup:${iso2}:${c.file}`);
          return false;
        }
        return true;
      });
      if (dupKeys.size > 0) {
        const ovPath = `${dataDir}/quality_overrides.tsv`;
        const lines = fs.existsSync(ovPath) ? fs.readFileSync(ovPath, "utf8").split("\n").filter(Boolean) : [];
        const existing = new Set(lines.map(l => l.split("\t")[0]));
        let added = 0;
        for (const k of dupKeys) { if (!existing.has(k)) { lines.push(`${k}\t1`); added++; } }
        if (added > 0) fs.writeFileSync(ovPath, lines.join("\n") + "\n");
      }
      return [...filteredCoas, ...flags];
    })(),
    trainingData: loadTrainingData()
  }
});

const htmlMemo = new Map();
app.ports.sendCommand.subscribe(async cmd => {
  if (cmd.type === "finish") {
    if (Array.isArray(cmd.newDups) && cmd.newDups.length > 0) {
      const ovLines = new Map();
      if (fs.existsSync(ovPath)) for (const l of fs.readFileSync(ovPath, "utf8").split("\n")) { const [k, v] = l.split("\t"); if (k && v) ovLines.set(k.trim(), v.trim()); }
      for (const [k, v] of cmd.newDups) ovLines.set(k, v);
      fs.writeFileSync(ovPath, Array.from(ovLines.entries()).map(([k, v]) => `${k}\t${v}`).join("\n") + "\n");
    }
    let finalPlaces = JSON.parse(cmd.placesJson);
    if (prevGoodMap.size > 0) {
      const byName = new Map(finalPlaces.map(p => [p.name, p]));
      for (const [name, oldP] of prevGoodMap) {
        const cur = byName.get(name);
        if (!cur || cur.coatQuality !== "good" || !cur.localPath) byName.set(name, oldP);
      }
      finalPlaces = Array.from(byName.values());
    }
    if (hashCacheDirty) { try { fs.writeFileSync(hashCacheFile, JSON.stringify(hashCache)); } catch {} }
    fs.writeFileSync(`${dataDir}/media_audit.tsv`, cmd.auditTsv);
    fs.writeFileSync(placesFile, JSON.stringify(finalPlaces, null, 2));
    fs.writeFileSync("data/learned_weights.json", cmd.weightsJson);
    console.log(`\n${cmd.summary} (verified good: ${finalPlaces.filter(p => p.coatQuality === "good").length})`);
    process.exit(0);
  }
  const pct = cmd.total > 0 ? Math.floor((cmd.done * 100) / cmd.total) : 0, sec = Math.floor((Date.now() - START) / 1000);
  const eta = cmd.done > 0 && cmd.total > cmd.done ? Math.round((sec / cmd.done) * (cmd.total - cmd.done)) : 0;
  const fmtT = t => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  process.stdout.write(`\r\x1b[2K  [${iso2.toUpperCase()}] ${String(pct).padStart(3)}% (${cmd.done}/${cmd.total}) | elapsed ${fmtT(sec)} | ETA ${cmd.done > 0 ? fmtT(eta) : "--:--"}`);
  if (cmd.type === "text" || cmd.type === "html") {
    if (cmd.type === "html" && htmlMemo.has(cmd.url)) return app.ports.recvEvent.send({ type: "html", jid: cmd.jid, body: htmlMemo.get(cmd.url) });
    const res = await fetchTimed(cmd.url, cmd.type === "html" ? 4000 : 8000), body = res ? res.buf.toString("utf8") : "";
    if (cmd.type === "html") htmlMemo.set(cmd.url, body);
    app.ports.recvEvent.send({ type: cmd.type, jid: cmd.jid, body });
  } else if (cmd.type === "media") {
    const r = fs.existsSync(cmd.url) ? { ct: "", buf: fs.readFileSync(cmd.url) } : await fetchTimed(cmd.url, 15000);
    const img = r && !/html|text/i.test(r.ct) ? processImage(r.buf) : null;
    const saved = img && img.score > 0 ? saveImageFile(path.join(dataDir, cmd.dir), cmd.slug, cmd.altIdx || 0, img) : "";
    const cHash = saved ? computeContentHash(saved, img.ext, img.dim) : ""; const vKey = saved ? computeVisualKey(saved, img.ext) : ""; app.ports.recvEvent.send({ type: "media", jid: cmd.jid, path: saved, dim: img ? img.dim : "0x0", score: img ? img.score : 0, contentHash: cHash, visualKey: vKey });
  }
});
