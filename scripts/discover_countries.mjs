import fs from "fs";
import { execFileSync } from "child_process";

const indexPath = "countries/index.json";
const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));

const sparql = `SELECT ?iso2 ?coat ?flag WHERE {
  ?c wdt:P31/wdt:P279* wd:Q6256; wdt:P297 ?iso2.
  OPTIONAL { ?c wdt:P94 ?coat. }
  OPTIONAL { ?c wdt:P41 ?flag. }
}`;

const out = execFileSync("curl", [
  "-fsSL", "-X", "POST", "https://wikidata.org",
  "-H", "Accept: text/tab-separated-values",
  "-H", "User-Agent: ErbyCoatsBot/1.0",
  "--data-urlencode", `query=${sparql}`
], { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });

const byIso = new Map();
for (const line of out.split(/\r?\n/).slice(1)) {
  if (!line.trim()) continue;
  const [rawIso, rawCoat = "", rawFlag = ""] = line.split("\t");
  const iso2 = rawIso.replace(/^"|"$/g, "").trim().toLowerCase();
  const cleanFile = (u) => {
    const m = u.replace(/[<>]/g, "").match(/Special:FilePath\/(.+)$/);
    return m ? decodeURIComponent(m[1]) : "";
  };
  const coat = cleanFile(rawCoat);
  const flag = cleanFile(rawFlag);
  const prev = byIso.get(iso2) || { coat: "", flag: "" };
  byIso.set(iso2, { coat: prev.coat || coat, flag: prev.flag || flag });
}

let updated = 0;
for (const entry of index) {
  const hit = byIso.get(entry.iso2.toLowerCase());
  if (hit) {
    if (hit.coat) entry.coatFile = hit.coat;
    if (hit.flag) entry.flagFile = hit.flag;
    updated++;
  }
}
fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + "\n");
console.log(`Updated country coats/flags for ${updated}/${index.length} entries in ${indexPath}`);
