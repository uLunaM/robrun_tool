// Screenshot scanner: matches inventory grid cells against bundled item icons, reads stack counts with OCR.
(() => {
"use strict";
const A = window.RRAPP;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PX = 20;            // sample pixels per cell side
const MARGIN = 0.08;      // icon padding inside its footprint
let EMPTY_T = 4;          // cell edge energy below this = empty slot

// ---------- item labels / datalist ----------
const LABEL2ID = new Map();
const opts = [];
for (const it of A.CAT) { const l = A.label(it); if (!LABEL2ID.has(l)) { LABEL2ID.set(l, it.id); opts.push(`<option value="${esc(l)}">`); } }
$("#allItems").innerHTML = opts.join("");
const ICON_OF = new Map(); // item id -> icon src
RR.icons.forEach(ic => ic.ids.forEach(id => { if (!ICON_OF.has(id)) ICON_OF.set(id, ic.src); }));
const iconFor = id => ICON_OF.get(id) || (A.BY.get(id) && ICON_OF.get(A.BY.get(id).name)) || "";

// ---------- state ----------
let img = null;            // HTMLImageElement / canvas of the screenshot
let src = null;            // full-res canvas
let rect = null;           // {x,y,w,h} in source pixels
let results = [];          // [{cells:[..], ids:[...], id, q, check, thumb, score}]
const cv = $("#scv"), cx = cv.getContext("2d");

// ---------- loading the screenshot ----------
const drop = $("#drop"), file = $("#file");
drop.onclick = () => file.click();
drop.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file.click(); } };
file.onchange = () => file.files[0] && loadFile(file.files[0]);
["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", e => { const f = [...(e.dataTransfer.files || [])].find(f => f.type.startsWith("image/")); if (f) loadFile(f); });
document.addEventListener("paste", e => {
  if (!$("#v-scan").classList.contains("on")) return;
  const f = [...(e.clipboardData.files || [])].find(f => f.type.startsWith("image/"));
  if (f) { e.preventDefault(); loadFile(f); }
});
function loadFile(f) {
  const url = URL.createObjectURL(f);
  const im = new Image();
  im.onload = () => {
    img = im; src = document.createElement("canvas"); src.width = im.naturalWidth; src.height = im.naturalHeight;
    src.getContext("2d", { willReadFrequently: true }).drawImage(im, 0, 0);
    cv.width = src.width; cv.height = src.height;
    $("#stageHint").style.display = "none";
    rect = null; results = []; $("#scanOut").style.display = "none";
    $("#scanBtn").disabled = false; $("#wholeBtn").disabled = false;
    status("Now drag a box around the item grid, or use the whole image if you cropped it to the grid.");
    draw(); URL.revokeObjectURL(url);
  };
  im.src = url;
}
const status = t => { $("#scanStatus").textContent = t; };

// ---------- grid selection ----------
const cols = () => Math.max(1, +$("#gCols").value || 6);
function rows() {
  if ($("#gAuto").checked && rect) { const r = Math.max(1, Math.round(rect.h / (rect.w / cols()))); $("#gRows").value = r; return r; }
  return Math.max(1, +$("#gRows").value || 1);
}
["gCols", "gRows", "gAuto"].forEach(id => $("#" + id).addEventListener("input", () => { if (id === "gRows") $("#gAuto").checked = false; draw(); }));
$("#wholeBtn").onclick = () => { if (!src) return; rect = { x: 0, y: 0, w: src.width, h: src.height }; draw(); };
function toSrc(e) { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * src.width / b.width, y: (e.clientY - b.top) * src.height / b.height }; }
let dragFrom = null;
cv.tabIndex = 0;
cv.addEventListener("pointerdown", e => { if (!src) return; dragFrom = toSrc(e); cv.setPointerCapture(e.pointerId); rect = { x: dragFrom.x, y: dragFrom.y, w: 1, h: 1 }; });
cv.addEventListener("pointermove", e => {
  if (!dragFrom) return; const p = toSrc(e);
  rect = { x: Math.min(p.x, dragFrom.x), y: Math.min(p.y, dragFrom.y), w: Math.abs(p.x - dragFrom.x), h: Math.abs(p.y - dragFrom.y) }; draw();
});
cv.addEventListener("pointerup", () => { dragFrom = null; if (rect && (rect.w < 8 || rect.h < 8)) rect = null; draw(); });
cv.addEventListener("keydown", e => {
  if (!rect || !e.key.startsWith("Arrow")) return; e.preventDefault();
  const d = e.altKey ? 5 : 1, dx = e.key === "ArrowLeft" ? -d : e.key === "ArrowRight" ? d : 0, dy = e.key === "ArrowUp" ? -d : e.key === "ArrowDown" ? d : 0;
  if (e.shiftKey) { rect.w = Math.max(8, rect.w + dx); rect.h = Math.max(8, rect.h + dy); } else { rect.x += dx; rect.y += dy; }
  draw();
});
function draw() {
  if (!src) return;
  cx.drawImage(src, 0, 0);
  if (!rect) return;
  const C = cols(), R = rows(), cw = rect.w / C, ch = rect.h / R;
  cx.fillStyle = "rgba(0,0,0,.55)";
  cx.fillRect(0, 0, src.width, rect.y); cx.fillRect(0, rect.y + rect.h, src.width, src.height - rect.y - rect.h);
  cx.fillRect(0, rect.y, rect.x, rect.h); cx.fillRect(rect.x + rect.w, rect.y, src.width - rect.x - rect.w, rect.h);
  const lw = Math.max(1, src.width / 900);
  cx.lineWidth = lw; cx.strokeStyle = "rgba(255,122,26,.9)";
  for (let i = 0; i <= C; i++) { cx.beginPath(); cx.moveTo(rect.x + i * cw, rect.y); cx.lineTo(rect.x + i * cw, rect.y + rect.h); cx.stroke(); }
  for (let j = 0; j <= R; j++) { cx.beginPath(); cx.moveTo(rect.x, rect.y + j * ch); cx.lineTo(rect.x + rect.w, rect.y + j * ch); cx.stroke(); }
  // mark results
  results.forEach((r, k) => {
    const [c0, r0] = r.anchor, it = A.BY.get(r.id);
    const fw = r.fw, fh = r.fh;
    cx.lineWidth = lw * 3; cx.strokeStyle = r.check ? "rgba(230,180,60,.95)" : "rgba(124,196,127,.95)";
    cx.strokeRect(rect.x + c0 * cw + lw * 2, rect.y + r0 * ch + lw * 2, fw * cw - lw * 4, fh * ch - lw * 4);
    cx.fillStyle = "rgba(0,0,0,.75)"; const fs = Math.max(10, ch * 0.2); cx.font = `600 ${fs}px IBM Plex Sans, sans-serif`;
    const tag = String(k + 1); const tw = cx.measureText(tag).width + fs * 0.5;
    cx.fillRect(rect.x + c0 * cw + lw * 3, rect.y + r0 * ch + lw * 3, tw, fs * 1.25);
    cx.fillStyle = "#fff"; cx.fillText(tag, rect.x + c0 * cw + lw * 3 + fs * 0.25, rect.y + r0 * ch + lw * 3 + fs);
  });
}

// ---------- templates ----------
let TPL = null;
async function loadTemplates() {
  if (TPL) return TPL;
  status("Loading item icons…");
  const out = [];
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
  for (const ic of RR.icons) {
    const im = new Image(); im.src = ic.src;
    try { await im.decode(); } catch (e) { continue; }
    const W = ic.w * PX, H = ic.h * PX; c.width = W; c.height = H; g.clearRect(0, 0, W, H);
    const bw = W * (1 - 2 * MARGIN), bh = H * (1 - 2 * MARGIN), s = Math.min(bw / im.width, bh / im.height);
    const dw = im.width * s, dh = im.height * s;
    g.imageSmoothingQuality = "high";
    g.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
    const d = g.getImageData(0, 0, W, H).data, n = W * H;
    const rgb = new Float32Array(n * 3), a = new Float32Array(n);
    let fgN = 0, fgSum = 0;
    for (let i = 0; i < n; i++) { const al = d[i * 4 + 3] / 255; a[i] = al; rgb[i * 3] = d[i * 4]; rgb[i * 3 + 1] = d[i * 4 + 1]; rgb[i * 3 + 2] = d[i * 4 + 2]; if (al > .5) { fgN++; fgSum += (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3; } }
    // alpha coverage per cell of the footprint
    const cov = [];
    for (let cy = 0; cy < ic.h; cy++) for (let cx2 = 0; cx2 < ic.w; cx2++) {
      let s2 = 0; for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) s2 += a[(cy * PX + y) * W + cx2 * PX + x];
      cov.push(s2 / (PX * PX));
    }
    out.push({ ic, W, H, rgb, a, cov, fgMean: fgN ? fgSum / fgN : 0, fgN });
  }
  TPL = out; return out;
}

// ---------- scanning ----------
$("#scanBtn").onclick = async () => {
  if (!src) return;
  if (!rect) { rect = { x: 0, y: 0, w: src.width, h: src.height }; }
  $("#scanBtn").disabled = true;
  try { await scan(); } catch (e) { console.error(e); status("Scan failed: " + e.message); }
  $("#scanBtn").disabled = false;
};

async function scan() {
  const tpls = await loadTemplates();
  const C = cols(), R = rows();
  status(`Matching ${C}×${R} cells against ${tpls.length} icons…`);
  await new Promise(r => setTimeout(r, 20));
  // sample the grid at PX per cell
  const GW = C * PX, GH = R * PX;
  const gc = document.createElement("canvas"); gc.width = GW; gc.height = GH;
  const gg = gc.getContext("2d", { willReadFrequently: true }); gg.imageSmoothingQuality = "high";
  gg.drawImage(src, rect.x, rect.y, rect.w, rect.h, 0, 0, GW, GH);
  const D = gg.getImageData(0, 0, GW, GH).data;
  const px = (x, y, k) => D[(y * GW + x) * 4 + k];
  // per-cell busyness = edge energy inside the cell (icons have edges, empty slots are flat)
  const L = (x, y) => (px(x, y, 0) + px(x, y, 1) + px(x, y, 2)) / 3;
  const busy = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const x0 = c * PX, y0 = r * PX; let s = 0, n = 0;
    for (let y = 3; y < PX - 4; y++) for (let x = 3; x < PX - 4; x++) { s += Math.abs(L(x0 + x + 1, y0 + y) - L(x0 + x, y0 + y)) + Math.abs(L(x0 + x, y0 + y + 1) - L(x0 + x, y0 + y)); n++; }
    busy.push(s / n);
  }
  const empty = busy.map(b => b < EMPTY_T);
  // fallback background: average colour of empty cells (or the whole grid)
  let gb = [0, 0, 0], gn = 0;
  for (let i = 0; i < busy.length; i++) if (empty[i]) { const c = i % C, r = (i / C) | 0; for (let y = 4; y < PX - 4; y++) for (let x = 4; x < PX - 4; x++) { gb[0] += px(c * PX + x, r * PX + y, 0); gb[1] += px(c * PX + x, r * PX + y, 1); gb[2] += px(c * PX + x, r * PX + y, 2); gn++; } }
  gb = gn ? gb.map(v => v / gn) : [30, 30, 30];
  const claimed = new Array(C * R).fill(false);
  const found = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const i0 = r * C + c;
    if (claimed[i0] || empty[i0]) continue;
    const cands = [];
    for (const t of tpls) {
      const fw = t.ic.w, fh = t.ic.h;
      if (c + fw > C || r + fh > R) continue;
      let ok = true, pen = 0;
      for (let y = 0; y < fh && ok; y++) for (let x = 0; x < fw; x++) {
        const ci = (r + y) * C + c + x; if (claimed[ci]) { ok = false; break; }
        const cv2 = t.cov[y * fw + x];
        if (empty[ci] && cv2 > 0.12) pen += 18;
        if (!empty[ci] && cv2 < 0.03) pen += 14;
      }
      if (!ok) continue;
      // background = mean of the region where this icon would be transparent (handles rarity-tinted slots)
      const X0 = c * PX, Y0 = r * PX, W = t.W, H = t.H;
      let b0 = 0, b1 = 0, b2 = 0, nb = 0;
      for (let y = 1; y < H - 1; y++) {
        const row = ((Y0 + y) * GW + X0) * 4;
        for (let x = 1; x < W - 1; x++) { if (t.a[y * W + x] < 0.03) { const q = row + x * 4; b0 += D[q]; b1 += D[q + 1]; b2 += D[q + 2]; nb++; } }
      }
      if (nb > W * H * 0.05) { b0 /= nb; b1 /= nb; b2 /= nb; } else { [b0, b1, b2] = gb; }
      let eAll = 0, eFg = 0, nFg = 0, rFgSum = 0;
      for (let y = 0; y < H; y++) {
        const row = ((Y0 + y) * GW + X0) * 4;
        for (let x = 0; x < W; x++) {
          const i = y * W + x, al = t.a[i], q = row + x * 4;
          const p0 = t.rgb[i * 3] * al + b0 * (1 - al), p1 = t.rgb[i * 3 + 1] * al + b1 * (1 - al), p2 = t.rgb[i * 3 + 2] * al + b2 * (1 - al);
          const d = (Math.abs(D[q] - p0) + Math.abs(D[q + 1] - p1) + Math.abs(D[q + 2] - p2)) / 3;
          eAll += d;
          if (al > .5) { eFg += d; nFg++; rFgSum += (D[q] + D[q + 1] + D[q + 2]) / 3; }
        }
      }
      eAll /= W * H; eFg = nFg ? eFg / nFg : 255;
      // brightness-compensated foreground error (in-game lighting/tint)
      const shift = nFg ? Math.abs(rFgSum / nFg - t.fgMean) : 0;
      const score = 0.45 * eAll + 0.55 * Math.max(0, eFg - 0.5 * shift) + pen;
      cands.push({ t, score });
    }
    if (!cands.length) continue;
    cands.sort((a, b) => a.score - b.score);
    const best = cands[0];
    const alts = []; const seen = new Set();
    for (const cd of cands) { for (const id of cd.t.ic.ids) { if (!seen.has(id) && A.BY.has(id)) { seen.add(id); alts.push(id); } } if (alts.length >= 6) break; }
    const fw = best.t.ic.w, fh = best.t.ic.h;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) claimed[(r + y) * C + c + x] = true;
    const second = cands.find(cd => cd.t.ic.ids[0] !== best.t.ic.ids[0]);
    const ids = best.t.ic.ids.filter(id => A.BY.has(id));
    // prefer the empty (cheaper) variant of fill items until the user confirms
    const id = ids.find(x => x.endsWith("|empty")) || ids[0];
    const check = best.score > 34 || (second && second.score / best.score < 1.1) || ids.length > 1;
    found.push({ anchor: [c, r], fw, fh, ids, alts, id, q: 1, check, score: best.score });
  }
  // thumbnails from the full-res screenshot
  const cw = rect.w / C, ch = rect.h / R;
  for (const f of found) {
    const tc = document.createElement("canvas"); const sx = rect.x + f.anchor[0] * cw, sy = rect.y + f.anchor[1] * ch, sw = f.fw * cw, sh = f.fh * ch;
    const k = Math.min(1, 96 / sw, 64 / sh); tc.width = Math.max(1, sw * k); tc.height = Math.max(1, sh * k);
    tc.getContext("2d").drawImage(src, sx, sy, sw, sh, 0, 0, tc.width, tc.height);
    f.thumb = tc.toDataURL("image/png"); f.box = [sx, sy, sw, sh];
  }
  results = found;
  window.RRSCAN.lastBusy = busy;
  draw(); renderResults();
  status(`Found ${found.length} item${found.length === 1 ? "" : "s"} in ${C * R} cells (${empty.filter(Boolean).length} empty).` + ($("#ocrOn").checked ? " Reading stack counts…" : ""));
  if ($("#ocrOn").checked) await readCounts();
}

// ---------- OCR for stack counts ----------
let worker = null, ocrFailed = false;
function loadScript(u) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = u; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
async function getWorker() {
  if (worker || ocrFailed) return worker;
  try {
    if (!window.Tesseract) await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js");
    worker = await Tesseract.createWorker("eng");
    await worker.setParameters({ tessedit_char_whitelist: "0123456789xX,", tessedit_pageseg_mode: "7" });
  } catch (e) { console.warn(e); ocrFailed = true; worker = null; }
  return worker;
}
function stripCanvas(box, part) {
  const [sx, sy, sw, sh] = box;
  // part: "br" bottom-right, "b" bottom row, "tr" top-right
  const y = part[0] === "b" ? sy + sh * 0.6 : sy, h = sh * 0.4;
  const x = part === "b" ? sx + sw * 0.04 : sx + sw * 0.42, w = part === "b" ? sw * 0.94 : sw * 0.56;
  const scale = Math.max(3, 90 / h), PAD = 24;
  const c = document.createElement("canvas"); c.width = Math.round(w * scale) + PAD * 2; c.height = Math.round(h * scale) + PAD * 2;
  const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high";
  g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(src, x, y, w, h, PAD, PAD, c.width - PAD * 2, c.height - PAD * 2);
  const d = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const l = Math.min(d.data[i], d.data[i + 1], d.data[i + 2]); // white text has all channels high
    const v = l > 160 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0); return c;
}
async function readCounts() {
  const w = await getWorker();
  if (!w) { status($("#scanStatus").textContent.replace(" Reading stack counts…", "") + " Couldn't load OCR (offline?), so quantities are set to 1. Edit them below."); return; }
  let read = 0;
  for (const f of results) {
    const it = A.BY.get(f.id); if (!it || it.stack <= 1) continue;
    let n = 0;
    const readPart = async part => {
      const strip = stripCanvas(f.box, part);
      for (const psm of ["7", "10"]) { // text line, then single character (lone digits)
        await w.setParameters({ tessedit_pageseg_mode: psm });
        const { data } = await w.recognize(strip);
        const nums = (data.text.match(/\d[\d,]*/g) || []).map(s => +s.replace(/,/g, "")).filter(v => v >= 1 && v <= it.stack);
        if (nums.length) return Math.max(...nums);
      }
      return 0;
    };
    // bottom-right is cleanest; the full bottom row catches long numbers the right-hand crop cuts off
    const br = await readPart("br"), b = await readPart("b");
    n = br && b ? (String(b).endsWith(String(br)) ? b : br) : (br || b);
    if (!n) n = await readPart("tr");
    if (n) { f.q = n; read++; f.ocr = true; } else f.check = true;
  }
  renderResults();
  status(`Found ${results.length} items. Read ${read} stack count${read === 1 ? "" : "s"}. Check the quantities marked "check".`);
}

// ---------- results UI ----------
function renderResults() {
  $("#scanOut").style.display = results.length ? "" : "none";
  const tb = $("#scanT tbody");
  tb.innerHTML = results.map((f, k) => {
    const it = A.BY.get(f.id);
    const v = it ? A.value(it, f.q) : 0;
    const altH = f.alts.filter(id => id !== f.id).slice(0, 4).map(id => `<button class="alt" data-k="${k}" data-id="${esc(id)}"><img src="${iconFor(id)}" alt="">${esc(A.label(A.BY.get(id)))}</button>`).join("");
    const tog = f.ids.length > 1 ? `<div class="st-tog">${f.ids.map(id => `<label style="margin-right:8px;cursor:pointer"><input type="radio" name="st${k}" data-k="${k}" data-id="${esc(id)}" ${id === f.id ? "checked" : ""}> ${esc(A.BY.get(id).state || "normal")}</label>`).join("")}</div>` : "";
    return `<tr>
      <td><span class="sub num">#${k + 1}</span><img class="thumb" src="${f.thumb}" alt="crop"></td>
      <td><div class="mt"><img src="${iconFor(f.id)}" alt=""><input list="allItems" data-k="${k}" value="${esc(it ? A.label(it) : "")}" aria-label="Item"></div>${tog}
        ${f.check ? '<span class="tag empty" style="margin:4px 0 0">check</span>' : ""}</td>
      <td>${altH}</td>
      <td class="r"><input class="num" type="number" min="1" value="${f.q}" data-qk="${k}" style="width:84px;background:var(--bg);border:1px solid var(--line2);border-radius:3px;padding:5px 6px;text-align:right;min-height:32px">${it && it.stack > 1 ? `<div class="sub">max ${it.stack.toLocaleString()}/cell</div>` : ""}</td>
      <td class="r num"><b>${A.fmt(v)}</b></td>
      <td><button class="x" data-del="${k}" aria-label="Remove">×</button></td></tr>`;
  }).join("");
  const lines = results.filter(f => A.BY.has(f.id)).map(f => ({ id: f.id, q: f.q }));
  let fence = 0, cash = 0;
  for (const l of lines) { const it = A.BY.get(l.id); if (A.isCash(it)) cash += l.q; else fence += A.value(it, l.q); }
  $("#sFence").textContent = A.fmt(fence); $("#sCash").textContent = A.fmt(cash);
  $("#sCount").textContent = results.length; $("#sAll").textContent = A.fmt(fence + cash);
  A.renderNoto($("#sNotoTbl"), lines);
}
const tb = $("#scanT tbody");
tb.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.qk != null) { results[+t.dataset.qk].q = Math.max(1, Math.floor(+t.value || 1)); renderResults(); }
  else if (t.list && t.dataset.k != null) {
    const id = LABEL2ID.get(t.value.trim());
    if (id) { const f = results[+t.dataset.k]; f.id = id; f.check = false; renderResults(); draw(); }
    else { A.toast("Pick an item from the list"); }
  } else if (t.type === "radio") { const f = results[+t.dataset.k]; f.id = t.dataset.id; f.check = false; renderResults(); draw(); }
});
tb.addEventListener("click", e => {
  const a = e.target.closest(".alt"); if (a) { const f = results[+a.dataset.k]; f.id = a.dataset.id; f.check = false; renderResults(); draw(); return; }
  const d = e.target.closest("[data-del]"); if (d) { results.splice(+d.dataset.del, 1); renderResults(); draw(); }
});
function sendToValuator(replace) {
  if (replace) A.S.inv.length = 0;
  for (const f of results) {
    if (!A.BY.has(f.id)) continue;
    const r = A.S.inv.find(r => r.id === f.id);
    if (r) r.q += f.q; else A.S.inv.push({ id: f.id, q: f.q });
  }
  A.save(); A.render(); A.go("val"); A.toast(`${results.length} items ${replace ? "loaded into" : "added to"} the valuator`);
}
$("#toVal").onclick = () => sendToValuator(false);
$("#replVal").onclick = () => { if (!A.S.inv.length || confirm("Replace everything in the valuator with the scanned items?")) sendToValuator(true); };

// ---------- Discord hand-off (from the bot's "Scan inventory" command) ----------
// Link format: #scan?w=<worker origin>&d=<sealed blob>. The Worker proxies the Discord image (/img) and posts results back (/share).
let DC = null;
function dcBar(html, err) { const b = $("#dcBar"); b.innerHTML = html; b.hidden = false; b.classList.toggle("err", !!err); }
async function fromDiscord() {
  const h = window.__bootHash || "";
  const m = h.match(/^#scan\?(.*)$/); if (!m) return;
  const p = new URLSearchParams(m[1]);
  const w = p.get("w"), d = p.get("d");
  if (!w || !d || !/^https:\/\//.test(w) && !/^http:\/\/(127\.0\.0\.1|localhost)/.test(w)) return;
  DC = { w: w.replace(/\/$/, ""), d, shared: false };
  dcBar("<b>Discord</b> Loading the screenshot from Discord…");
  try {
    const r = await fetch(`${DC.w}/img?d=${encodeURIComponent(d)}`);
    if (!r.ok) {
      const e = await r.json().catch(() => ({}));
      throw new Error(e.error === "expired" ? "This Discord image link has expired. Run Scan inventory on the message again." : e.error === "bad link" ? "This scan link isn't valid (the bot's key may have changed). Run Scan inventory again." : "Couldn't load the image (" + (e.error || r.status) + ").");
    }
    const blob = await r.blob();
    const name = decodeURIComponent(r.headers.get("x-filename") || "discord.png");
    loadFile(new File([blob], name, { type: blob.type }));
    dcBar(`<b>Discord</b> Screenshot <i>${esc(name)}</i> loaded. Drag a box around the item grid → <b>Scan items</b> → check the matches → <b>Share to Discord</b> (within 15 min).`);
    $("#shareDc").hidden = false;
  } catch (e) { dcBar("<b>Discord</b> " + esc(e.message), true); DC = null; }
}
$("#shareDc").onclick = async () => {
  if (!DC || !results.length) return;
  const items = results.filter(f => A.BY.has(f.id)).map(f => ({ id: f.id, q: f.q }));
  const btn = $("#shareDc"); btn.disabled = true; btn.textContent = "Sharing…";
  try {
    const r = await fetch(`${DC.w}/share`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ d: DC.d, items, noto: A.S.noto }) });
    const e = await r.json().catch(() => ({}));
    if (r.ok && e.ok) { btn.textContent = "Shared ✓"; A.toast("Posted to Discord"); dcBar("<b>Discord</b> Posted to the channel. You can close this tab."); return; }
    if (r.status === 410) { btn.textContent = "Link expired"; dcBar("<b>Discord</b> The 15-minute window to post back has passed. Use <b>Add to valuator → Copy for Discord</b> and paste it instead.", true); return; }
    throw new Error(e.error || ("HTTP " + r.status));
  } catch (err) { btn.disabled = false; btn.textContent = "Share to Discord"; A.toast("Share failed: " + err.message); }
};
fromDiscord();

// test hook
window.RRSCAN = { loadFile, setRect: r => { rect = r; draw(); }, scan, get results() { return results; } };
})();
