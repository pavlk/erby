import fs from "node:fs";

function fixSvgFile(p) {
  const full = fs.readFileSync(p, "utf8");
  const i = full.indexOf("<svg");
  if (i < 0) return false;
  const nextChild = full.slice(i + 4).search(/<(style|defs|g|path|metadata|sodipodi|namedview|rect|circle|polygon|linearGradient|clipPath|mask)\b/i);
  if (nextChild < 0) return false;
  const headerEnd = i + 4 + nextChild;
  const header = full.slice(i, headerEnd);
  if (!/\b1\s*>/.test(header)) return false;

  const wm = header.match(/\bwidth=["']([0-9.]+)(pt)?["']/i);
  const hm = header.match(/\bheight=["']([0-9.]+)(pt)?["']/i);
  const vb = wm && hm
    ? ` viewBox="0 0 ${Number(wm[1]) * (wm[2] ? 1.25 : 1)} ${Number(hm[1]) * (hm[2] ? 1.25 : 1)}"`
    : "";
  const fixedHeader = header.replace(/\s*\b1\s*>/g, vb);
  fs.writeFileSync(p, full.slice(0, i) + fixedHeader + full.slice(headerEnd));
  return true;
}

let fixed = 0;
for (const iso of fs.readdirSync("data")) {
  const mapSvg = `data/${iso}/map.svg`;
  if (fs.existsSync(mapSvg) && fixSvgFile(mapSvg)) fixed++;
  for (const kind of ["coats", "flags"]) {
    const dir = `data/${iso}/media/${kind}`;
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (f.endsWith(".svg") && fixSvgFile(`${dir}/${f}`)) fixed++;
    }
  }
}
console.log(`Fixed ${fixed} map/coat/flag SVGs!`);
