# ROB RUN Crew Sheet

A free, unofficial fan tool for **ROB RUN** (Looty Bay):

- **Valuator**: add your bag and trunk, see Fence value, cells used, a "best pack", and what you should keep instead of selling.
- **Sell value at each Notoriety %**: what your inventory pays from +0% to +50%.
- **Scan Screenshot**: drop in an inventory screenshot; items are matched against ~380 item icons and stack counts are read with OCR.
- **Heists**: requirements for the 4 grand heists, barter recipes at Lenny's, and fill-up items.
- **Item Finder / Keys / Buildings / Guides**: where to find things and how to run them.

It's a static site: no server, no accounts, no tracking. Each visitor's inventory is saved in their own browser.

## Put it on GitHub Pages

1. Create a free account at <https://github.com> and click **New repository**. Name it (e.g. `robrun`), set it to **Public**, and click **Create repository**.
2. On the empty repo page, click **uploading an existing file**. Drag in **everything inside this folder**, including the `assets` folder and the `.nojekyll` file. If your file browser hides `.nojekyll`, the site still works without it. Click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, and click **Save**.
4. Wait about a minute and refresh the page. Your link appears at the top: `https://<your-username>.github.io/robrun/`

To update the site, upload the changed files to the repo again (same names overwrite). GitHub redeploys automatically.

### Optional: custom domain
Settings → Pages → *Custom domain*. Enter your domain and add the DNS record GitHub shows you.

## Links you can share
Each tab has its own link:
`…/#val` · `#scan` · `#heist` · `#find` · `#bld` · `#guide`

## Updating the game data (maintainers)
The `tools/` folder holds the scripts and sources that built this site:

- `tools/src/data.js`: hand-written heists, barter, buildings, finds, collections, cargo
- `tools/src/items.json`: 379 items with Fence price, size and stack (parsed from robrunwikijp.com)
- `tools/src/icons.json`: item icon thumbnails used by the scanner
- `tools/src/app.html`, `app.js`, `scan.js`: page and logic

Rebuild after editing (Python 3):
```
python3 tools/build_site.py tools/src .
```

## Credits
Data comes from the community wikis [robrunwikijp.com](https://robrunwikijp.com/en/) (game build 4055), [robrunhelper.tips](https://robrunhelper.tips/) and [robrunwiki.com](https://robrunwiki.com/en/robberies/), collected in December 2026. Prices are Fence base values and change with patches. ROB RUN, its names and item icons belong to Kefir. This project is not affiliated with Kefir.
