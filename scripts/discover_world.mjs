import fs from "node:fs";
import { spawnSync } from "node:child_process";

const index = JSON.parse(fs.readFileSync("countries/index.json", "utf8"));
const capped = [];
for (const c of index) {
  const iso = c.iso2.toLowerCase();
  const pf = `data/${iso}/places.json`;
  if (!fs.existsSync(pf)) continue;
  try {
    const places = JSON.parse(fs.readFileSync(pf, "utf8"));
    const good = places.filter(p => p.coatQuality === "good").length;
    if (good >= 950) capped.push({ ...c, iso, good, total: places.length });
  } catch {}
}
capped.sort((a, b) => b.good - a.good);

const startIso = (process.argv[2] || "").toLowerCase();
const foundIdx = startIso ? capped.findIndex(c => c.iso === startIso) : 0;
const startIdx = foundIdx >= 0 ? foundIdx : 0;
const start = Date.now();
const fmt = s => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

console.log(`Targeting ${capped.length} countries that hit the ~1000 cap:`, capped.map(c => `${c.iso.toUpperCase()}(${c.good})`).join(", "));

for (let i = startIdx; i < capped.length; i++) {
  const c = capped[i];
  const doneCount = i - startIdx;
  const remCount = capped.length - startIdx;
  const elapsed = Math.floor((Date.now() - start) / 1000);
  const eta = doneCount > 0 ? Math.round((elapsed / doneCount) * (remCount - doneCount)) : 0;
  console.log(`\n========================================\n[CAPPED ${i + 1}/${capped.length}] ${c.enName || c.name} (${c.iso.toUpperCase()}) | current good: ${c.good} | elapsed ${fmt(elapsed)} | ETA ${doneCount > 0 ? fmt(eta) : "--:--:--"}\n========================================`);
  spawnSync("node", ["scripts/discover/runner.mjs", "--country", c.iso, "--slow"], { stdio: "inherit" });
}
