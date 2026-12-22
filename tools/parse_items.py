"""Parse robrunwikijp loot-per-cell text dump into items.json.
Usage: python3 -I parse_items.py <loot.txt> <out.json>
"""
import json
import re
import sys

src, out = sys.argv[1], sys.argv[2]
lines = open(src, encoding="utf8").read().splitlines()

TAGS = ["Loot to sell", "Container key", "Chargeable item", "Warehouse key"]
SIZE_RE = re.compile(r"(\d)×(\d)(?: · stacks to ([\d,]+))?$")
money = lambda s: int(re.sub(r"[^\d]", "", s) or 0)

items = []
section = None
for ln in lines:
    if ln.startswith("## All loot"):
        section = "loot"; continue
    if ln.startswith("## Weapons and tools per cell"):
        section = "gear"; continue
    if ln.startswith("## How this is counted"):
        section = None
    if not section or not ln.startswith(" | | "):
        continue
    cols = [c.strip() for c in ln.split("|")][2:]
    if section == "loot":
        namecell, each, per, fits, full, found = cols[:6]
        namecell = re.sub(r"^\d+", "", namecell, count=1)
    else:
        namecell, each, per, fits, full = cols[:5]
        found = ""
    if namecell.startswith("Puzzle"):
        continue
    tag = ""
    for t in TAGS:
        if t in namecell:
            tag = t
            namecell = namecell.replace(" " + t, "").replace(t, "")
    m = SIZE_RE.search(namecell)
    if not m:
        print("NO SIZE:", ln, file=sys.stderr); continue
    name = namecell[: m.start()].strip()
    # size dims are single digits; name text is everything before them
    w, h = int(m.group(1)), int(m.group(2))
    stack = int(m.group(3).replace(",", "")) if m.group(3) else 1
    price = 1 if "face value" in each else money(each)
    state = ""
    if tag in ("Loot to sell", "Container key", "Warehouse key"):
        state = "full"
    elif tag == "Chargeable item":
        state = "empty"
    items.append({
        "name": name, "price": price, "w": w, "h": h, "stack": stack,
        "found": found if found != "—" else "", "state": state,
        "section": section,
    })

json.dump(items, open(out, "w"), indent=0, ensure_ascii=False)
print(len(items), "items;", sum(i["section"] == "loot" for i in items), "loot")
