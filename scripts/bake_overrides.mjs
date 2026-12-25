import fs from "node:fs";

function bake(iso2) {
  const tsv = `data/${iso2}/quality_overrides.tsv`, pf = `data/${iso2}/places.json`;
  if (!fs.existsSync(tsv) || !fs.existsSync(pf)) return;
  const ovs = Object.fromEntries(fs.readFileSync(tsv, "utf8").split(/\r?\n/).filter(l => l.includes("\t")).map(l => l.split("\t")));
  const places = JSON.parse(fs.readFileSync(pf, "utf8"));
  let n = 0;
  for (const p of places) {
    if (ovs[p.name]) { p.coatQuality = ovs[p.name]; if (p.coatQuality === "missing") p.localPath = null; n++; }
  }
  fs.writeFileSync(pf, JSON.stringify(places, null, 2) + "\n");
  console.log(`Baked ${n} override(s) into ${pf}`);
}

const arg = process.argv[2] || "sk";
const targets = arg === "all" ? fs.readdirSync("data").filter(d => fs.existsSync(`data/${d}/places.json`)) : [arg];
targets.forEach(bake);
