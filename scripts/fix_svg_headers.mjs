import fs from "node:fs";

let fixed = 0;
const buf = Buffer.alloc(1500);
for (const iso of fs.readdirSync("data")) {
  for (const kind of ["coats", "flags"]) {
    const dir = `data/${iso}/media/${kind}`;
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".svg")) continue;
      const p = `${dir}/${f}`;
      const fd = fs.openSync(p, "r");
      const n = fs.readSync(fd, buf, 0, 1500, 0);
      fs.closeSync(fd);
      const head = buf.subarray(0, n).toString("utf8");
      const i = head.indexOf("<svg");
      if (i < 0) continue;
      const gt = head.indexOf(">", i);
      const tag = gt > i ? head.slice(i, gt + 1) : "";
      if (/\s1\s*>/.test(tag)) {
        const full = fs.readFileSync(p, "utf8");
        const wm = tag.match(/\bwidth=["']([0-9.]+)(pt)?["']/i);
        const hm = tag.match(/\bheight=["']([0-9.]+)(pt)?["']/i);
        const vb = wm && hm
          ? ` viewBox="0 0 ${Number(wm[1]) * (wm[2] ? 1.25 : 1)} ${Number(hm[1]) * (hm[2] ? 1.25 : 1)}"`
          : "";
        const cleanTag = tag.replace(/\s1\s*>/, `${vb}>`);
        fs.writeFileSync(p, full.slice(0, i) + cleanTag + full.slice(i + tag.length));
        fixed++;
      }
    }
  }
}
console.log(`Fixed ${fixed} SVGs with stray 1> in <1s!`);
