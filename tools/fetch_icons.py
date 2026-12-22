"""Download item icons from robrunwikijp loot page and map them to item names.
Usage: python3 -I fetch_icons.py <loot.html> <icons_dir> <out_map.json>
"""
import html
import json
import os
import re
import sys
import time
import urllib.request

src, icodir, out = sys.argv[1:4]
os.makedirs(icodir, exist_ok=True)
s = open(src, encoding="utf8").read()
rows = re.findall(r"<tr[^>]*>(.*?)</tr>", s, re.S)
SIZE_RE = re.compile(r"(\d)×(\d)")
mapping = []
for r in rows:
    im = re.search(r'src="(/img/items/([^"/]+)\.webp)"', r)
    if not im:
        continue
    cells = [html.unescape(re.sub(r"<[^>]+>", " ", c)).strip() for c in re.findall(r"<td[^>]*>(.*?)</td>", r, re.S)]
    # name is in the first cell that contains a size like 2×1
    namecell = next((c for c in cells if SIZE_RE.search(c)), None)
    if not namecell:
        continue
    namecell = re.sub(r"\s+", " ", namecell)
    namecell = re.sub(r"^\d+\s*", "", namecell)
    state = ""
    if "Loot to sell" in namecell or "Container key" in namecell or "Warehouse key" in namecell:
        state = "full"
    elif "Chargeable item" in namecell:
        state = "empty"
    for t in ("Loot to sell", "Container key", "Chargeable item", "Warehouse key"):
        namecell = namecell.replace(t, "")
    m = SIZE_RE.search(namecell)
    name = namecell[: m.start()].strip()
    if name.startswith("Puzzle"):
        continue
    mapping.append({"name": name, "state": state, "icon": im.group(2), "w": int(m.group(1)), "h": int(m.group(2))})

seen = set()
for e in mapping:
    f = os.path.join(icodir, e["icon"] + ".webp")
    if e["icon"] in seen or os.path.exists(f):
        seen.add(e["icon"]); continue
    seen.add(e["icon"])
    req = urllib.request.Request("https://robrunwikijp.com/img/items/" + e["icon"] + ".webp", headers={"User-Agent": "Mozilla/5.0"})
    try:
        open(f, "wb").write(urllib.request.urlopen(req, timeout=20).read())
    except Exception as ex:
        print("fail", e["icon"], ex, file=sys.stderr)
    time.sleep(0.15)
json.dump(mapping, open(out, "w"), indent=0, ensure_ascii=False)
print(len(mapping), "entries,", len(seen), "icons")
