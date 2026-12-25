import { execFileSync } from "node:child_process";
import os from "node:os";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const req = createRequire(import.meta.url);
let sharp = null;
for (const p of ["sharp", path.resolve("node_modules/sharp"), path.resolve("scripts/discover/node_modules/sharp")]) {
  try { sharp = req(p); if (sharp) break; } catch {}
}
if (!sharp) console.warn("[WARN] sharp module not loaded; raster sanitization disabled");
const MAX_PX = 800;

function sanitizeWithSips(srcBuf) {
  const tmpIn = path.join(os.tmpdir(), `erby_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2)}.img`);
  const tmpOut = tmpIn + ".jpg";
  try {
    fs.writeFileSync(tmpIn, srcBuf);
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "85", "-Z", String(MAX_PX), tmpIn, "--out", tmpOut], { stdio: "ignore" });
    if (!fs.existsSync(tmpOut)) return null;
    const out = fs.readFileSync(tmpOut);
    return out.length > 32 ? { buf: out, ext: "jpg" } : null;
  } catch { return null; }
  finally { try { fs.unlinkSync(tmpIn); } catch {} try { fs.unlinkSync(tmpOut); } catch {} }
}

function measureWithSips(buf) {
  const tmpIn = path.join(os.tmpdir(), `erby_m_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2)}`);
  try {
    fs.writeFileSync(tmpIn, buf);
    const out = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", tmpIn], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    const w = Number((out.match(/pixelWidth:\s*(\d+)/) || [])[1] || 0);
    const h = Number((out.match(/pixelHeight:\s*(\d+)/) || [])[1] || 0);
    if (!w || !h) return { score: 0, dim: "0x0", ext: "" };
    const aspect = w / h;
    if (aspect > 1.35 || aspect < 0.68) return { score: 1, dim: "100x10", ext: "jpg" };
    return { score: w * h, dim: `${w}x${h}`, ext: "jpg" };
  } catch { return { score: 0, dim: "0x0", ext: "" }; }
  finally { try { fs.unlinkSync(tmpIn); } catch {} }
}


async function scoreHeraldry(buf, origW, origH) {
  const aspect = origW / Math.max(1, origH);
  if (aspect > 1.35 || aspect < 0.68 || !sharp) return { conf: sharp ? 0.1 : 0.8, emblemW: origW, emblemH: origH };
  try {
    const N = 64;
    const { data } = await sharp(buf, { density: 144 }).resize(N, N, { fit: "fill" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const idx = (x, y) => (y * N + x) * 4;
    const corners = [idx(0, 0), idx(N - 1, 0), idx(0, N - 1), idx(N - 1, N - 1)];
    const trans = corners.filter(i => data[i + 3] < 32).length;
    const [bgR, bgG, bgB] = [data[corners[0]], data[corners[0] + 1], data[corners[0] + 2]];
    const match = corners.filter(c => Math.abs(data[c] - bgR) + Math.abs(data[c + 1] - bgG) + Math.abs(data[c + 2] - bgB) < 45).length;
    const bgScore = trans >= 3 ? 1.0 : (match >= 3 ? 0.8 : 0.0);
    const bins = new Map();
    let fg = 0, minX = N, maxX = 0, minY = N, maxY = 0;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = idx(x, y);
        if (data[i + 3] < 32 || (trans < 3 && bgScore > 0 && Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB) < 45)) continue;
        fg++; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        const k = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
        bins.set(k, (bins.get(k) || 0) + 1);
      }
    }
    if (fg < N * N * 0.025) return { conf: 0.1, emblemW: origW, emblemH: origH };
    const emblemW = Math.max(1, Math.round(((maxX - minX + 1) / N) * origW)), emblemH = Math.max(1, Math.round(((maxY - minY + 1) / N) * origH));
    if (emblemW / emblemH > 1.35 || emblemW / emblemH < 0.68) return { conf: 0.1, emblemW, emblemH };
    const top6 = [...bins.values()].sort((a, b) => b - a).slice(0, 6).reduce((s, v) => s + v, 0) / fg;
    return { conf: 0.4 * bgScore + 0.35 * Math.min(1, Math.max(0, (top6 - 0.25) / 0.55)) + 0.25 * 0.7, emblemW, emblemH };
  } catch { return { conf: 0.8, emblemW: origW, emblemH: origH }; }
}

export async function sanitizeMedia(buf, isSvg) {
  if (!buf || buf.length < 16) return null;
  try {
    let src = buf;
    if (isSvg) {
      const t = buf.toString("utf8");
      if (!/<image/i.test(t)) return { buf, ext: "svg" };
      const m = t.match(/base64,([^"']+)/i);
      if (!m) return null;
      src = Buffer.from(m[1].replace(/\s+/g, ""), "base64");
    }
    if (!sharp) return sanitizeWithSips(src);
    const img = sharp(src), m = await img.metadata();
    if (!m.width || !m.height) return null;
    const out = await img.resize(MAX_PX, MAX_PX, { fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" }).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
    return { buf: out, ext: "jpg" };
  } catch { return null; }
}

export async function measureBuffer(buf) {
  if (!buf || buf.length < 16) return { score: 0, dim: "0x0", ext: "" };
  const head = buf.subarray(0, 1024).toString("utf8").trimStart().toLowerCase();
  if (head.startsWith("<!doctype") || head.startsWith("<html")) return { score: 0, dim: "0x0", ext: "" };
  if (head.includes("<svg")) {
    const txt = buf.toString("utf8").toLowerCase();
    if (buf.length < 400 && txt.includes("#4d4d4d")) return { score: 0, dim: "0x0", ext: "" };
    const { conf } = await scoreHeraldry(buf, 500, 500);
    return conf < 0.45 ? { score: 1, dim: "100x10", ext: "svg" } : { score: 100000000, dim: "SVG", ext: "svg" };
  }
  if (!sharp) return measureWithSips(buf);
  try {
    const m = await sharp(buf).metadata();
    if (!m.width || !m.height) return { score: 0, dim: "0x0", ext: "" };
    const { conf, emblemW, emblemH } = await scoreHeraldry(buf, m.width, m.height);
    if (conf < 0.45) return { score: 1, dim: "100x10", ext: "jpg" };
    const area = m.width * m.height, eArea = emblemW * emblemH;
    return (Math.max(emblemW, emblemH) < 300 || eArea < area * 0.18) ? { score: Math.min(eArea, 89999), dim: `${emblemW}x${emblemH}`, ext: "jpg" } : { score: area, dim: `${m.width}x${m.height}`, ext: "jpg" };
  } catch { return { score: 0, dim: "0x0", ext: "" }; }
}

export function saveWithBackup(targetDir, slug, ext, buf) {
  for (const f of fs.readdirSync(targetDir)) {
    if (!f.startsWith(`${slug}.`) || /\.v\d+\./.test(f)) continue;
    const oldPath = path.join(targetDir, f);
    const ext = path.extname(f).toLowerCase();
    if (ext === ".jpg" || ext === ".png" || ext === ".svg") {
      let v = 1;
      while (fs.existsSync(path.join(targetDir, `${slug}.v${v}${ext}`))) v++;
      fs.renameSync(oldPath, path.join(targetDir, `${slug}.v${v}${ext}`));
    } else { fs.unlinkSync(oldPath); }
  }
  const filePath = path.join(targetDir, `${slug}.${ext}`);
  fs.writeFileSync(filePath, buf);
  return filePath;
}

export const scanCache = async (d, k) => (await Promise.all(
  fs.readdirSync(d).filter(f => !/\.v\d+\./.test(f)).map(async f => {
    let p = path.join(d, f), b = fs.readFileSync(p), sl = path.parse(f).name;
    // Already-cached files do not need re-sanitization or deletion
    
    const m = await measureBuffer(b);
    if (m.score <= 0) return { score: 0 };
    return { kind: k, slug: sl, path: p, dim: m.dim, score: Math.round(m.score) };
  })
)).filter(x => x.score > 0);

export async function downloadAlternativeCoats(coatsDir, slug, candidates, fetchFn, localLang = "en") {
  const alts = [], seenHashes = new Set();
  const sliced = candidates.slice(0, 9);
  const directUrls = new Map();
  const wikiFiles = sliced.filter(c => !/^https?:\/\//i.test(c.commons)).map(c => c.commons);

  for (const host of ["commons.wikimedia.org", ...(localLang && localLang !== "en" ? [`${localLang}.wikipedia.org`] : []), "en.wikipedia.org"]) {
    const missing = wikiFiles.filter(f => !directUrls.has(f));
    if (!missing.length) break;
    const titles = missing.map(f => "File:" + f.replace(/_/g, " ")).join("|");
    const api = `https://${host}/w/api.php?action=query&titles=${encodeURIComponent(titles)}&prop=imageinfo&iiprop=url&format=json&origin=*`;
    const res = await fetchFn(api, 6000);
    if (!res || !res.buf) continue;
    try {
      const json = JSON.parse(res.buf.toString("utf8"));
      const normMap = new Map();
      for (const n of json?.query?.normalized || []) normMap.set(n.to, n.from);
      for (const p of Object.values(json?.query?.pages || {})) {
        const u = p?.imageinfo?.[0]?.url;
        if (!u) continue;
        const origTitle = normMap.get(p.title) || p.title;
        const cleanNorm = origTitle.replace(/^[^:]+:/, "").replace(/\s+/g, "_").toLowerCase();
        for (const orig of missing) {
          if (orig.replace(/\s+/g, "_").toLowerCase() === cleanNorm) directUrls.set(orig, u);
        }
      }
    } catch {}
  }

  for (let i = 0; i < sliced.length; i++) {
    const c = sliced[i];
    const url = /^https?:\/\//i.test(c.commons)
      ? c.commons
      : (directUrls.get(c.commons) || `https://wikimedia.org{encodeURIComponent(c.commons)}`);
    const r = await fetchFn(url, 8000);
    if (!r || !r.buf || /html|text/i.test(r.ct)) { console.log("[ALT-SKIP-FETCH]", slug, c.commons, url, r?.ct || "no-res"); continue; }
    const s = await sanitizeMedia(r.buf, /<svg/i.test(r.buf.subarray(0, 512).toString("utf8")));
    if (!s) { console.log("[ALT-SKIP-SANITIZE]", slug, c.commons); continue; }
    const meas = await measureBuffer(s.buf);
    if (meas.score <= 0) { console.log("[ALT-SKIP-SCORE]", slug, c.commons, meas); continue; }
    const h = crypto.createHash("sha1").update(s.buf).digest("hex");
    if (seenHashes.has(h)) continue;
    seenHashes.add(h);
    const idx = alts.length;
    const file = idx === 0 ? `${slug}.${s.ext}` : `${slug}.alt${idx}.${s.ext}`;
    fs.writeFileSync(path.join(coatsDir, file), s.buf);
    alts.push({ file, commons: c.commons, sources: c.sources });
  }
  return alts;
}
