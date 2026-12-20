import fs from "node:fs";
if (process.argv.includes("--check")) {
  const norm = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = norm(process.argv[process.argv.indexOf("--check") + 1] || "");
  for (const l of fs.readFileSync("src/AllPlaces.elm", "utf8").split("\n")) {
    if (!l.includes(', p "')) continue;
    const parts = l.split('"');
    const name = parts[1] || "";
    if (!norm(name).includes(q)) continue;
    const tail = l.slice(l.lastIndexOf(")") - 40);
    const vals = [...l.matchAll(/\((Just "[^"]+"|Nothing)\)/g)].map(m => m[1]);
    const coatMatch = l.match(/\(Just "(media\/coats\/[^"]+)"\)/);
    const loc = coatMatch ? coatMatch[1] : "-";
    const qual = vals.length >= 1 && vals[vals.length - 1].startsWith("Just") ? vals[vals.length - 1].slice(6, -1) : "missing";
    console.log(`${name} | quality: ${qual} | file: ${loc}`);
  }
  process.exit(0);
}
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";

const req = createRequire(import.meta.url);
const { Elm } = req("./elm.js");
let sharp = null;
try { sharp = req("sharp"); } catch { try { sharp = req("../../node_modules/sharp"); } catch {} }
const UA = "SlovakiaErby/1.0 (https://github.com; contact@elm-lang.org)";
const args = new Set(process.argv.slice(2));
const START = Date.now();
fs.mkdirSync("media/coats", { recursive: true });
fs.mkdirSync("media/flags", { recursive: true });

function drawProgress(done, total) {
  const pct = total > 0 ? Math.floor((done * 100) / total) : 0, filled = Math.floor((pct * 32) / 100);
  const sec = Math.floor((Date.now() - START) / 1000);
  process.stdout.write(`\r  [${"#".repeat(filled)}${"-".repeat(32 - filled)}] ${String(pct).padStart(3)}% (${done}/${total}) ${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`);
}

async function scoreHeraldry(buf, origW, origH) {
  const aspect = origW / Math.max(1, origH);
  if (aspect > 1.30 || aspect < 0.65) return { conf: 0.1, emblemW: origW, emblemH: origH };
  if (!sharp) return { conf: 0.8, emblemW: origW, emblemH: origH };
  try {
    const N = 64;
    const { data } = await sharp(buf, { density: 144 })
      .resize(N, N, { fit: "fill" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const idx = (x, y) => (y * N + x) * 4;
    const corners = [idx(0, 0), idx(N - 1, 0), idx(0, N - 1), idx(N - 1, N - 1)];
    const transparentCorners = corners.filter((i) => data[i + 3] < 32).length;

    let bgScore = 0;
    const bgR = data[corners[0]], bgG = data[corners[0] + 1], bgB = data[corners[0] + 2];
    if (transparentCorners >= 3) {
      bgScore = 1.0;
    } else {
      let matchingCorners = 0;
      for (const c of corners) {
        const dist = Math.abs(data[c] - bgR) + Math.abs(data[c + 1] - bgG) + Math.abs(data[c + 2] - bgB);
        if (dist < 45) matchingCorners++;
      }
      bgScore = matchingCorners >= 3 ? 0.8 : 0.0;
    }

    const bins = new Map();
    let fgCount = 0;
    let minX = N, maxX = 0, minY = N, maxY = 0;
    const isBg = (i) => {
      if (data[i + 3] < 32) return true;
      if (transparentCorners < 3 && bgScore > 0) {
        return (Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB)) < 45;
      }
      return false;
    };

    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = idx(x, y);
        if (isBg(i)) continue;
        fgCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
        bins.set(key, (bins.get(key) || 0) + 1);
      }
    }

    if (fgCount < N * N * 0.05) return { conf: 0.1, emblemW: origW, emblemH: origH };
    const boxW = maxX - minX + 1;
    const boxH = maxY - minY + 1;
    const emblemW = Math.max(1, Math.round((boxW / N) * origW));
    const emblemH = Math.max(1, Math.round((boxH / N) * origH));
    const boxAspect = emblemW / Math.max(1, emblemH);
    if (boxAspect > 1.30 || boxAspect < 0.65) return { conf: 0.1, emblemW, emblemH };

    const sortedBins = [...bins.values()].sort((a, b) => b - a);
    const top6Ratio = sortedBins.slice(0, 6).reduce((s, v) => s + v, 0) / fgCount;
    const paletteScore = Math.min(1, Math.max(0, (top6Ratio - 0.25) / 0.55));

    let symDiff = 0, symSamples = 0;
    if (boxW >= 8) {
      for (let y = minY; y <= maxY; y++) {
        for (let dx = 0; dx < Math.floor(boxW / 2); dx++) {
          const l = idx(minX + dx, y), r = idx(maxX - dx, y);
          const aDiff = Math.abs(data[l + 3] - data[r + 3]);
          const cDiff = (Math.abs(data[l] - data[r]) + Math.abs(data[l + 1] - data[r + 1]) + Math.abs(data[l + 2] - data[r + 2])) / 3;
          symDiff += Math.max(aDiff, cDiff);
          symSamples++;
        }
      }
    }
    const mad = symSamples > 0 ? symDiff / symSamples : 255;
    const symScore = Math.min(1, Math.max(0, 1 - (mad - 25) / 95));

    const conf = 0.4 * bgScore + 0.35 * paletteScore + 0.25 * symScore;
    return { conf, emblemW, emblemH };
  } catch {
    return { conf: 0.8, emblemW: origW, emblemH: origH };
  }
}

function parseHeader(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf.length >= 24) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), ext: "png" };
  }
  if (buf.subarray(0, 3).toString("ascii") === "GIF" && buf.length >= 10) {
    return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8), ext: "gif" };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    for (let i = 2; i < buf.length - 9; i += 2 + buf.readUInt16BE(i + 2)) {
      if (buf[i] !== 0xff) break;
      if ([0xc0, 0xc1, 0xc2].includes(buf[i + 1])) {
        return { w: buf.readUInt16BE(i + 5), h: buf.readUInt16BE(i + 7), ext: "jpg" };
      }
    }
  }
  return null;
}

function parseSvgDim(txt) {
  const vb = txt.match(/viewbox\s*=\s*["']\s*[-+\d.eE]+[\s,]+[-+\d.eE]+[\s,]+([\d.eE]+)[\s,]+([\d.eE]+)/i);
  if (vb) {
    const w = parseFloat(vb[1]), h = parseFloat(vb[2]);
    if (w > 0 && h > 0) return { w: Math.round(w), h: Math.round(h) };
  }
  const wm = txt.match(/<svg[^>]*?width\s*=\s*["']([\d.]+)/i);
  const hm = txt.match(/<svg[^>]*?height\s*=\s*["']([\d.]+)/i);
  if (wm && hm) {
    const w = parseFloat(wm[1]), h = parseFloat(hm[1]);
    if (w > 0 && h > 0) return { w: Math.round(w), h: Math.round(h) };
  }
  return null;
}

async function sanitizeMedia(buf, isSvg) {
  if (!buf || buf.length < 16 || !sharp) return buf;
  try {
    let src = buf;
    if (isSvg) {
      const t = buf.toString("utf8");
      if (!/<image/i.test(t)) return buf;
      const m = t.match(/base64,([^"']+)/i);
      if (!m) return null;
      src = Buffer.from(m[1].replace(/\s+/g, ""), "base64");
    }
    const img = sharp(src);
    const m = await img.metadata();
    if (!m.width || !m.height) return null;
    if (isSvg || m.width > 1200 || m.height > 1200 || buf.length > 1500000) {
      const out = await img
        .resize(1000, 1000, { fit: "inside", withoutEnlargement: true })
        .png().toBuffer();
      return { buf: out, ext: "png" };
    }
    await img.resize(16, 16).raw().toBuffer();
    return { buf, ext: m.format === "jpeg" ? "jpg" : m.format };
  } catch { return null; }
}

async function measureBuffer(buf) {
  if (!buf || buf.length < 16) return { score: 0, dim: "0x0", ext: "" };
  const head = buf.subarray(0, 1024).toString("utf8").trimStart().toLowerCase();
  if (head.startsWith("<!doctype") || head.startsWith("<html")) return { score: 0, dim: "0x0", ext: "" };
  if (head.startsWith("<svg") || head.startsWith("<?xml") || head.includes("<svg")) {
    const txt = buf.toString("utf8").toLowerCase();
    if (!txt.includes("<svg") || (buf.length < 400 && txt.includes("#4d4d4d"))) return { score: 0, dim: "0x0", ext: "" };
    let svgDim = parseSvgDim(txt);
    if (!svgDim && sharp) {
      try {
        const trimmed = await sharp(buf, { density: 144 }).trim().toBuffer({ resolveWithObject: true });
        if (trimmed.info.width && trimmed.info.height) svgDim = { w: trimmed.info.width, h: trimmed.info.height };
      } catch {}
    }
    const w = svgDim ? svgDim.w : 500, h = svgDim ? svgDim.h : 500;
    const { conf, emblemW, emblemH } = await scoreHeraldry(buf, w, h);
    if (conf < 0.45) return { score: 1, dim: "100x10", ext: "svg" };
    if (txt.includes("<image")) {
      const maxD = Math.max(emblemW, emblemH);
      const area = emblemW * emblemH;
      return { score: maxD < 300 ? Math.min(area, 89999) : area, dim: `${emblemW}x${emblemH}`, ext: "svg" };
    }
    return { score: 100000000, dim: "SVG", ext: "svg" };
  }
  const hdr = parseHeader(buf);
  if (!hdr || !hdr.w || !hdr.h) return { score: 0, dim: "0x0", ext: "" };
  const { conf, emblemW, emblemH } = await scoreHeraldry(buf, hdr.w, hdr.h);
  const canvasArea = hdr.w * hdr.h;
  const emblemArea = emblemW * emblemH;
  const emblemMax = Math.max(emblemW, emblemH);
  if (conf < 0.45) return { score: 1, dim: "100x10", ext: hdr.ext };
  if (emblemMax < 300 || emblemArea < canvasArea * 0.18) {
    return { score: Math.min(emblemArea, 89999), dim: `${emblemW}x${emblemH}`, ext: hdr.ext };
  }
  return { score: canvasArea, dim: `${hdr.w}x${hdr.h}`, ext: hdr.ext };
}

const scanCache = async (d, k) => (await Promise.all(
  fs.readdirSync(d).map(async f => {
    let p = path.join(d, f), b = fs.readFileSync(p);
    const sl = path.parse(f).name;
    const c = await sanitizeMedia(b, f.endsWith(".svg"));
    if (!c) { fs.unlinkSync(p); return { score: 0 }; }
    if (c.buf && c.buf !== b) {
      fs.unlinkSync(p);
      p = path.join(d, `${sl}.${c.ext}`);
      fs.writeFileSync(p, c.buf);
      b = c.buf;
    }
    const m = await measureBuffer(b);
    if (m.score <= 0) { fs.unlinkSync(p); return { score: 0 }; }
    return { kind: k, slug: sl, path: p, dim: m.dim, score: Math.round(m.score) };
  })
)).filter(x => x.score > 0);

let nextWikiSlot = 0, heraldRegBlocked = false;
const htmlMemo = new Map();
async function fetchTimed(url, ms = 1500) {
  const isHerald = url.includes("ives.minv.sk");
  if (isHerald && heraldRegBlocked) return null;
  if (/wik(ipedia|imedia)\.org/.test(url) && !url.includes("upload.wikimedia.org")) {
    const now = Date.now(), wait = Math.max(0, nextWikiSlot - now);
    nextWikiSlot = Math.max(now, nextWikiSlot) + 120;
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  }
  const ctrl = new AbortController();
  const hardTimeout = new Promise((r) => setTimeout(() => { ctrl.abort(); r(null); }, ms));
  const req = (async () => {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, ...(isHerald ? { Referer: "https://minv.sk" } : {}), Accept: "application/json,text/tab-separated-values,*/*" }, signal: ctrl.signal });
      if (isHerald && res.status === 403) { heraldRegBlocked = true; console.log("\n[WARN] ives.minv.sk returned 403 — skipping HeraldReg for this run."); return null; }
      if (!res.ok) return null;
      return { ct: res.headers.get("content-type") || "", buf: Buffer.from(await res.arrayBuffer()) };
    } catch { return null; }
  })();
  return Promise.race([req, hardTimeout]);
}

if (args.has("--refresh") || !fs.existsSync("wikidata_raw.tsv")) {
  const q = 'SELECT DISTINCT ?name ?coord ?distName ?town ?coa ?flag ?site WHERE { VALUES ?type { wd:Q6784672 wd:Q515 wd:Q3957 } ?item wdt:P17 wd:Q214 ; wdt:P31 ?type ; wdt:P625 ?coord ; rdfs:label ?name . FILTER(LANG(?name) = "sk") OPTIONAL { ?item wdt:P31 ?t . FILTER(?t IN (wd:Q515, wd:Q3957)) BIND("1" AS ?town) } OPTIONAL { ?item wdt:P131 ?d . ?d wdt:P31 wd:Q6465 ; rdfs:label ?distName . FILTER(LANG(?distName) = "sk") } OPTIONAL { ?item wdt:P94 ?coa . } OPTIONAL { ?item wdt:P41 ?flag . } OPTIONAL { ?item wdt:P856 ?site . } }';
  const res = await fetchTimed(`https://wikidata.org{encodeURIComponent(q)}`, 25000);
  if (res) fs.writeFileSync("wikidata_raw.tsv", res.buf);
}

const app = Elm.Main.init({ flags: {
  refresh: args.has("--refresh"), offline: args.has("--offline"), slow: args.has("--slow"),
  rawTsv: fs.readFileSync("wikidata_raw.tsv", "utf8"),
  overridesTsv: fs.existsSync("overrides.tsv") ? fs.readFileSync("overrides.tsv", "utf8") : "",
  existingCache: [...await scanCache("media/coats", "coa"), ...await scanCache("media/flags", "flag")]
}});

app.ports.sendCommand.subscribe(async (cmd) => {
  if (cmd.type === "finish") {
    fs.writeFileSync("media_audit.tsv", cmd.auditTsv);
    fs.writeFileSync("src/AllPlaces.elm", cmd.allPlacesElm);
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
    const r = fs.existsSync(cmd.url)
      ? { ct: "", buf: fs.readFileSync(cmd.url) }
      : await fetchTimed(cmd.url, 1500);
    let m = { score: 0, dim: "0x0", ext: "" };
    if (r && r.buf && !/html|text/i.test(r.ct)) {
      const h = r.buf.subarray(0, 512).toString("utf8");
      const c = await sanitizeMedia(r.buf, /<svg/i.test(h));
      if (c) {
        if (c.buf) r.buf = c.buf;
        m = await measureBuffer(r.buf);
      }
    }
    const res = r;
    let filePath = "";
    if (m.score > 0) {
      for (const f of fs.readdirSync(cmd.dir)) if (f.startsWith(`${cmd.slug}.`)) fs.unlinkSync(path.join(cmd.dir, f));
      filePath = path.join(cmd.dir, `${cmd.slug}.${m.ext}`);
      fs.writeFileSync(filePath, res.buf);
    }
    app.ports.recvEvent.send({ type: "media", jid: cmd.jid, path: filePath, dim: m.dim, score: m.score });
  }
});

process.on("exit", (code) => { if (code === 0) try { execFileSync("python3", ["scripts/bake_overrides.py"], { stdio: "inherit" }); } catch {} });
