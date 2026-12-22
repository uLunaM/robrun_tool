(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => "$" + Math.round(n).toLocaleString("en-US");
const short = n => n >= 1e6 ? "$" + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + "M" : n >= 1e3 ? "$" + (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, "") + "k" : "$" + Math.round(n);

$("#build").textContent = RR.meta.build;

// ---------------- item catalogue ----------------
const CAT = [];
const BY = new Map();
const add = it => { it.id = it.name + (it.state ? "|" + it.state : ""); if (!BY.has(it.id)) { CAT.push(it); BY.set(it.id, it); } };
RR.items.forEach(add);
RR.cargo.forEach(([name, price, note]) => add({ name, price, w: 0, h: 0, stack: 1, found: note, state: "", section: "cargo", cargo: true }));

const COLL = new Map(); // item -> {tier, crate, set}
for (const [tier, g] of Object.entries(RR.collections)) {
  g.sets.forEach(set => set.forEach(raw => {
    if (/^10×/.test(raw)) return;
    const nm = raw.replace(/^\d+×\s*/, "");
    if (!COLL.has(nm)) COLL.set(nm, { tier, crate: g.crate, set });
  }));
}
const rarity = n => /\(Exotic\)/.test(n) ? "exo" : /\(Legendary\)/.test(n) ? "leg" : /\(Epic\)/.test(n) ? "epic" : /\(Uncommon\)/.test(n) ? "unc" : "";
const isKey = n => /^(Room Key|Safe Key|Keycard|ID Card|Master Key)\b/.test(n);
const isCash = it => it.name === "Cash";
const label = it => it.name + (it.state === "full" ? " · full" : it.state === "empty" ? " · empty" : "");
const cellsFor = (it, q) => it.cargo ? 0 : Math.ceil(q / it.stack) * it.w * it.h;
const perCell = it => it.cargo ? 0 : (it.price * it.stack) / (it.w * it.h);

// ---------------- state ----------------
const KEY = "rr_crewsheet_v1";
let S = { inv: [], noto: 0, bag: 18, pack: false };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
S.inv = (S.inv || []).filter(r => BY.has(r.id) && r.q > 0);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const mult = () => 1 + S.noto / 100;
const qty = id => (S.inv.find(r => r.id === id) || { q: 0 }).q;

function addItem(id, q) {
  q = Math.max(1, Math.floor(q || 1));
  const r = S.inv.find(r => r.id === id);
  if (r) r.q += q; else S.inv.push({ id, q });
  save(); render();
}

// ---------------- tabs ----------------
function go(v) {
  $$("nav.tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.v === v));
  $$("section.view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  if (v === "heist") renderHeists();
  history.replaceState(null, "", "#" + v);
  window.scrollTo(0, 0);
}
$$("nav.tabs button").forEach(b => b.onclick = () => go(b.dataset.v));
document.addEventListener("click", e => { const a = e.target.closest("[data-goto]"); if (a) { e.preventDefault(); go(a.dataset.goto); } });

// ---------------- search ----------------
const q = $("#q"), sugg = $("#sugg");
let hits = [], hi = 0;
function search(term) {
  const toks = term.toLowerCase().split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  const out = [];
  for (const it of CAT) {
    const hay = (label(it) + " " + (it.found || "")).toLowerCase();
    if (!toks.every(t => hay.includes(t))) continue;
    const nm = it.name.toLowerCase();
    let sc = nm.startsWith(toks[0]) ? 0 : nm.includes(toks.join(" ")) ? 1 : 2;
    out.push([sc, -it.price, it]);
  }
  out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return out.slice(0, 40).map(x => x[2]);
}
function showSugg() {
  hits = search(q.value); hi = 0;
  if (!hits.length) { sugg.classList.remove("on"); sugg.innerHTML = q.value ? "" : ""; return; }
  sugg.innerHTML = hits.map((it, i) => `<button type="button" data-i="${i}" class="${i === hi ? "hl" : ""}" role="option">
    <span class="rar ${rarity(it.name)}">${esc(label(it))}${it.cargo ? '<span class="tag trunk">cargo</span>' : ""}</span>
    <span class="meta num">${isCash(it) ? "face value" : fmt(it.price)}${it.cargo ? "" : " · " + it.w + "×" + it.h}</span></button>`).join("");
  sugg.classList.add("on");
}
q.addEventListener("input", showSugg);
q.addEventListener("focus", showSugg);
q.addEventListener("keydown", e => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault(); if (!hits.length) return;
    hi = (hi + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length;
    $$("button", sugg).forEach((b, i) => b.classList.toggle("hl", i === hi));
    $$("button", sugg)[hi].scrollIntoView({ block: "nearest" });
  } else if (e.key === "Enter" && hits[hi]) { pick(hits[hi]); }
  else if (e.key === "Escape") sugg.classList.remove("on");
});
sugg.addEventListener("mousedown", e => { const b = e.target.closest("button"); if (b) { e.preventDefault(); pick(hits[+b.dataset.i]); } });
document.addEventListener("click", e => { if (!e.target.closest(".search-wrap")) sugg.classList.remove("on"); });
function pick(it) {
  let n = +$("#qn").value || 1;
  if (isCash(it) && n < 100) n = Math.max(n, 1);
  addItem(it.id, n); q.value = ""; sugg.classList.remove("on"); $("#qn").value = 1; q.focus();
  toast("Added " + n + " × " + label(it));
}

// quick adds
const QUICK = [["Cash", "Cash", 10000], ["Gold Bar", "Gold Bar", 5], ["Powder", "Powder", 3], ["Costume Jewelry", "Costume Jewelry", 10], ["Brick", "Brick", 15], ["Alcohol", "Alcohol", 5], ["Medications", "Medications", 5], ["Car Parts", "Car Parts", 5], ["Evidence", "Evidence", 1], ["Full Code Tablet", "Code Tablet (Epic)|full", 1], ["Full USB", "USB Hacking Tool (Legendary)|full", 1], ["Lockpick", "Lockpick", 5], ["BIG EGG #53", "BIG EGG #53", 1]];
$("#quick").innerHTML = QUICK.filter(x => BY.has(x[1])).map(([t, id, n]) => `<button class="chip" data-id="${esc(id)}" data-n="${n}">${esc(t)} <span class="sub">+${n.toLocaleString()}</span></button>`).join("");
$("#quick").onclick = e => { const b = e.target.closest("button"); if (b) addItem(b.dataset.id, +b.dataset.n); };

// settings
const noto = $("#noto");
noto.value = S.noto;
noto.oninput = () => { S.noto = +noto.value; save(); render(); };
$("#notoPre").onclick = e => { const b = e.target.closest("button"); if (!b) return; S.noto = +b.dataset.n; noto.value = S.noto; save(); render(); };
$("#bag").onclick = e => { const b = e.target.closest("button"); if (!b) return; S.bag = +b.dataset.c; save(); render(); };
$("#packOn").checked = S.pack;
$("#packOn").onchange = e => { S.pack = e.target.checked; save(); render(); };
$("#clear").onclick = () => { if (S.inv.length && confirm("Clear the whole inventory?")) { S.inv = []; save(); render(); } };

// table edits
$("#inv tbody").addEventListener("change", e => {
  const inp = e.target.closest("input[data-id]"); if (!inp) return;
  const r = S.inv.find(r => r.id === inp.dataset.id); if (!r) return;
  r.q = Math.max(0, Math.floor(+inp.value || 0));
  if (!r.q) S.inv = S.inv.filter(x => x !== r);
  save(); render();
});
$("#inv tbody").addEventListener("click", e => {
  const b = e.target.closest("button[data-del]"); if (!b) return;
  S.inv = S.inv.filter(r => r.id !== b.dataset.del); save(); render();
});

// ---------------- valuation ----------------
function value(it, n) { return isCash(it) ? n : it.price * n * mult(); }

function pack() {
  // split each line into stacks, keep the best $/cell until the bag is full (cells-only, ignores grid shape)
  const stacks = [];
  for (const r of S.inv) {
    const it = BY.get(r.id); if (it.cargo) continue;
    let left = r.q;
    while (left > 0) { const n = Math.min(it.stack, left); left -= n; stacks.push({ id: r.id, n, cells: it.w * it.h, v: value(it, n) }); }
  }
  stacks.sort((a, b) => b.v / b.cells - a.v / a.cells);
  let used = 0; const kept = {}; let leftV = 0;
  for (const s of stacks) {
    if (used + s.cells <= S.bag) { used += s.cells; kept[s.id] = (kept[s.id] || 0) + s.n; }
    else leftV += s.v;
  }
  return { kept, used, leftV };
}

function render() {
  $$("#bag button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.c === S.bag));
  $$("#notoPre button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.n === S.noto));
  $("#notoV").textContent = "+" + S.noto + "%";

  const P = S.pack ? pack() : null;
  let fence = 0, cash = 0, cargo = 0, cells = 0;
  const rows = S.inv.map(r => {
    const it = BY.get(r.id);
    const v = value(it, r.q), c = cellsFor(it, r.q);
    if (it.cargo) cargo += v; else if (isCash(it)) cash += v; else fence += v;
    cells += c;
    return { r, it, v, c };
  });
  // sort by value desc for display
  rows.sort((a, b) => b.v - a.v);
  $("#tFence").textContent = fmt(fence);
  $("#tCash").textContent = fmt(cash);
  $("#tCargo").textContent = fmt(cargo);
  $("#tAll").textContent = fmt(fence + cash + cargo);
  $("#cells").textContent = cells + " / " + S.bag;
  const over = cells > S.bag;
  $("#capBar").classList.toggle("over", over);
  $("#capBar i").style.width = Math.min(100, (cells / S.bag) * 100) + "%";
  $("#cellsNote").textContent = over ? `· ${cells - S.bag} cells over. Use the trunk or tick best pack` : cells ? `· ${S.bag - cells} free` : "";
  $("#packNote").textContent = P ? (P.leftV > 0 ? `Best pack fills ${P.used}/${S.bag} cells and leaves ${fmt(P.leftV)} behind (dimmed rows). Counts cells only; odd shapes can still leave gaps.` : `Everything fits.`) : "";

  $("#invEmpty").style.display = rows.length ? "none" : "";
  $("#inv tbody").innerHTML = rows.map(({ r, it, v, c }) => {
    const tags = [];
    if (isKey(it.name)) tags.push('<span class="tag keep">use it</span>');
    else if (/^(Drill|Glass Cutter|Jammer|Evidence)$/.test(it.name) || (it.state === "full" && /Code Tablet|USB|Deposit Box|Action Camera/.test(it.name))) tags.push('<span class="tag keep">heist</span>');
    if (it.state === "empty") tags.push('<span class="tag empty">empty</span>');
    if (COLL.has(it.name)) tags.push('<span class="tag coll">set</span>');
    if (it.cargo) tags.push('<span class="tag trunk">trunk</span>');
    if (isCash(it)) tags.push('<span class="tag cash">no bonus</span>');
    const kept = P && !it.cargo ? (P.kept[r.id] || 0) : r.q;
    const leftCls = P && !it.cargo && kept < r.q ? "left" : "";
    const pc = it.cargo ? "—" : short(isCash(it) ? perCell(it) : perCell(it) * mult());
    return `<tr class="${leftCls}">
      <td><span class="rar ${rarity(it.name)}">${esc(label(it))}</span>${tags.join("")}
        ${P && leftCls ? `<div class="sub">keep ${kept.toLocaleString()} of ${r.q.toLocaleString()}</div>` : ""}</td>
      <td class="r"><div class="qcell" style="justify-content:flex-end"><input class="num" type="number" min="0" value="${r.q}" data-id="${esc(r.id)}" aria-label="Quantity"></div></td>
      <td class="r num">${isCash(it) ? "—" : fmt(it.price * mult())}</td>
      <td class="r num">${it.cargo ? "—" : c}</td>
      <td class="r num sub">${pc}</td>
      <td class="r num"><b>${fmt(v)}</b></td>
      <td><button class="x" data-del="${esc(r.id)}" aria-label="Remove">×</button></td></tr>`;
  }).join("");

  renderAlerts(cash);
  renderNoto($("#notoTbl"), S.inv);
}

// ---------------- notoriety ladder ----------------
const NOTO_STEPS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
function splitTotals(lines) { // lines: [{id,q}] -> base (unscaled) fence, cargo, cash
  let f = 0, c = 0, k = 0;
  for (const r of lines) { const it = BY.get(r.id); if (!it) continue; if (isCash(it)) k += r.q; else if (it.cargo) c += it.price * r.q; else f += it.price * r.q; }
  return { f, c, k };
}
function renderNoto(tbody, lines) {
  const t = splitTotals(lines), base = t.f + t.c + t.k;
  const steps = NOTO_STEPS.includes(S.noto) ? NOTO_STEPS : [...NOTO_STEPS, S.noto].sort((a, b) => a - b);
  tbody.innerHTML = steps.map(p => {
    const m = 1 + p / 100, tot = (t.f + t.c) * m + t.k;
    return `<tr class="${p === S.noto ? "cur" : ""}"><td class="num">+${p}%${p === 35 ? ' <span class="sub">solo L4</span>' : p === 50 ? ' <span class="sub">max</span>' : p === 0 ? ' <span class="sub">base</span>' : ""}</td>
      <td class="r num">${fmt(t.f * m)}</td><td class="r num">${fmt(t.c * m)}</td><td class="r num">${fmt(t.k)}</td>
      <td class="r num"><b>${fmt(tot)}</b></td><td class="r num sub">${p ? "+" + fmt(tot - base) : "—"}</td></tr>`;
  }).join("");
}

// ---------------- save summary as PNG ----------------
$("#png").onclick = () => {
  if (!S.inv.length) return toast("Inventory is empty");
  const lines = S.inv.map(r => ({ it: BY.get(r.id), q: r.q })).map(x => ({ ...x, v: value(x.it, x.q) })).sort((a, b) => b.v - a.v);
  const t = splitTotals(S.inv);
  const W = 760, rowH = 26, top = 112, listN = Math.min(lines.length, 18);
  const ladder = [0, 10, 20, 30, 35, 40, 50];
  const H = top + listN * rowH + (lines.length > listN ? rowH : 0) + 70 + 40 + ladder.length * 24 + 40;
  const c = document.createElement("canvas"), dpr = 2; c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext("2d"); g.scale(dpr, dpr);
  const css = getComputedStyle(document.documentElement), V = n => css.getPropertyValue(n).trim();
  g.fillStyle = V("--bg"); g.fillRect(0, 0, W, H);
  g.fillStyle = V("--acc"); g.fillRect(0, 0, W, 4);
  g.fillStyle = V("--ink"); g.font = "700 30px 'Barlow Condensed', 'Arial Narrow', sans-serif"; g.fillText("ROB RUN HAUL", 24, 46);
  g.fillStyle = V("--mute"); g.font = "13px 'IBM Plex Sans', sans-serif";
  g.fillText(`Notoriety +${S.noto}% · ${lines.length} item types · Fence base prices, build ${RR.meta.build}`, 24, 70);
  let y = top;
  g.font = "14px 'IBM Plex Sans', sans-serif";
  lines.slice(0, listN).forEach((x, i) => {
    if (i % 2 === 0) { g.fillStyle = V("--s1"); g.fillRect(16, y - 17, W - 32, rowH); }
    const col = { unc: "--r-unc", epic: "--r-epic", leg: "--r-leg", exo: "--r-exo" }[rarity(x.it.name)];
    g.fillStyle = col ? V(col) : V("--ink"); g.textAlign = "left";
    g.fillText(`${x.q.toLocaleString()} × ${label(x.it)}`.slice(0, 64), 24, y);
    g.fillStyle = V("--ink"); g.textAlign = "right"; g.font = "14px 'IBM Plex Mono', monospace"; g.fillText(fmt(x.v), W - 24, y);
    g.font = "14px 'IBM Plex Sans', sans-serif"; y += rowH;
  });
  if (lines.length > listN) { g.fillStyle = V("--mute"); g.textAlign = "left"; g.fillText(`+ ${lines.length - listN} more…`, 24, y); y += rowH; }
  y += 14; g.fillStyle = V("--line2"); g.fillRect(16, y - 10, W - 32, 1);
  const tot = (t.f + t.c) * mult() + t.k;
  g.textAlign = "left"; g.fillStyle = V("--mute"); g.font = "600 12px 'IBM Plex Sans', sans-serif"; g.fillText("TOTAL HAUL", 24, y + 16);
  g.fillStyle = V("--acc"); g.font = "600 30px 'IBM Plex Mono', monospace"; g.textAlign = "right"; g.fillText(fmt(tot), W - 24, y + 30);
  y += 70;
  g.textAlign = "left"; g.fillStyle = V("--mute"); g.font = "600 12px 'IBM Plex Sans', sans-serif"; g.fillText("SELL VALUE BY NOTORIETY BONUS", 24, y); y += 24;
  ladder.forEach(p => {
    const v = (t.f + t.c) * (1 + p / 100) + t.k;
    if (p === S.noto) { g.fillStyle = "#2a1a0e"; g.fillRect(16, y - 16, W - 32, 22); g.fillStyle = V("--acc"); g.fillRect(16, y - 16, 3, 22); }
    g.fillStyle = V("--ink"); g.font = "14px 'IBM Plex Mono', monospace"; g.textAlign = "left"; g.fillText(`+${p}%`, 28, y);
    g.textAlign = "right"; g.fillText(fmt(v), W - 24, y); y += 24;
  });
  g.textAlign = "left"; g.fillStyle = V("--dim"); g.font = "11px 'IBM Plex Sans', sans-serif"; g.fillText("Made with ROB RUN Crew Sheet · unofficial fan tool", 24, H - 16);
  c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "robrun-haul.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("Image saved"); });
};

function renderAlerts(cash) {
  const A = [];
  const ev = qty("Evidence");
  if (ev) A.push([ev >= 20, `<b>Evidence ${ev}/20</b>: 20 trade for the Police armory ID Card. Selling them gets you ${fmt(ev * 4000 * mult())}.`]);
  const ct = qty("Code Tablet (Epic)|full");
  if (ct) A.push([ct >= 3, `<b>Full Code Tablets ${ct}/3</b>: 3 trade for a Glass Cutter (Art Gallery egg, $550k).`]);
  const usb = qty("USB Hacking Tool (Legendary)|full"), cam = qty("Action Camera (Epic)|full") + qty("Action Camera (Legendary)|full");
  if (usb || cam) A.push([usb >= 2 && cam >= 1 && cash >= 50000, `<b>Drill recipe</b>: USB (full) ${usb}/2 · Action Camera (full, purple) ${Math.min(cam, 1)}/1 · cash ${fmt(Math.min(cash, 50000))}/$50,000.`]);
  if (qty("Deposit Box Keys (Legendary)|full")) A.push([true, `<b>Full Deposit Box Keys</b>: sells for only $20k but trades for the bank gold-room ID Card.`]);
  const keys = S.inv.filter(r => isKey(BY.get(r.id).name));
  if (keys.length) {
    const n = keys.reduce((s, r) => s + r.q, 0), v = keys.reduce((s, r) => s + value(BY.get(r.id), r.q), 0);
    A.push([false, `<b>${n} key${n > 1 ? "s" : ""}</b> would only fetch ${fmt(v)}, since the Fence pays 10% of list. The safe or room behind one can hold $100k+. Use them before you sell.`]);
  }
  S.inv.filter(r => BY.get(r.id).state === "empty").forEach(r => {
    const it = BY.get(r.id), full = BY.get(it.name + "|full");
    if (full) A.push([false, `<b>${esc(it.name)} is empty</b>. It sells for ${fmt(it.price * mult())} now and ${fmt(full.price * mult())} once filled.`]);
  });
  // collection sets
  const have = new Set(S.inv.map(r => BY.get(r.id).name));
  const seen = new Set();
  for (const nm of have) {
    const c = COLL.get(nm); if (!c || seen.has(c.set)) continue; seen.add(c.set);
    const need = c.set.map(x => x.replace(/^\d+×\s*/, ""));
    const got = need.filter(x => have.has(x));
    const loose = need.reduce((s, x) => { const it = BY.get(x); return s + (it ? it.price * mult() : 0); }, 0);
    A.push([got.length === need.length, `<b>Collection set ${got.length}/${need.length}</b> (${esc(c.set.join(", "))}): packed it makes a ${short(c.crate)} crate for the Smuggler, vs about ${short(loose)} loose.`]);
  }
  if (S.inv.some(r => BY.get(r.id).name === "Yacht Key")) A.push([true, `<b>Yacht Key</b> opens nothing. It's pure loot, so sell it.`]);
  $("#alerts").innerHTML = A.map(([good, h]) => `<li class="${good ? "good" : ""}">${h}</li>`).join("");
}

// copy for Discord
$("#copy").onclick = () => {
  if (!S.inv.length) return toast("Inventory is empty");
  const lines = S.inv.map(r => ({ it: BY.get(r.id), q: r.q })).map(x => ({ ...x, v: value(x.it, x.q) })).sort((a, b) => b.v - a.v)
    .map(x => `• ${x.q.toLocaleString()} × ${label(x.it)} = ${fmt(x.v)}`);
  let tot = S.inv.reduce((s, r) => s + value(BY.get(r.id), r.q), 0);
  const link = location.protocol.startsWith("http") ? `\n<${shareLink()}>` : "";
  const txt = `**ROB RUN haul** (Notoriety +${S.noto}%)\n${lines.join("\n")}\n**Total: ${fmt(tot)}**${link}`;
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast("Copied. Paste it in Discord"), () => { prompt("Copy this:", txt); });
};

let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 1600); }

// ---------------- heists ----------------
const NEED = {
  "Drill": { id: "Drill", recipe: () => [
    ["Action Camera (full, purple)", qty("Action Camera (Epic)|full") + qty("Action Camera (Legendary)|full"), 1],
    ["USB Hacking Tool (full)", qty("USB Hacking Tool (Legendary)|full"), 2],
    ["Cash", qty("Cash"), 50000, true]] },
  "ID Card (Looty Bay Bank)": { id: "ID Card (Looty Bay Bank)", recipe: () => [["Deposit Box Keys (full)", qty("Deposit Box Keys (Legendary)|full"), 1]] },
  "ID Card (Police Station)": { id: "ID Card (Police Station)", recipe: () => [["Evidence", qty("Evidence"), 20]] },
  "Glass Cutter": { id: "Glass Cutter", recipe: () => [["Code Tablet (full)", qty("Code Tablet (Epic)|full"), 3]] },
  "Jammer": { id: "Jammer", recipe: () => [], note: "Very rare drop. No shop or barter source." },
};
function renderHeists() {
  $("#heists").innerHTML = RR.heists.map(h => {
    const needs = h.needs.map(n => {
      const N = NEED[n], have = qty(N.id) > 0;
      const rec = N.recipe();
      const rh = rec.length ? `<ul class="recipe">${rec.map(([t, h2, need, money]) => `<li class="${h2 >= need ? "ok" : ""}">${esc(t)}: <span class="num">${money ? fmt(Math.min(h2, need)) + " / " + fmt(need) : Math.min(h2, need) + " / " + need}</span></li>`).join("")}</ul>` : N.note ? `<ul class="recipe"><li>${esc(N.note)}</li></ul>` : "";
      return `<div><div class="n ${have ? "have" : ""}"><span><b>${esc(n)}</b></span><span class="st">${have ? "✓ in inventory" : "needed"}</span></div>${rh}</div>`;
    }).join("");
    return `<article class="heist">
      <h3>${esc(h.name)}</h3>
      <div class="where">${esc(h.where)}</div>
      <p class="pay">${esc(h.payout)}</p>
      <div class="find-cat" style="margin-bottom:6px">You need</div>
      <div class="need">${needs}</div>
      <div class="find-cat" style="margin-bottom:6px">Run it</div>
      <ol class="steps">${h.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      <dl class="facts">
        <dt>Crew</dt><dd>${esc(h.crew)}</dd>
        <dt>Alert</dt><dd>${esc(h.alert)}</dd>
        <dt>Bag</dt><dd>${esc(h.bag)}</dd>
        <dt>Police</dt><dd>${esc(h.police)}</dd>
        <dt>Reward</dt><dd>${esc(h.reward)}</dd>
      </dl></article>`;
  }).join("");
}
$("#barterT tbody").innerHTML = RR.barter.map(b => `<tr><td><b>${esc(b.get)}</b></td><td>${b.give.map(esc).join("<br>")}</td><td class="r num">${fmt(b.forfeit)}</td><td class="sub">${esc(b.note)}</td></tr>`).join("");
$("#fillT tbody").innerHTML = RR.fill.map(f => `<tr><td><b>${esc(f.name)}</b></td><td>${esc(f.fill)}</td><td>${esc(f.use)}</td><td class="sub">${esc(f.research)}</td><td class="num">${esc(f.full)}</td></tr>`).join("");

// ---------------- finder ----------------
const cats = ["All", ...new Set(RR.finds.map(f => f.cat))];
let fcat = "All";
$("#fcats").innerHTML = cats.map(c => `<button class="chip" data-c="${c}">${c}</button>`).join("");
$("#fcats").onclick = e => { const b = e.target.closest("button"); if (!b) return; fcat = b.dataset.c; renderFind(); };
$("#fq").oninput = renderFind;
function renderFind() {
  $$("#fcats button").forEach(b => b.style.borderColor = b.dataset.c === fcat ? "var(--acc)" : "");
  const t = $("#fq").value.toLowerCase().trim();
  const rows = RR.finds.filter(f => (fcat === "All" || f.cat === fcat) && (!t || (f.item + " " + f.where + " " + f.how).toLowerCase().includes(t)));
  $("#findT tbody").innerHTML = rows.map(f => `<tr><td><b>${esc(f.item)}</b></td><td>${esc(f.where)}</td><td class="sub">${esc(f.how)}</td><td class="find-cat">${esc(f.cat)}</td></tr>`).join("") || `<tr><td colspan="4" class="sub">No match. Try the Buildings tab or the valuator search, which covers every item.</td></tr>`;
}
renderFind();

// keys
const OPENS = {
  "Room Key (Gas Station, right hidden room)": "Right hidden room, lower floor", "Room Key (Gas Station, left hidden room)": "Left hidden room, lower floor",
  "Room Key (Strip Club)": "VIP room, lower floor (gold)", "Keycard (Grand Hotel)": "Secret storeroom, lower floor", "Keycard (Cottage (house9))": "Locked room, lower floor",
  "Keycard (Police Station)": "Locked room, upper floor", "Keycard (Art Gallery)": "Vault, lower floor", "ID Card (Looty Bay Bank)": "Gold room (bank vault heist)", "ID Card (Police Station)": "Armory (grand heist)",
};
const KEYS = CAT.filter(it => isKey(it.name) && it.name !== "Master Key").sort((a, b) => b.price - a.price);
function renderKeys() {
  const t = $("#kq").value.toLowerCase().trim();
  $("#keyT tbody").innerHTML = KEYS.filter(k => !t || k.name.toLowerCase().includes(t)).map(k => {
    const kind = k.name.split(" (")[0];
    const opens = OPENS[k.name] || (kind === "Safe Key" ? "Safe" : "Locked room");
    const col = kind === "Safe Key" ? "unc" : kind === "Room Key" ? "epic" : kind === "Keycard" ? "leg" : "exo";
    const how = k.name.startsWith("ID Card (Looty") ? "Barter: 1 × Deposit Box Keys (full)" : k.name.startsWith("ID Card (Police") ? "Barter: 20 × Evidence" : kind === "Safe Key" ? "Cabinets, rugs, jewel cases, dead players" : "Safes and containers (often behind a green-key safe)";
    return `<tr><td><span class="rar ${col}">${esc(k.name)}</span></td><td>${esc(opens)}</td><td class="r num">${fmt(k.price)}</td><td class="sub">${esc(how)}</td></tr>`;
  }).join("");
}
$("#kq").oninput = renderKeys; renderKeys();

// ---------------- buildings ----------------
let btier = "All";
$("#btiers").innerHTML = ["All", "Grand", "High", "Mid", "Low"].map(c => `<button class="chip" data-c="${c}">${c}</button>`).join("");
$("#btiers").onclick = e => { const b = e.target.closest("button"); if (!b) return; btier = b.dataset.c; renderBld(); };
$("#bq").oninput = renderBld;
function renderBld() {
  $$("#btiers button").forEach(b => b.style.borderColor = b.dataset.c === btier ? "var(--acc)" : "");
  const t = $("#bq").value.toLowerCase().trim();
  $("#bldT tbody").innerHTML = RR.buildings.filter(b => (btier === "All" || b.tier === btier) && (!t || JSON.stringify(b).toLowerCase().includes(t))).map(b => `<tr>
    <td><b>${esc(b.name)}</b><div class="sub">${esc(b.notes)}</div></td>
    <td>${esc(b.loot)}</td>
    <td>${b.keys.length ? b.keys.map(k => `<div class="rar ${/^Safe/.test(k) ? "unc" : /^Room/.test(k) ? "epic" : /^Keycard/.test(k) ? "leg" : "exo"}" style="font-size:12px">${esc(k)}</div>`).join("") : '<span class="sub">none</span>'}</td>
    <td class="sub">${esc(b.safes)}</td>
    <td class="r num">${b.cams}</td>
    <td>${b.panel ? '<span class="yes">yes</span>' : '<span class="no">no</span>'}</td>
    <td class="r num">${esc(b.value)}</td></tr>`).join("");
}
renderBld();

// ---------------- guides: collections & cargo ----------------
$("#collBox").innerHTML = Object.entries(RR.collections).map(([k, g]) => `<h3 style="font-size:15px;margin:14px 0 6px">${{ top: "Top", mid: "Middle", basic: "Basic" }[k]} sets → <span class="num" style="color:var(--acc)">${fmt(g.crate)}</span> crate</h3>
  <div class="coll-grid">${g.sets.map(s => `<div>${s.map(esc).join(" · ")}</div>`).join("")}</div>`).join("");
$("#cargoT tbody").innerHTML = RR.cargo.map(([n, p, note]) => `<tr><td>${esc(n)}</td><td class="r num">${fmt(p)}</td><td class="sub">${esc(note)}</td></tr>`).join("");

// ---------------- boot ----------------
render();
window.RRAPP = { BY, CAT, S, value, label, rarity, isCash, fmt, short, toast, save, render, renderNoto, go, mult };

// Shared haul links (made by the Discord bot / "Copy link"): #import=<id~qty;id~qty>&n=<notoriety>
function importFromHash() {
  const h = location.hash.slice(1);
  if (!h.startsWith("import=")) return false;
  const p = new URLSearchParams(h);
  const inv = [];
  for (const part of (p.get("import") || "").split(";")) {
    const k = part.lastIndexOf("~"); if (k < 1) continue;
    const id = part.slice(0, k), q = Math.floor(+part.slice(k + 1));
    if (BY.has(id) && q > 0) inv.push({ id, q });
  }
  const n = p.get("n");
  if (inv.length && (!S.inv.length || confirm(`Load the shared haul (${inv.length} item types)? This replaces your current inventory.`))) {
    S.inv = inv;
    if (n !== null && !isNaN(+n)) { S.noto = Math.max(0, Math.min(50, Math.round(+n))); $("#noto").value = S.noto; }
    save(); render(); toast("Loaded shared haul");
  }
  go("val");
  return true;
}
function shareLink() {
  const enc = S.inv.map(r => r.id + "~" + r.q).join(";");
  return location.origin + location.pathname + "#import=" + encodeURIComponent(enc) + "&n=" + S.noto;
}
window.addEventListener("hashchange", importFromHash);

window.__bootHash = location.hash; // scan.js reads Discord hand-off params (#scan?w=…&d=…) from this before go() tidies the URL
const start = location.hash.slice(1).split(/[?&]/)[0];
if (!importFromHash() && ["val", "scan", "heist", "find", "bld", "guide"].includes(start)) go(start);
})();
