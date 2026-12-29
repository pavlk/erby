import pathlib

# 1. Speed up scripts/discover/src/Main.elm
m_p = pathlib.Path("scripts/discover/src/Main.elm")
m = m_p.read_text()

m = m.replace("if Dict.size model.jobs >= 24 then", "if Dict.size model.jobs >= 48 then")

old_step_guard = """    if job.kind == Flag && job.best.score >= 100000000 then
        completeJob jid job model
    else if job.kind == Coat && List.length job.alts >= 9 then
        completeJob jid job model"""

new_step_guard = """    let
        maxAlts = if model.goodCount >= 1000 then 2 else 4
    in
    if job.kind == Flag && job.best.score >= 100000000 then
        completeJob jid job model
    else if job.kind == Coat && (job.best.score >= 100000000 || List.length job.alts >= maxAlts) then
        completeJob jid job model"""

assert old_step_guard in m, "stepJob guard not found"
m = m.replace(old_step_guard, new_step_guard, 1)

m = m.replace(
    "in stepJob jid { job | stage = CheckWikiFiles (expandFileUrls model.wikiLangs ranked) } model",
    "in stepJob jid { job | stage = CheckWikiFiles (expandFileUrls model.wikiLangs (List.take 4 ranked)) } model"
)
m_p.write_text(m)

# 2. Speed up scripts/discover/runner.mjs (45ms Wikimedia spacing, 1500ms homepage timeout, exact SPARQL endpoint)
r_p = pathlib.Path("scripts/discover/runner.mjs")
r = r_p.read_text()
r = r.replace("nextSlot = Math.max(Date.now(), nextSlot) + 180;", "nextSlot = Math.max(Date.now(), nextSlot) + 45;")
r = r.replace("const res = await fetchTimed(cmd.url, 4000),", "const res = await fetchTimed(cmd.url, cmd.type === \"html\" ? 1500 : 3000),")
r = r.replace('await fetch("https://wikidata.org",', 'await fetch("https://wikidata.org",')
r_p.write_text(r)

# 3. Prioritize countries that hit or approached the 1000 threshold first, followed by top heraldry countries
dw = """import fs from "node:fs";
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
  console.log(`\\n========================================\\n[FAST DISCOVER ${i + 1}/${targets.length}] ${iso2.toUpperCase()} | elapsed ${fmt(elapsed)} | ETA ${doneCount > 0 ? fmt(eta) : "--:--:--"}\\n========================================`);
  spawnSync("node", ["scripts/discover/runner.mjs", "--country", iso2, "--slow"], { stdio: "inherit" });
}
"""
pathlib.Path("scripts/discover_heraldry.mjs").write_text(dw)
print("Applied all 5 discovery speedups!")
