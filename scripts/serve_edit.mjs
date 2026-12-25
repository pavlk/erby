#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 8080);
const ROOT = process.cwd();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".tsv": "text/tab-separated-values; charset=utf-8"
};

function nextBackupPath(dir, slug, ext) {
  let n = 1;
  while (fs.existsSync(path.join(dir, `${slug}.v${n}${ext}`))) {
    n += 1;
  }
  return path.join(dir, `${slug}.v${n}${ext}`);
}

function persistOverride({ country, id, slug, tier, selectedCoat }) {
  const iso2 = String(country || "").toLowerCase().replace(/[^a-z]/g, "");
  if (!iso2 || !id) throw new Error("Missing country or id");

  const dataDir = path.join(ROOT, "data", iso2);
  fs.mkdirSync(dataDir, { recursive: true });

  // 1. Update quality_overrides.tsv immediately
  const tsvPath = path.join(dataDir, "quality_overrides.tsv");
  const rows = new Map();
  if (fs.existsSync(tsvPath)) {
    for (const line of fs.readFileSync(tsvPath, "utf8").split(/\r?\n/)) {
      if (!line.trim() || line.startsWith("id\t")) continue;
      const [rowId, rowTier = "", rowCoat = ""] = line.split("\t");
      rows.set(rowId, { tier: rowTier, coat: rowCoat });
    }
  }
  const prev = rows.get(id) || { tier: "", coat: "" };
  rows.set(id, {
    tier: tier != null ? String(tier) : prev.tier,
    coat: selectedCoat != null ? String(selectedCoat) : prev.coat
  });

  const outLines = ["id\ttier\tselected_coat"];
  for (const [k, v] of rows.entries()) {
    outLines.push(`${k}\t${v.tier}\t${v.coat}`);
  }
  fs.writeFileSync(tsvPath, outLines.join("\n") + "\n", "utf8");

  // 2. Promote chosen alternative coat file and update places.json
  const placesPath = path.join(dataDir, "places.json");
  const coatsDir = path.join(dataDir, "media", "coats");
  if (fs.existsSync(placesPath)) {
    const places = JSON.parse(fs.readFileSync(placesPath, "utf8"));
    const list = Array.isArray(places) ? places : places.places || [];
    const entry = list.find((p) => p.id === id || p.slug === slug);

    if (entry) {
      if (tier != null) {
        entry.coatTier = Number(tier);
      }
      if (selectedCoat && slug) {
        const srcFile = path.join(coatsDir, path.basename(selectedCoat));
        const ext = path.extname(srcFile) || ".svg";
        const targetName = `${slug}${ext}`;
        const targetFile = path.join(coatsDir, targetName);

        if (fs.existsSync(srcFile) && srcFile !== targetFile) {
          if (fs.existsSync(targetFile)) {
            fs.copyFileSync(targetFile, nextBackupPath(coatsDir, slug, ext));
          }
          fs.copyFileSync(srcFile, targetFile);
          entry.coat = targetName;
        }
      }
      fs.writeFileSync(placesPath, JSON.stringify(places, null, 2) + "\n", "utf8");
    }
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "POST" && url.pathname === "/api/override") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const payload = JSON.parse(body);
        persistOverride(payload);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });
    return;
  }

  let filePath = path.join(ROOT, decodeURIComponent(url.pathname === "/" ? "/coats.html" : url.pathname));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Local edit server running at http://127.0.0.1:${PORT}/coats.html?edit=1`);
});
