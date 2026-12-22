"""Make small webp thumbnails (data URIs) for every item icon, fitted to the item's cell footprint.
Usage: python3 -I gen_icons.py <icon_map.json> <icons_dir> <out icons.json>
Output: [{"icon": key, "w": cells, "h": cells, "ids": [item ids], "src": dataURI}]
"""
import base64
import io
import json
import os
import sys

from PIL import Image

mp, icodir, out = sys.argv[1:4]
CELL = 32
entries = json.load(open(mp, encoding="utf8"))
by = {}
for e in entries:
    k = e["icon"]
    rec = by.setdefault(k, {"icon": k, "w": e["w"], "h": e["h"], "ids": []})
    iid = e["name"] + ("|" + e["state"] if e["state"] else "")
    if iid not in rec["ids"]:
        rec["ids"].append(iid)
res = []
for k, rec in by.items():
    f = os.path.join(icodir, k + ".webp")
    if not os.path.exists(f):
        continue
    im = Image.open(f).convert("RGBA")
    bb = im.getchannel("A").getbbox()
    if bb:
        im = im.crop(bb)
    im.thumbnail((rec["w"] * CELL, rec["h"] * CELL), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=82, method=6)
    rec["src"] = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()
    res.append(rec)
json.dump(res, open(out, "w"), separators=(",", ":"))
print(len(res), "icons,", sum(len(r["src"]) for r in res) // 1024, "KB")
