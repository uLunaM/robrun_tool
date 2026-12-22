"""Build the GitHub Pages site (multi-file) from the build/ sources.
Usage: python3 -I build_site.py <build_dir> <site_dir>
Output layout:
  index.html, 404.html, .nojekyll, site.webmanifest, robots.txt
  assets/css/style.css
  assets/js/{items,data,icons,app,scan}.js
  assets/img/{favicon.svg,og.png}
"""
import json
import os
import re
import shutil
import sys

d, site = sys.argv[1], sys.argv[2]
read = lambda f: open(os.path.join(d, f), encoding="utf8").read()


def write(rel, text):
    p = os.path.join(site, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf8").write(text)


html = read("app.html")
# 1) CSS out to its own file
m = re.search(r"<style>(.*?)</style>", html, re.S)
write("assets/css/style.css", m.group(1).strip() + "\n")
html = html[: m.start()] + '<link rel="stylesheet" href="assets/css/style.css?v={V}">' + html[m.end():]

# 2) JS out to files (plain scripts, no fetch, so the site also works opened from disk)
items = json.load(open(os.path.join(d, "items.json"), encoding="utf8"))
write("assets/js/items.js", "window.RR=window.RR||{};RR.items=" + json.dumps(items, ensure_ascii=False, separators=(",", ":")) + ";\n")
write("assets/js/data.js", read("data.js"))
write("assets/js/icons.js", "RR.icons=" + read("icons.json") + ";\n")
write("assets/js/app.js", read("app.js"))
write("assets/js/scan.js", read("scan.js"))
for ph, name in [("/*ITEMS*/", "items"), ("/*DATA*/", "data"), ("/*ICONS*/", "icons"), ("/*APP*/", "app"), ("/*SCAN*/", "scan")]:
    tag = "<script>" + ph + "</script>"
    assert html.count(tag) == 1, ph
    html = html.replace(tag, f'<script src="assets/js/{name}.js?v={{V}}"></script>')

# 3) head: SEO / social / icons
head_extra = """<meta name="description" content="Free ROB RUN fan tool: inventory valuator with Notoriety sell values, screenshot scanner, heist requirements, item locations, keys, buildings and guides for Looty Bay.">
<meta name="theme-color" content="#0e0e0c">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:title" content="ROB RUN Crew Sheet">
<meta property="og:description" content="Value your haul, scan inventory screenshots, and plan every heist in Looty Bay.">
<meta property="og:image" content="assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
"""
html = html.replace("<link rel=\"preconnect\"", head_extra + "<link rel=\"preconnect\"", 1)
V = os.environ.get("SITE_VERSION", "1")
html = html.replace("{V}", V)
write("index.html", html)

# 4) extras
write("404.html", """<!doctype html><meta charset="utf-8"><title>ROB RUN Crew Sheet</title>
<meta http-equiv="refresh" content="0; url=./"><script>location.replace('./' + location.hash)</script>
<p>Redirecting to <a href="./">ROB RUN Crew Sheet</a>…</p>
""")
write(".nojekyll", "")
write("robots.txt", "User-agent: *\nAllow: /\n")
write("site.webmanifest", json.dumps({
    "name": "ROB RUN Crew Sheet", "short_name": "Crew Sheet", "start_url": "./", "display": "standalone",
    "background_color": "#0e0e0c", "theme_color": "#0e0e0c",
    "icons": [{"src": "assets/img/favicon.svg", "sizes": "any", "type": "image/svg+xml"}],
}, indent=2))
write("assets/img/favicon.svg", """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="12" fill="#0e0e0c"/>
<rect x="10" y="22" width="44" height="28" rx="4" fill="none" stroke="#ff7a1a" stroke-width="5"/>
<path d="M24 22v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#ece8df" stroke-width="5"/>
<text x="32" y="44" font-family="Arial Black,Arial,sans-serif" font-size="16" font-weight="900" text-anchor="middle" fill="#ece8df">$</text>
</svg>
""")
og = os.path.join(d, "og.png")
if os.path.exists(og):
    os.makedirs(os.path.join(site, "assets/img"), exist_ok=True)
    shutil.copy(og, os.path.join(site, "assets/img/og.png"))
total = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(site) for f in fs)
print("site ->", site, total // 1024, "KB")
