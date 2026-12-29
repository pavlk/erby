import fs from "node:fs";
import { spawnSync } from "node:child_process";

const targets = ["at", "pl", "cz", "sk", "ch", "de", "fr", "es", "it", "pt", "hu", "ro", "ru", "ua", "si", "lt", "gb", "be", "nl", "se", "fi", "no"];
const startIso = (process.argv[2] || "").toLowerCase();
const foundIdx = startIso ? targets.indexOf(startIso) : 0;
const startIdx = foundIdx >= 0 ? foundIdx : 0;
const start = Date.now();
const fmt = s => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

for (let i = startIdx; i < targets.length; i++) {
  const iso2 = targets[i];
  if (!fs.existsSync(`countries/${iso2}.json`)) continue;
  const doneCount = i - startIdx;
  const remCount = targets.length - startIdx;
  const elapsed = Math.floor((Date.now() - start) / 1000);
  const eta = doneCount > 0 ? Math.round((elapsed / doneCount) * (remCount - doneCount)) : 0;
  console.log(`\n========================================\n[FAST DISCOVER ${i + 1}/${targets.length}] ${iso2.toUpperCase()} | elapsed ${fmt(elapsed)} | ETA ${doneCount > 0 ? fmt(eta) : "--:--:--"}\n========================================`);
  spawnSync("node", ["scripts/discover/runner.mjs", "--country", iso2, "--slow"], { stdio: "inherit" });
}
