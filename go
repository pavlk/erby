#!/usr/bin/env bash
set -euo pipefail
ISO2="${ISO2:-sk}"

start_server() {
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
}

case "${1:-}" in
  --run)
    ./go --dist
    start_server
    ;;
  --runfast)
    [[ -d dist ]] || ./go --dist
    cp -f *.css coats.html dist/ 2>/dev/null || true
    start_server
    ;;
  --size)
    echo "=== Local Disk Usage ==="
    du -sh data countries .git 2>/dev/null
    df -h . | awk 'NR==2 {print "Free disk space: " $4 " (" $5 " used)"}'
    echo "=== GitHub Remote Size ==="
    node -e '
      (async () => {
        const host = ["api", "github", "com"].join(".");
        const h = { "User-Agent": "ErbySizeCheck/1.0" };
        const repo = await (await fetch(`https://${host}/repos/pavlk/erby`, { headers: h })).json();
        console.log(`Total GitHub repo (all branches): ${(repo.size / 1024).toFixed(1)} MB (${(repo.size / 1024 / 1024).toFixed(2)} GB)`);
        const tree = await (await fetch(`https://${host}/repos/pavlk/erby/git/trees/gh-pages?recursive=1`, { headers: h })).json();
        const bytes = (tree.tree || []).reduce((s, f) => s + (f.type === "blob" ? f.size : 0), 0);
        console.log(`gh-pages live tree: ${(bytes / 1024 / 1024).toFixed(1)} MB (${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB) across ${(tree.tree || []).length} entries${tree.truncated ? " (truncated)" : ""}`);
      })();
    '
    ;;
  --test)
    (cd scripts/discover && npx --cache /tmp/.npm-cache --yes elm-test@0.19.1-revision12 --compiler "$(which elm)")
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
    cp -rf countries media dist/ && rsync -a --exclude="wikidata_raw.tsv" --exclude="media_audit.tsv" --exclude=".hash_cache.json" --exclude="*.bak" data/ dist/data/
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
        indent = len(line) - len(line.lstrip(" "))
        sub = " style=\"margin-left:28px;color:#334155;font-size:.95em\"" if indent >= 2 else ""
        done = " class=\"done\"" if "- [x]" in s else ""
        item = re.sub(r"^(\s*- \[[x ]\] |\s*- |\s*\d+\. )", "", s)
        chk = "☑ " if "- [x]" in s else ("☐ " if "- [ ]" in s else "")
        out.append(f"<li{done}{sub}>{chk}{item}</li>")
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
  --summary)
    node -e '
      const fs = require("fs");
      const index = JSON.parse(fs.readFileSync("countries/index.json", "utf8"));
      const byCont = {}, top = [];
      let totC = 0, totP = 0, totG = 0, totA = 0;
      for (const c of index) {
        const pf = `data/${c.iso2}/places.json`;
        if (!fs.existsSync(pf)) continue;
        const places = JSON.parse(fs.readFileSync(pf, "utf8"));
        const good = places.filter(p => p.coatQuality === "good").length;
        const alts = places.reduce((s, p) => s + (Array.isArray(p.alternatives) ? p.alternatives.length : 0), 0);
        const cont = (c.continent || "other").toUpperCase();
        byCont[cont] = byCont[cont] || { c: 0, p: 0, g: 0, a: 0 };
        byCont[cont].c++; byCont[cont].p += places.length; byCont[cont].g += good; byCont[cont].a += alts;
        totC++; totP += places.length; totG += good; totA += alts;
        top.push({ name: c.enName || c.name, iso2: c.iso2, total: places.length, good, alts });
      }
      console.log("CONTINENT SUMMARY");
      console.log("Continent      | Countries | Places |   Good | Good% |   Alts");
      console.log("-".repeat(62));
      for (const [k, v] of Object.entries(byCont).sort((a, b) => b[1].g - a[1].g)) {
        const pct = v.p ? ((v.g * 100) / v.p).toFixed(1) + "%" : "0.0%";
        console.log(k.padEnd(14) + " | " + String(v.c).padStart(9) + " | " + String(v.p).padStart(6) + " | " + String(v.g).padStart(6) + " | " + pct.padStart(5) + " | " + String(v.a).padStart(6));
      }
      console.log("-".repeat(62));
      console.log("TOTAL".padEnd(14) + " | " + String(totC).padStart(9) + " | " + String(totP).padStart(6) + " | " + String(totG).padStart(6) + " | " + (totP ? ((totG * 100) / totP).toFixed(1) + "%" : "0.0%").padStart(5) + " | " + String(totA).padStart(6));
      console.log("\nTOP 15 COUNTRIES");
      console.log("Country                  | Total |  Good | Good% |  Alts");
      console.log("-".repeat(56));
      for (const r of top.sort((a, b) => b.good - a.good).slice(0, 15)) {
        const pct = r.total ? ((r.good * 100) / r.total).toFixed(0) + "%" : "0%";
        console.log(r.name.slice(0, 24).padEnd(24) + " | " + String(r.total).padStart(5) + " | " + String(r.good).padStart(5) + " | " + pct.padStart(5) + " | " + String(r.alts).padStart(5));
      }
    '
    ;;
  --global-stats)
    node -e '
      const fs = require("fs");
      const idx = JSON.parse(fs.readFileSync("countries/index.json", "utf8"));
      const entries = (Array.isArray(idx) ? idx : Object.values(idx))
        .slice()
        .sort((a, b) => (a.iso2 || "").localeCompare(b.iso2 || ""));

      const hdr = `${"ISO".padEnd(4)} | ${"Country".padEnd(28)} | ${"Places".padStart(6)} | ${"Good".padStart(5)} | ${"Good%".padStart(5)} | ${"Towns".padStart(9)} | ${"Alts".padStart(6)}`;
      const sep = "-".repeat(hdr.length);
      console.log(hdr);
      console.log(sep);

      let totPlaces = 0, totGood = 0, totTowns = 0, totGoodTowns = 0, totAlts = 0, active = 0;
      for (const c of entries) {
        const iso = (c.iso2 || "").toLowerCase();
        const pf = `data/${iso}/places.json`;
        if (!fs.existsSync(pf)) continue;
        let places = [];
        try { places = JSON.parse(fs.readFileSync(pf, "utf8")); } catch { continue; }
        active++;
        const n = places.length;
        const good = places.filter(pl => pl.coatQuality === "good").length;
        const towns = places.filter(pl => pl.tier === "town" || pl.tier === "city");
        const gTowns = towns.filter(pl => pl.coatQuality === "good").length;
        const alts = places.reduce((s, pl) => s + (Array.isArray(pl.alternatives) ? pl.alternatives.length : 0), 0);
        totPlaces += n; totGood += good; totTowns += towns.length; totGoodTowns += gTowns; totAlts += alts;
        const pct = n ? Math.round((good * 100) / n) + "%" : "0%";
        const name = (c.enName || c.name || iso.toUpperCase()).slice(0, 28);
        console.log(`${iso.toUpperCase().padEnd(4)} | ${name.padEnd(28)} | ${String(n).padStart(6)} | ${String(good).padStart(5)} | ${pct.padStart(5)} | ${(gTowns + "/" + towns.length).padStart(9)} | ${String(alts).padStart(6)}`);
      }
      console.log(sep);
      const totPct = totPlaces ? Math.round((totGood * 100) / totPlaces) + "%" : "0%";
      console.log(`${"ALL".padEnd(4)} | ${("TOTAL (" + active + " countries)").padEnd(28)} | ${String(totPlaces).padStart(6)} | ${String(totGood).padStart(5)} | ${totPct.padStart(5)} | ${(totGoodTowns + "/" + totTowns).padStart(9)} | ${String(totAlts).padStart(6)}`);
    '
    ;;
  --live-stats)
    TARGET_ISO="${2:-$ISO2}"
    node -e '
      const fs = require("fs"), { execFileSync } = require("child_process"), iso2 = process.argv[1];
      const isGoodFile = (fp) => {
        if (fp.endsWith(".svg")) return true;
        try {
          const info = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", fp], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
          const w = Number((info.match(/pixelWidth:\s*(\d+)/) || [])[1] || 0), h = Number((info.match(/pixelHeight:\s*(\d+)/) || [])[1] || 0);
          if (!w || !h) return false;
          const r = w / h, m = Math.max(w, h);
          return r >= 0.58 && r <= 1.35 && (m >= 600 || (r >= 0.60 && r <= 1.02 && m >= 200));
        } catch { return false; }
      };
      const count = (dir, checkGood) => {
        if (!fs.existsSync(dir)) return { slugs: 0, good: 0, svg: 0, jpg: 0, alt: 0, recent10m: 0 };
        const now = Date.now(), files = fs.readdirSync(dir), slugs = new Set(), goodSlugs = new Set();
        let svg = 0, jpg = 0, alt = 0, recent10m = 0;
        for (const f of files) {
          if (f.startsWith(".")) continue;
          const fp = dir + "/" + f;
          if (now - fs.statSync(fp).mtimeMs < 600000) recent10m++;
          if (f.includes(".alt")) { alt++; continue; }
          const slug = f.replace(/\.v\d+\.[^.]+$/, "").replace(/\.[^.]+$/, "");
          slugs.add(slug);
          if (f.endsWith(".svg")) svg++;
          else if (f.endsWith(".jpg")) jpg++;
          if (checkGood && isGoodFile(fp)) goodSlugs.add(slug);
        }
        return { slugs: slugs.size, good: goodSlugs.size, svg, jpg, alt, recent10m };
      };
      const raw = fs.existsSync(`data/${iso2}/wikidata_raw.tsv`) ? fs.readFileSync(`data/${iso2}/wikidata_raw.tsv`, "utf8").trim().split("\n").length - 1 : 0;
      const savedGood = fs.existsSync(`data/${iso2}/places.json`) ? JSON.parse(fs.readFileSync(`data/${iso2}/places.json`, "utf8")).filter(p => p.coatQuality === "good").length : 0;
      const c = count(`data/${iso2}/media/coats`, true), f = count(`data/${iso2}/media/flags`, false);
      console.log(`[${iso2.toUpperCase()} LIVE] SPARQL rows: ${raw} | Good coats (disk): ${c.good} | Saved in places.json: ${savedGood}`);
      console.log(`Coats: ${c.slugs} places (${c.svg} svg, ${c.jpg} jpg) | ${c.alt} alts | ${c.recent10m} downloaded in last 10m`);
      console.log(`Flags: ${f.slugs} places (${f.svg} svg, ${f.jpg} jpg) | ${f.alt} alts | ${f.recent10m} downloaded in last 10m`);
    ' "$TARGET_ISO"
    ;;
  --stats)
    node -e '
      const fs = require("fs");
      const { execSync } = require("child_process");
      const idx = JSON.parse(fs.readFileSync("countries/index.json", "utf8"));
      const entries = Array.isArray(idx) ? idx : Object.values(idx);

      let totalPlaces = 0, totalGood = 0, totalMed = 0, totalLow = 0, totalVLow = 0, totalNoisy = 0, totalMissing = 0;
      let totalTowns = 0, goodTowns = 0, totalAlts = 0, placesWithAlts = 0, multiAltPlaces = 0;
      let dupOverrides = 0, dupFloodPlaces = 0, countriesWithCoats = 0;
      const rows = [];

      for (const c of entries) {
        const ovPath = `data/${c.iso2}/quality_overrides.tsv`;
        if (fs.existsSync(ovPath)) {
          for (const l of fs.readFileSync(ovPath, "utf8").split("\n")) {
            if (l.startsWith("@dup:")) dupOverrides++;
          }
        }
        const pf = `data/${c.iso2}/places.json`;
        if (!fs.existsSync(pf)) continue;
        let places = [];
        try { places = JSON.parse(fs.readFileSync(pf, "utf8")); } catch { continue; }

        const hashCounts = new Map();
        for (const pl of places) {
          if (pl.contentHash) hashCounts.set(pl.contentHash, (hashCounts.get(pl.contentHash) || 0) + 1);
        }

        const n = places.length;
        let good = 0;
        for (const pl of places) {
          const q = pl.coatQuality || "missing";
          if (q === "good") { good++; totalGood++; }
          else if (q === "medium") totalMed++;
          else if (q === "low") totalLow++;
          else if (q === "verylow") totalVLow++;
          else if (q === "noisy") totalNoisy++;
          else totalMissing++;

          if (pl.contentHash && (hashCounts.get(pl.contentHash) || 0) >= 3) dupFloodPlaces++;

          const alts = Array.isArray(pl.alternatives) ? pl.alternatives.length : 0;
          totalAlts += alts;
          if (alts > 0) placesWithAlts++;
          if (alts >= 2) multiAltPlaces++;
        }

        const towns = places.filter(pl => pl.tier === "town" || pl.tier === "city");
        const gTowns = towns.filter(pl => pl.coatQuality === "good").length;
        totalPlaces += n;
        totalTowns += towns.length;
        goodTowns += gTowns;
        if (good > 0) countriesWithCoats++;
        rows.push({ name: c.enName || c.name || c.iso2.toUpperCase(), iso2: c.iso2.toUpperCase(), n, good, pct: n ? (good * 100 / n) : 0 });
      }

      let dataSize = "N/A", freeSpace = "N/A";
      try { dataSize = execSync("du -sh data", { encoding: "utf8" }).trim().split(/\s+/)[0]; } catch {}
      try {
        const df = execSync("df -h .", { encoding: "utf8" }).trim().split("\n")[1].trim().split(/\s+/);
        freeSpace = `${df[3]} free (${df[4]} used)`;
      } catch {}

      const count = rows.length || 1;
      const overallPct = totalPlaces ? ((totalGood * 100) / totalPlaces).toFixed(1) : "0.0";
      const townPct = totalTowns ? ((goodTowns * 100) / totalTowns).toFixed(1) : "0.0";
      const avgGood = (totalGood / count).toFixed(1);
      const avgPct = (rows.reduce((s, r) => s + r.pct, 0) / count).toFixed(1);
      const avgAltsAll = totalPlaces ? (totalAlts / totalPlaces).toFixed(2) : "0.00";
      const avgAltsWith = placesWithAlts ? (totalAlts / placesWithAlts).toFixed(2) : "0.00";

      const row = (k, v) => console.log(`| ${k.padEnd(31)} | ${String(v).padStart(22)} |`);
      const sep = "+---------------------------------+------------------------+";

      console.log("=== ERBY GLOBAL OVERVIEW ===");
      console.log(sep);
      row("Metric", "Value");
      console.log(sep);
      row("Countries Indexed", `${countriesWithCoats} / ${rows.length} with coats`);
      row("Total Places", totalPlaces);
      row("Good Coats (All Places)", `${totalGood} (${overallPct}%)`);
      row("Good Coats (Towns/Cities)", `${goodTowns}/${totalTowns} (${townPct}%)`);
      row("Avg Good Coats / Country", `${avgGood} (${avgPct}%)`);
      row("Other Tiers (Med/Low/VLow)", `${totalMed} / ${totalLow} / ${totalVLow}`);
      row("Noisy / Missing", `${totalNoisy} / ${totalMissing}`);
      console.log(sep);
      row("Alternative Coats Stored", totalAlts);
      row("Places with Alternatives", `${placesWithAlts} (2+ alts: ${multiAltPlaces})`);
      row("Avg Alts (All / With Alts)", `${avgAltsAll} / ${avgAltsWith}`);
      row("Duplicates Blocked (@dup)", dupOverrides);
      row("Duplicate Floods (hash >= 3)", `${dupFloodPlaces} places`);
      console.log(sep);
      row("Local data/ Disk Size", dataSize);
      row("Local Free Disk Space", freeSpace);
      console.log(sep);

      const top = rows.sort((a, b) => b.good - a.good).slice(0, 15);
      row("Top 15 Countries by Good Coats", "");
      console.log(sep);
      for (let i = 0; i < top.length; i++) {
        const r = top[i];
        row(`#${i + 1} ${r.name} (${r.iso2})`, `${r.good}/${r.n} (${r.pct.toFixed(0)}%)`);
      }
      console.log(sep);
    '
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
    echo "Usage: [ISO2=sk] ./go <--run|--runfast|--compile|--dist|--deploy|--embed|--check|--stats|--offline|--slow|--refresh>"
    ;;
esac
