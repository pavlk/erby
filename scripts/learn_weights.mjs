import fs from "node:fs";

const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_");
const getPrefix = fn => {
  const m = String(fn || "").match(/^([A-Za-z]{2,12}_(?:[a-z]{2,6}_)?)/);
  return m ? m[1].toLowerCase() : "";
};

const weights = { global: { sources: {}, prefixes: {}, exts: {} }, byIso: {} };
const bump = (bucket, cat, key, delta) => {
  if (!key) return;
  bucket[cat][key] = (bucket[cat][key] || 0) + delta;
};

for (const iso of fs.readdirSync("data")) {
  const pf = "data/" + iso + "/places.json";
  if (!fs.existsSync(pf)) continue;
  const places = JSON.parse(fs.readFileSync(pf, "utf8"));
  const ovFile = "data/" + iso + "/overrides.tsv";
  const manualSet = new Set(
    fs.existsSync(ovFile)
      ? fs.readFileSync(ovFile, "utf8").split("\n").filter(Boolean).map(l => norm(l.split("\t")[0]))
      : []
  );

  weights.byIso[iso] = { sources: {}, prefixes: {}, exts: {} };
  for (const p of places) {
    const alts = Array.isArray(p.alternatives) ? p.alternatives : [];
    const isManual = manualSet.has(norm(p.name)) || (alts.length > 1 && p.coatQuality === "good");
    if (!isManual || !p.file) continue;

    const chosenNorm = norm(p.file);
    for (const a of alts) {
      const isWinner = norm(a.commons) === chosenNorm || norm(a.file) === chosenNorm;
      const delta = isWinner ? 2 : -1;
      const ext = (a.commons || a.file || "").split(".").pop()?.toLowerCase();
      const pref = getPrefix(a.commons || a.file);
      for (const src of a.sources || []) {
        if (src === "cached") continue;
        bump(weights.global, "sources", src, delta);
        bump(weights.byIso[iso], "sources", src, delta * 2);
      }
      bump(weights.global, "exts", ext, delta);
      bump(weights.byIso[iso], "exts", ext, delta * 2);
      bump(weights.global, "prefixes", pref, delta);
      bump(weights.byIso[iso], "prefixes", pref, delta * 2);
    }
  }
}

const clamp = obj => {
  for (const k of Object.keys(obj)) obj[k] = Math.max(-40, Math.min(60, Math.round(obj[k] * 3)));
};
for (const cat of ["sources", "prefixes", "exts"]) clamp(weights.global[cat]);
for (const iso of Object.keys(weights.byIso)) {
  for (const cat of ["sources", "prefixes", "exts"]) clamp(weights.byIso[iso][cat]);
}

fs.writeFileSync("data/learned_weights.json", JSON.stringify(weights, null, 2));
console.log("Saved learned weights to data/learned_weights.json");
