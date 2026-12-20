import os, re

def main():
    tsv = "quality_overrides.tsv"
    if not os.path.exists(tsv):
        print("No quality_overrides.tsv found, skipping bake.")
        return

    ovs = {}
    with open(tsv, encoding="utf-8") as f:
        for line in f:
            parts = line.rstrip("\r\n").split("\t")
            if len(parts) == 2 and parts[0]:
                ovs[parts[0]] = parts[1]

    if not ovs:
        return

    p = "src/AllPlaces.elm"
    lines = open(p, encoding="utf-8").readlines()
    out, applied = [], 0
    pat = re.compile(
        r'^(\s*,\s*p\s+"([^"]+)".*?\)\s+\()(Just "[^"]+"|Nothing)(\)\s+\()(Just "[^"]+"|Nothing)(\)\s*)$'
    )
    for line in lines:
        m = pat.match(line)
        if m and m.group(2) in ovs:
            q = ovs[m.group(2)]
            loc = "Nothing" if q == "missing" else m.group(3)
            line = f'{m.group(1)}{loc}{m.group(4)}Just "{q}"{m.group(6)}'
            applied += 1
        out.append(line)

    open(p, "w", encoding="utf-8").writelines(out)
    print(f"Baked {applied} override(s) from {tsv} into {p}")

if __name__ == "__main__":
    main()
