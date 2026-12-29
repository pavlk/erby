import fs from "node:fs";
import path from "node:path";

const idxPath = "countries/index.json";
const doc = JSON.parse(fs.readFileSync(idxPath, "utf8"));
const list = Array.isArray(doc) ? doc : doc.countries;

function normalizeSvg(buf) {
  let s = buf.toString("utf8");
  const i = s.indexOf("<svg");
  if (i < 0) return buf;
  const j = s.indexOf(">", i);
  if (j < 0) return buf;
  let tag = s.slice(i, j + 1);
  if (!/\bxmlns\s*=/.test(tag)) tag = tag.replace("<svg", '<svg xmlns="http://w3.org"');
  if (!/\bviewBox\s*=/.test(tag)) {
    const wm = tag.match(/\bwidth=["']([0-9.]+)(pt)?["']/i);
    const hm = tag.match(/\bheight=["']([0-9.]+)(pt)?["']/i);
    if (wm && hm) {
      const k = wm[2] ? 1.25 : 1;
      tag = tag.replace(/>$/, ' viewBox="0 0 ' + (Number(wm[1]) * k) + ' ' + (Number(hm[1]) * k) + '">');
    }
  }
  return Buffer.from(s.slice(0, i) + tag + s.slice(j + 1), "utf8");
}

async function downloadFile(wikiFile, outBase) {
  if (!wikiFile) return null;
  const clean = wikiFile.replace(/^File:/i, "").trim().replace(/ /g, "_");
  const ext = (path.extname(clean) || ".svg").toLowerCase().replace(".jpeg", ".jpg");
  const dest = outBase + ext;
  if (fs.existsSync(dest) && fs.statSync(dest).size > 100) return dest;
  const url = "https://wikimedia.org" + encodeURIComponent(clean);
  try {
    const res = await fetch(url, { headers: { "User-Agent": "ErbyCoatsBot/1.0 (https://github.com)" }, redirect: "follow" });
    if (!res.ok) return null;
    let buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 100) return null;
    if (ext === ".svg") buf = normalizeSvg(buf);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
    return dest;
  } catch {
    return null;
  }
}

let ok = 0;
for (const c of list) {
  const iso = c.iso2.toLowerCase();
  const coat = await downloadFile(c.coatFile || ("Coat of arms of " + c.enName + ".svg"), "data/" + iso + "/coat");
  const flag = await downloadFile(c.flagFile || ("Flag of " + c.enName + ".svg"), "data/" + iso + "/flag");
  if (coat) c.localCoat = coat;
  if (flag) c.localFlag = flag;
  if (coat || flag) ok++;
}

fs.writeFileSync(idxPath, JSON.stringify(doc, null, 2) + "\n");
console.log("Downloaded local emblems for " + ok + "/" + list.length + " countries!");
