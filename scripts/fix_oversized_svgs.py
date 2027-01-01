import shutil
#!/usr/bin/env python3
import json
import pathlib
import re
import subprocess
import xml.etree.ElementTree as ET

MAX_SVG_BYTES = 500 * 1024  # 500 KB threshold
TARGET_PX = "800"

def rasterize_svg(svg_path: pathlib.Path, png_path: pathlib.Path) -> bool:
    tmp_png = svg_path.with_suffix(".tmp.png")
    if tmp_png.exists():
        tmp_png.unlink()

    # 1. Try macOS native sips
    subprocess.run(
        ["sips", "-s", "format", "png", "-Z", TARGET_PX, str(svg_path), "--out", str(tmp_png)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    # 2. Fallback to rsvg-convert (librsvg) if installed
    if shutil.which("rsvg-convert") and not (tmp_png.exists() and tmp_png.stat().st_size > 0):
        subprocess.run(
            ["rsvg-convert", "-w", TARGET_PX, "-h", TARGET_PX, "--keep-aspect-ratio", str(svg_path), "-o", str(tmp_png)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    # 3. Fallback to macOS QuickLook (qlmanage)
    if not (tmp_png.exists() and tmp_png.stat().st_size > 0):
        subprocess.run(
            ["qlmanage", "-t", "-s", TARGET_PX, "-o", str(svg_path.parent), str(svg_path)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        ql_out = svg_path.parent / f"{svg_path.name}.png"
        if ql_out.exists() and ql_out.stat().st_size > 0:
            ql_out.replace(tmp_png)

    if tmp_png.exists() and tmp_png.stat().st_size > 0:
        tmp_png.replace(png_path)
        return True

    if tmp_png.exists():
        tmp_png.unlink()
    return False

def check_and_repair_svg_header(svg_path: pathlib.Path) -> bool:
    try:
        raw = svg_path.read_text(encoding="utf-8", errors="replace")
        match = re.search(r"<svg\b[^>]*>", raw, flags=re.IGNORECASE | re.DOTALL)
        if not match:
            return False

        svg_tag = match.group(0)
        has_viewbox = re.search(r'\bviewBox\s*=', svg_tag, flags=re.IGNORECASE)
        w_match = re.search(r'\bwidth\s*=\s*["\']([0-9.]+)', svg_tag, flags=re.IGNORECASE)
        h_match = re.search(r'\bheight\s*=\s*["\']([0-9.]+)', svg_tag, flags=re.IGNORECASE)

        if not has_viewbox and w_match and h_match:
            w, h = w_match.group(1), h_match.group(1)
            if float(w) > 0 and float(h) > 0:
                repaired_tag = svg_tag[:-1] + f' viewBox="0 0 {w} {h}">'
                svg_path.write_text(raw[:match.start()] + repaired_tag + raw[match.end():], encoding="utf-8")
                return True
            return False

        ET.fromstring(raw)
        return bool(has_viewbox or (w_match and h_match))
    except Exception:
        return False

def main():
    replacements = {}
    filename_replacements = {}

    for svg_path in sorted(pathlib.Path("data").rglob("*.svg")):
        size = svg_path.stat().st_size
        is_oversized = size > MAX_SVG_BYTES
        is_valid = check_and_repair_svg_header(svg_path)

        if is_oversized or not is_valid:
            reason = f"{size / 1024:.0f} KB" if is_oversized else "invalid/blank SVG XML"
            png_path = svg_path.with_suffix(".png")
            if rasterize_svg(svg_path, png_path):
                old_rel = svg_path.as_posix()
                new_rel = png_path.as_posix()
                replacements[old_rel] = new_rel
                iso = svg_path.parts[1]
                filename_replacements[(iso, svg_path.name)] = png_path.name
                svg_path.unlink()
                print(f"[RASTERIZED] {old_rel} ({reason}) -> {new_rel} ({png_path.stat().st_size / 1024:.0f} KB)")
            else:
                print(f"[WARNING] Failed to rasterize {svg_path} ({reason})")

    if not replacements:
        print("No oversized or broken SVGs needed conversion.")
        return

    index_path = pathlib.Path("countries/index.json")
    if index_path.exists():
        countries = json.loads(index_path.read_text(encoding="utf-8"))
        updated_countries = 0
        for c in countries:
            for key in ("localCoat", "localFlag"):
                val = c.get(key)
                if val in replacements:
                    c[key] = replacements[val]
                    updated_countries += 1
        if updated_countries:
            index_path.write_text(json.dumps(countries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"Updated {updated_countries} entries in countries/index.json")

    for pf in sorted(pathlib.Path("data").glob("*/places.json")):
        iso = pf.parent.name
        places = json.loads(pf.read_text(encoding="utf-8"))
        changed = False
        for pl in places:
            lp = pl.get("localPath")
            if lp in replacements:
                pl["localPath"] = replacements[lp]
                changed = True
            for alt in pl.get("alternatives") or []:
                af = alt.get("file")
                if (iso, af) in filename_replacements:
                    alt["file"] = filename_replacements[(iso, af)]
                    changed = True
        if changed:
            pf.write_text(json.dumps(places, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"Updated references in {pf}")

if __name__ == "__main__":
    main()
