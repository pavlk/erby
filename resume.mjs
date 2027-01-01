import fs from "node:fs";
import { spawnSync, execSync } from "node:child_process";

const mode = process.argv[2] || "--fast";
const idx = JSON.parse(fs.readFileSync("countries/index.json", "utf8"));
const list = Array.isArray(idx) ? idx : Object.values(idx);
const priority = ["au", "de", "it", "es", "pt", "gb", "no", "ua", "bg", "gr", "in", "us", "ca", "br", "jp", "kr", "nl", "be", "ch", "se", "fi", "dk", "hr", "rs", "si", "ro", "hu"];
const fullOrder = Array.from(new Set([...priority, ...list.map(c => c.iso2)])).filter(iso => fs.existsSync(`countries/${iso}.json`));

// Countries 0..62 (AU through CY) were already completed in the previous run
const alreadyRan = new Set(fullOrder.slice(0, 175));

const getGoodCount = iso => {
  const pf = `data/${iso}/places.json`;
  if (!fs.existsSync(pf)) return 0;
  try { return JSON.parse(fs.readFileSync(pf, "utf8")).filter(p => p.coatQuality === "good").length; } catch { return 0; }
};

let targets = [];
if (mode === "--heavy") {
  targets = fullOrder.filter(iso => !alreadyRan.has(iso) && getGoodCount(iso) >= 400);
} else {
  targets = fullOrder.filter(iso => !alreadyRan.has(iso) && getGoodCount(iso) < 400);
}

const fmtTime = sec => {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const getFreeGB = () => {
  const out = execSync("df -k .", { encoding: "utf8" }).trim().split("\n")[1].trim().split(/\s+/);
  return Number(out[3]) / (1024 * 1024);
};

const countGlobalGood = () => fullOrder.reduce((sum, iso) => sum + getGoodCount(iso), 0);

const start = Date.now();
const total = targets.length;
console.log(`Starting ${mode} pass across ${total} countries at ${new Date().toISOString()}...`);

for (let i = 0; i < total; i++) {
  const freeGB = getFreeGB();
  if (freeGB < 3.0) {
    console.log(`\n[ABORT] Free disk space (${freeGB.toFixed(2)} GB) dropped below 3.0 GB limit. Stopping safely.`);
    break;
  }
  const iso = targets[i];
  const pct = Math.floor((i * 100) / total);
  const filled = Math.floor((pct * 25) / 100);
  const elapsed = Math.floor((Date.now() - start) / 1000);
  const eta = i > 0 ? Math.round((elapsed / i) * (total - i)) : 0;
  console.log(`\n[WORLD ${mode}] [${"#".repeat(filled)}${"-".repeat(25 - filled)}] ${String(pct).padStart(3)}% (${i}/${total}) | elapsed ${fmtTime(elapsed)} | ETA ${i > 0 ? fmtTime(eta) : "--:--:--"} | good: ${countGlobalGood()} | free: ${freeGB.toFixed(1)} GB | next: ${iso.toUpperCase()}`);
  spawnSync("node", ["scripts/discover/runner.mjs", "--country", iso, "--refresh"], { stdio: "inherit" });
}

console.log("\n=== Running cleanup_media.py ===");
spawnSync("python3", ["scripts/cleanup_media.py"], { stdio: "inherit" });

console.log("\n=== Syncing goodCoats in countries/index.json ===");
const freshIdx = JSON.parse(fs.readFileSync("countries/index.json", "utf8"));
const entries = Array.isArray(freshIdx) ? freshIdx : Object.values(freshIdx);
for (const entry of entries) entry.goodCoats = getGoodCount(entry.iso2);
fs.writeFileSync("countries/index.json", JSON.stringify(freshIdx, null, 2) + "\n");
console.log(`\n[WORLD ${mode}] [#########################] 100% (${total}/${total}) | DONE | total good: ${countGlobalGood()} | free: ${getFreeGB().toFixed(1)} GB`);
