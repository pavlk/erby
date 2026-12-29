import fs from "node:fs";
import { spawnSync } from "node:child_process";

const index = JSON.parse(fs.readFileSync("countries/index.json", "utf8"));
const startIso = (process.argv[2] || "bd").toLowerCase();
const foundIdx = index.findIndex(c => c.iso2.toLowerCase() === startIso);
const startIdx = foundIdx >= 0 ? foundIdx : 0;
const start = Date.now();
const fmt = s => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

for (let i = startIdx; i < index.length; i++) {
  const c = index[i];
  const iso2 = c.iso2.toLowerCase();
  const doneCount = i - startIdx;
  const remCount = index.length - startIdx;
  const elapsed = Math.floor((Date.now() - start) / 1000);
  const eta = doneCount > 0 ? Math.round((elapsed / doneCount) * (remCount - doneCount)) : 0;
  console.log(`\n========================================\n[WORLD ${i + 1}/${index.length}] ${c.enName || c.name} (${iso2.toUpperCase()}) | elapsed ${fmt(elapsed)} | ETA ${doneCount > 0 ? fmt(eta) : "--:--:--"}\n========================================`);
  spawnSync("node", ["scripts/discover/runner.mjs", "--country", iso2, "--slow"], { stdio: "inherit" });
}
