#!/usr/bin/env bash
set -euo pipefail
ISO2="${ISO2:-sk}"

case "${1:-}" in
  --run)
    ./go --dist
    echo "Serving ./dist at http://localhost:8000/ (frozen erby) and http://localhost:8000/coats/ (multi-country)"
    node -e '
      const http = require("http"), fs = require("fs"), path = require("path"), { execSync } = require("child_process");
      const mime = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png" };
      http.createServer((req, res) => {
        if (req.method === "POST" && req.url === "/api/global-embed") {
          let body = "";
          req.on("data", c => body += c);
          req.on("end", () => {
            try {
              const { iso2, overrides } = JSON.parse(body);
              if (!/^[a-z]{2}$/.test(iso2)) throw new Error("Invalid iso2");
              const tsvPath = `data/${iso2}/quality_overrides.tsv`;
              const merged = new Map();
              if (fs.existsSync(tsvPath)) {
                for (const line of fs.readFileSync(tsvPath, "utf8").split("\n")) {
                  const [k, v] = line.split("\t");
                  if (k && v) merged.set(k.trim(), v.trim());
                }
              }
              for (const [k, v] of Object.entries(overrides || {})) merged.set(k, v);
              fs.writeFileSync(tsvPath, Array.from(merged.entries()).map(([k, v]) => `${k}\t${v}`).join("\n") + "\n");
              execSync(`node scripts/discover/runner.mjs --country ${iso2} --offline && cp -f data/${iso2}/places.json dist/data/${iso2}/places.json && git add ${tsvPath} data/${iso2}/places.json && git commit -m "Embed manual overrides for ${iso2.toUpperCase()}" && git push origin main`, { stdio: "inherit" });
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ ok: true }));
            } catch (e) {
              res.writeHead(500, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ error: e.message }));
            }
          });
          return;
        }
        if (req.url.split("?")[0] === "/coats") { res.writeHead(301, { Location: "/coats/" + (req.url.includes("?") ? "?" + req.url.split("?")[1] : "") }); return res.end(); }
        const u = decodeURIComponent(req.url.split("?")[0]);
        let f = path.join("dist", u.endsWith("/") ? u + "index.html" : u);
        if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
        if (!fs.existsSync(f)) { res.writeHead(404); return res.end("Not found"); }
        res.writeHead(200, { "Content-Type": mime[path.extname(f)] || "application/octet-stream" });
        fs.createReadStream(f).pipe(res);
      }).listen(8000);
    '
    ;;
  --compile)
    elm make src/Main.elm --optimize --output=app.js
    ;;
  --dist)
    ./go --compile
    rm -rf dist && mkdir -p dist
    mkdir -p dist/coats
    cp -f coats.html dist/index.html
    cp -f coats.html dist/coats.html
    cp -f coats.html dist/coats/index.html
    cp -f app.js *.css dist/ 2>/dev/null || true
    cp -rf countries data media scripts dist/
    sed -i '' 's|<head>|<head><base href="../">|' dist/coats/index.html
    echo "Built world coats bundle in ./dist (root = coats world page)"
    ;;
  --deploy)
    node -e '
      const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
      for (const iso of fs.readdirSync("data").sort()) {
        const cDir = `data/${iso}/media/coats`, fDir = `data/${iso}/media/flags`;
        if (!fs.existsSync(cDir) || !fs.existsSync(fDir) || !fs.existsSync(`data/${iso}/places.json`)) continue;
        const fSlugs = new Set(fs.readdirSync(fDir).filter(f => !f.startsWith(".")).map(f => f.replace(/\.[^.]+$/, "")));
        const hasOverlap = fs.readdirSync(cDir).some(f => !f.startsWith(".") && fSlugs.has(f.replace(/\.alt\d+\.[^.]+$/, "").replace(/\.[^.]+$/, "")));
        if (hasOverlap) spawnSync("node", ["scripts/discover/runner.mjs", "--country", iso, "--offline"], { stdio: "ignore" });
      }
    '
    ./go --dist
    touch dist/.nojekyll
    REMOTE=$(git remote get-url origin)
    [[ -d .gh-pages-cache/.git ]] || { rm -rf .gh-pages-cache; git clone --branch gh-pages --single-branch "$REMOTE" .gh-pages-cache 2>/dev/null || { mkdir -p .gh-pages-cache && git -C .gh-pages-cache init -b gh-pages; }; }
    rsync -a --delete --exclude='.git' dist/ .gh-pages-cache/
    (cd .gh-pages-cache && git add -A && { git diff --cached --quiet && echo "No changes." || { git commit -m "Deploy site" && git push "$REMOTE" gh-pages; }; })
    ;;
  --embed)
    [[ -f "$HOME/Downloads/quality_overrides_${ISO2}.tsv" ]] && mv -f "$HOME/Downloads/quality_overrides_${ISO2}.tsv" "data/${ISO2}/quality_overrides.tsv"
    ./go --compile
    ;;
  --check)
    node scripts/discover/runner.mjs --country "$ISO2" --check "${2:-}"
    ;;
  --render)
    MD_FILE="${2:-roadmap2.md}"
    HTML_FILE="${MD_FILE%.md}.html"
    python3 -c '
import html, pathlib, re, sys
src = pathlib.Path(sys.argv[1])
dst = pathlib.Path(sys.argv[2])
md = src.read_text()
out = [f"<!doctype html><meta charset=\"utf-8\"><title>{html.escape(src.stem)}</title><style>body{{font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:40px auto;padding:0 20px;line-height:1.6;color:#1e293b}}h1,h2{{border-bottom:1px solid #e2e8f0;padding-bottom:6px}}h3{{margin-top:24px;color:#0f172a}}li{{margin:6px 0}}code{{background:#f1f5f9;padding:2px 5px;border-radius:4px;font-size:.9em}}li.done{{color:#475569}}blockquote{{border-left:4px solid #3b82f6;background:#f8fafc;margin:12px 0;padding:10px 16px;border-radius:0 6px 6px 0}}hr{{border:0;border-top:1px solid #e2e8f0;margin:24px 0}}</style>"]
in_ul = False
in_bq = False
for line in md.splitlines():
    s = html.escape(line)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)
    if line.startswith(">"):
        if in_ul: out.append("</ul>"); in_ul = False
        if not in_bq: out.append("<blockquote>"); in_bq = True
        body = re.sub(r"^&gt;\s?", "", s)
        out.append(f"<p>{body}</p>" if body.strip() else "")
        continue
    if in_bq: out.append("</blockquote>"); in_bq = False
    if s.strip() == "---":
        if in_ul: out.append("</ul>"); in_ul = False
        out.append("<hr>")
    elif s.startswith("# "):
        if in_ul: out.append("</ul>"); in_ul = False
        out.append(f"<h1>{s[2:]}</h1>")
    elif s.startswith("## "):
        if in_ul: out.append("</ul>"); in_ul = False
        out.append(f"<h2>{s[3:]}</h2>")
    elif s.startswith("### "):
        if in_ul: out.append("</ul>"); in_ul = False
        out.append(f"<h3>{s[4:]}</h3>")
    elif re.match(r"^(\s*- \[[x ]\] |\s*- |\s*\d+\. )", s):
        if not in_ul: out.append("<ul>"); in_ul = True
        done = " class=\"done\"" if "- [x]" in s else ""
        item = re.sub(r"^(\s*- \[[x ]\] |\s*- |\s*\d+\. )", "", s)
        chk = "☑ " if "- [x]" in s else ("☐ " if "- [ ]" in s else "")
        out.append(f"<li{done}>{chk}{item}</li>")
    elif s.strip():
        if in_ul: out.append("</ul>"); in_ul = False
        out.append(f"<p>{s}</p>")
if in_ul: out.append("</ul>")
if in_bq: out.append("</blockquote>")
dst.write_text("\n".join(out))
' "$MD_FILE" "$HTML_FILE"
    open "$HTML_FILE"
    ;;
  --eval)
    node -e '
      const fs = require("fs");
      const index = JSON.parse(fs.readFileSync("countries/index.json", "utf8"));
      const rows = [];
      for (const c of index) {
        const pf = `data/${c.iso2}/places.json`;
        if (!fs.existsSync(pf)) continue;
        const places = JSON.parse(fs.readFileSync(pf, "utf8"));
        const ovFile = `data/${c.iso2}/quality_overrides.tsv`;
        const hasOv = fs.existsSync(ovFile) && fs.readFileSync(ovFile, "utf8").trim().length > 0;
        const good = places.filter(p => p.coatQuality === "good").length;
        if (!hasOv && good < 5) continue;
        const withMedia = places.filter(p => p.localPath);
        const towns = places.filter(p => p.tier === "town" || p.tier === "city");
        const goodTowns = towns.filter(p => p.coatQuality === "good").length;
        const pAt1 = withMedia.length ? (good / withMedia.length) * 100 : 0;
        const recall = places.length ? (good / places.length) * 100 : 0;
        const townPct = towns.length ? (goodTowns / towns.length) * 100 : 0;
        rows.push({ name: c.enName || c.name, total: places.length, good, pAt1, recall, towns: towns.length, townPct });
      }
      rows.sort((a, b) => b.good - a.good);
      console.log("Country".padEnd(26) + " | Total |  Good | Prec@1 | Recall | Towns | TownGood%");
      console.log("-".repeat(78));
      let mP1 = 0, mRec = 0;
      for (const r of rows) {
        mP1 += r.pAt1; mRec += r.recall;
        console.log(r.name.slice(0, 26).padEnd(26) + " | " + String(r.total).padStart(5) + " | " + String(r.good).padStart(5) + " | " + (r.pAt1.toFixed(1) + "%").padStart(6) + " | " + (r.recall.toFixed(1) + "%").padStart(6) + " | " + String(r.towns).padStart(5) + " | " + (r.townPct.toFixed(1) + "%").padStart(9));
      }
      console.log("-".repeat(78));
      console.log(`Macro Avg (${rows.length} countries)   |       |       | ${(rows.length ? mP1 / rows.length : 0).toFixed(1).padStart(5)}% | ${(rows.length ? mRec / rows.length : 0).toFixed(1).padStart(5)}% |       |`);
    '
    ;;
  --global-stats)
    node -e '
      const fs = require("fs");
      const index = JSON.parse(fs.readFileSync("countries/index.json", "utf8"));
      const rows = [];
      for (const c of index) {
        const pf = `data/${c.iso2}/places.json`;
        if (!fs.existsSync(pf)) continue;
        const places = JSON.parse(fs.readFileSync(pf, "utf8"));
        const cnt = { good: 0, medium: 0, low: 0, verylow: 0, noisy: 0, missing: 0, alts: 0 };
        for (const p of places) {
          const q = p.coatQuality || "missing";
          cnt[q] = (cnt[q] || 0) + 1;
          cnt.alts += Array.isArray(p.alternatives) ? p.alternatives.length : 0;
        }
        rows.push({ name: c.enName || c.name, total: places.length, ...cnt });
      }
      rows.sort((a, b) => b.good - a.good || b.total - a.total || a.name.localeCompare(b.name));
      console.log("Country".padEnd(32) + " | Total |  Good | Good% | Med | Low | Missing |  Alts");
      console.log("-".repeat(86));
      let sumTotal = 0, sumGood = 0, sumAlts = 0;
      for (const r of rows) {
        sumTotal += r.total; sumGood += r.good; sumAlts += r.alts;
        const pct = r.total ? ((r.good * 100) / r.total).toFixed(0) + "%" : "0%";
        console.log(r.name.slice(0, 32).padEnd(32) + " | " + String(r.total).padStart(5) + " | " + String(r.good).padStart(5) + " | " + pct.padStart(5) + " | " + String(r.medium).padStart(3) + " | " + String(r.low).padStart(3) + " | " + String(r.missing).padStart(7) + " | " + String(r.alts).padStart(5));
      }
      console.log("-".repeat(86));
      console.log("TOTAL (" + rows.length + " countries)".padEnd(32) + " | " + String(sumTotal).padStart(5) + " | " + String(sumGood).padStart(5) + " |       |     |     |         | " + String(sumAlts).padStart(5));
    '
    ;;
  --live-stats)
    node -e '
      const fs = require("fs"), iso2 = process.argv[1];
      const count = (dir) => {
        if (!fs.existsSync(dir)) return { slugs: 0, svg: 0, jpg: 0, alt: 0, recent10m: 0 };
        const now = Date.now(), files = fs.readdirSync(dir), slugs = new Set();
        let svg = 0, jpg = 0, alt = 0, recent10m = 0;
        for (const f of files) {
          if (f.startsWith(".")) continue;
          if (f.includes(".alt")) { alt++; continue; }
          slugs.add(f.replace(/\.v\d+\.[^.]+$/, "").replace(/\.[^.]+$/, ""));
          if (f.endsWith(".svg")) svg++;
          else if (f.endsWith(".jpg")) jpg++;
          if (now - fs.statSync(dir + "/" + f).mtimeMs < 600000) recent10m++;
        }
        return { slugs: slugs.size, svg, jpg, alt, recent10m };
      };
      const raw = fs.existsSync(`data/${iso2}/wikidata_raw.tsv`) ? fs.readFileSync(`data/${iso2}/wikidata_raw.tsv`, "utf8").trim().split("\n").length - 1 : 0;
      const c = count(`data/${iso2}/media/coats`), f = count(`data/${iso2}/media/flags`);
      console.log(`[${iso2.toUpperCase()} LIVE] SPARQL rows: ${raw}`);
      console.log(`Coats: ${c.slugs} places (${c.svg} svg, ${c.jpg} jpg) | ${c.alt} alts | ${c.recent10m} downloaded in last 10m`);
      console.log(`Flags: ${f.slugs} places (${f.svg} svg, ${f.jpg} jpg) | ${f.alt} alts | ${f.recent10m} downloaded in last 10m`);
    ' "$ISO2"
    ;;
  --stats)
    node -e '
      const fs = require("fs"), iso2 = process.argv[1];
      const places = JSON.parse(fs.readFileSync(`data/${iso2}/places.json`, "utf8"));
      const cnt = {}, alts = {};
      let totalAlts = 0;
      for (const p of places) {
        const q = p.coatQuality || "missing";
        const a = Array.isArray(p.alternatives) ? p.alternatives.length : 0;
        cnt[q] = (cnt[q] || 0) + 1;
        alts[q] = (alts[q] || 0) + a;
        totalAlts += a;
      }
      console.log("Tier         | Count |  Alts");
      console.log("-".repeat(28));
      ["good", "medium", "low", "verylow", "noisy", "missing"].forEach((k, i) => console.log(`[${i + 1}] ${k.padEnd(8)} | ${String(cnt[k] || 0).padStart(5)} | ${String(alts[k] || 0).padStart(5)}`));
      console.log("-".repeat(28));
      console.log(`Total (${iso2})   | ${String(places.length).padStart(5)} | ${String(totalAlts).padStart(5)}`);
    ' "$ISO2"
    ;;
  --clean-alts)
    find data -path "*/media/coats/*.alt*" -type f -delete -print
    node -e '
      const fs = require("fs");
      for (const d of fs.readdirSync("data")) {
        const pf = "data/" + d + "/places.json";
        if (!fs.existsSync(pf)) continue;
        const places = JSON.parse(fs.readFileSync(pf, "utf8"));
        for (const p of places) p.alternatives = [];
        fs.writeFileSync(pf, JSON.stringify(places, null, 2));
      }
      console.log("Cleared alternatives in all data/*/places.json");
    '
    ;;
  --world)
    (cd scripts/discover && elm make src/Main.elm --optimize --output=elm.js >/dev/null)
    node -e '
      const fs = require("fs");
      const { spawnSync } = require("child_process");
      const priorityIso = ["sk", "ch", "de", "at", "cz", "pl"];
      const rawIndex = JSON.parse(fs.readFileSync("countries/index.json", "utf8"))
        .filter(c => c.iso2 && fs.existsSync(`countries/${c.iso2.toLowerCase()}.json`));

      const rankCountry = (c) => {
        const iso = c.iso2.toLowerCase();
        const pIdx = priorityIso.indexOf(iso);
        if (pIdx >= 0) return [0, pIdx, c.enName || iso];
        if ((c.continent || "").toLowerCase() === "europe") return [1, 0, c.enName || iso];
        return [2, 0, c.enName || iso];
      };

      const index = rawIndex.sort((a, b) => {
        const ra = rankCountry(a), rb = rankCountry(b);
        return ra[0] - rb[0] || ra[1] - rb[1] || ra[2].localeCompare(rb[2]);
      });

      const total = index.length;
      const start = Date.now();
      let processed = 0;

      const fmtTime = (sec) => {
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        return h > 0
          ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
          : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      };

      const countGood = () => {
        let g = 0;
        for (const c of index) {
          const pf = `data/${c.iso2.toLowerCase()}/places.json`;
          if (!fs.existsSync(pf)) continue;
          try {
            for (const p of JSON.parse(fs.readFileSync(pf, "utf8"))) {
              if (p.coatQuality === "good") g++;
            }
          } catch {}
        }
        return g;
      };

      const renderWorldBar = (done, currentName) => {
        const pct = total > 0 ? Math.floor((done * 100) / total) : 100;
        const filled = Math.floor((pct * 30) / 100);
        const elapsedSec = Math.floor((Date.now() - start) / 1000);
        const etaSec = processed > 0 && done < total
          ? Math.round((elapsedSec / processed) * (total - done))
          : 0;
        const etaStr = processed > 0 ? fmtTime(etaSec) : "--:--";
        const goodTotal = countGood();
        process.stdout.write(
          `\n[WORLD] [${"#".repeat(filled)}${"-".repeat(30 - filled)}] ${String(pct).padStart(3)}% (${done}/${total}) | elapsed ${fmtTime(elapsedSec)} | ETA ${etaStr} | good coats: ${goodTotal} | next: ${currentName}\n`
        );
      };

      for (let i = 0; i < total; i++) {
        const c = index[i];
        const iso2 = c.iso2.toLowerCase();
        const placesFile = `data/${iso2}/places.json`;
        let existingCount = 0;
        if (fs.existsSync(placesFile)) {
          try { existingCount = JSON.parse(fs.readFileSync(placesFile, "utf8")).length; } catch {}
        }
        // Skip only if already upgraded past the old 100-place cap
        if (existingCount > 105) continue;

        renderWorldBar(i, `${c.enName || c.name} (${iso2}) [${c.continent}]`);
        spawnSync("node", ["scripts/discover/runner.mjs", "--country", iso2, "--refresh"], { stdio: "inherit" });

        // Live-sync updated country into dist/coats so browser sees new coats immediately
        if (fs.existsSync("dist/coats") && fs.existsSync(`data/${iso2}`)) {
          fs.cpSync(`data/${iso2}`, `dist/coats/data/${iso2}`, { recursive: true });
          fs.copyFileSync(`countries/${iso2}.json`, `dist/coats/countries/${iso2}.json`);
        }

        processed++;
        spawnSync("sleep", ["1.5"]);
      }
      renderWorldBar(total, "DONE");
    '
    ./go --dist
    ;;
  --offline|--slow|--refresh)
    (cd scripts/discover && elm make src/Main.elm --optimize --output=elm.js >/dev/null)
    node scripts/discover/runner.mjs --country "$ISO2" "$@" ${LIMIT:+--limit "$LIMIT"}
    ./go --compile
    ;;
  *)
    echo "Usage: [ISO2=sk] ./go <--run|--compile|--dist|--deploy|--embed|--check|--stats|--offline|--slow|--refresh>"
    ;;
esac
