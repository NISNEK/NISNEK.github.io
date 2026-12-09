/* ============================================================
   TEKOBA DIY — 共通スクリプト
   ============================================================ */
document.documentElement.classList.remove("no-js");

/* ---------- ユーティリティ ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const yen = n => "¥" + Math.round(n).toLocaleString("ja-JP");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtTime = min => min < 60 ? `${min}分` : (min % 60 ? `${Math.floor(min / 60)}時間${min % 60}分` : `${min / 60}時間`);
const catName = id => (CATEGORIES.find(c => c.id === id) || {}).name || "";
const getWork = id => WORKS.find(w => w.id === id);
/* ひらがな・カタカナ・全角半角・大小文字の違いを吸収して検索する */
const normalize = s => String(s).normalize("NFKC").toLowerCase()
  .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/\s+/g, " ").trim();

const store = {
  get(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 保存不可の環境では無視 */ } },
  /* 保存できたかどうかを返す（写真など容量の大きいデータ用） */
  trySet(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } }
};

/* ---------- アイコン ---------- */
const ICON = {
  search: '<path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4.35-4.35" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  heart: '<path d="M12 20.5s-7.5-4.6-9.3-9.4C1.6 8 3.5 4.5 7 4.5c2 0 3.5 1.2 5 3 1.5-1.8 3-3 5-3 3.5 0 5.4 3.5 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  clock: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  yen: '<path d="m7 4 5 7 5-7M12 11v9M8 13h8M8 16.5h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  up: '<path d="m6 15 6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  print: '<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v6H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  alert: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5v5.5M12 16.5v.01" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  box: '<path d="M3 8.5 12 4l9 4.5v7L12 20l-9-4.5Z M3 8.5l9 4.5 9-4.5M12 13v7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  table: '<path d="M3 8h18M5 8v11M19 8v11M7 8v-2M17 8V6M5 13h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  planter: '<path d="M5 12h14l-2 8H7Z M12 12V7m0 0c0-2 1.5-3.5 4-3.5 0 2.5-1.5 3.5-4 3.5Zm0 2c0-2-1.5-3.5-4-3.5 0 2.5 1.5 3.5 4 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  lamp: '<path d="M12 2v5M7 13a5 5 0 0 1 10 0Z M7 13h10M10 16a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
  stool: '<path d="M5 7h14v3H5Z M7 10l-1.5 10M17 10l1.5 10M8 15h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
  brush: '<path d="M14 4 20 10l-6 3-3-3Z M11 10l-5 5c-1.5 1.5-1 4-3 5 3 1 5.5.5 7-1l4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  tool: '<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5L16 12l-4-4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  plus: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  chat: '<path d="M4 5h16v11H9l-5 4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'
};
const icon = (name, attrs = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" ${attrs}>${ICON[name] || ""}</svg>`;

/* ---------- 作品画像 ----------
   写真は Unsplash（https://unsplash.com/ja）から取得し、assets/images/works/<作品ID>.jpg に保存しています。
   作品データに image を指定した場合はそちらを優先します。 */
const workImage = w => w.image || `assets/images/works/${w.id}.jpg`;
const imgTag = (w, eager = false) => `<img src="${workImage(w)}" alt="${esc(w.title)}の完成イメージ" width="1000" height="750" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;


/* ============================================================
   計算エンジン：data.js の作品データから、寸法・木取り・材料・費用・サイズを算出
   ============================================================ */
const DIMS_KEY = "tekoba:dims";
const stepPhoto = key => `assets/images/steps/${key}.jpg`;
const toolById = id => TOOLS.find(t => t.id === id);
const toolName = id => (toolById(id) || {}).name || id;
const toolShort = id => (toolById(id) || {}).short || toolName(id);
const fmtSize = s => `幅${s.w} × 奥行${s.d} × 高さ${s.h} mm`;

/* 寸法：初期値 → 保存値（木取り図メーカーで変更したもの）の順で決定し、範囲外の値は補正 */
function defaultDims(w) { return Object.fromEntries((w.dims || []).map(x => [x.key, x.def])); }
function clampDim(spec, v) {
  v = Number(v); if (!Number.isFinite(v)) return spec.def;
  return Math.min(spec.max, Math.max(spec.min, Math.round(v / spec.step) * spec.step));
}
function savedDims(w) { return (store.get(DIMS_KEY, {}) || {})[w.id] || null; }
function getDims(w, useSaved = true) {
  const d = defaultDims(w), sv = useSaved ? savedDims(w) : null;
  if (sv) (w.dims || []).forEach(x => { if (sv[x.key] !== undefined) d[x.key] = clampDim(x, sv[x.key]); });
  return d;
}
function saveDims(w, d) { const all = store.get(DIMS_KEY, {}) || {}; all[w.id] = d; store.set(DIMS_KEY, all); }
function clearDims(w) { const all = store.get(DIMS_KEY, {}) || {}; delete all[w.id]; store.set(DIMS_KEY, all); }
function isCustomDims(w) {
  const sv = savedDims(w); if (!sv) return false;
  const def = defaultDims(w); return (w.dims || []).some(x => clampDim(x, sv[x.key]) !== def[x.key]);
}
function validateDim(spec, raw) {
  if (raw === "" || raw === null || raw === undefined) return `${spec.label}を入力してください`;
  const v = Number(raw);
  if (!Number.isFinite(v)) return "数値で入力してください";
  if (spec.step >= 1 && !Number.isInteger(v)) return "整数で入力してください";
  if (v < spec.min || v > spec.max) return `${spec.min}〜${spec.max}${spec.unit}の範囲で入力してください`;
  return "";
}

/* 部品リスト（1つずつに展開） */
function partsOf(w, d) {
  if (!w.parts) return [];
  return w.parts(d).map(p => {
    const st = STOCKS[p.stock];
    return { ...p, wid: p.wid || st.wid, t: st.t, qty: Math.max(0, Math.round(p.qty)) };
  });
}

/* ---------- 木取りの設定（切りしろ・端の切り落とし）：全ページで共有 ---------- */
const CUT_OPTS_KEY = "tekoba:cutopts";
const CUT_LIMITS = { kerf: [0, 6], trim: [0, 50] };
function cutOpts() {
  const o = store.get(CUT_OPTS_KEY, null) || {};
  const num = (v, [lo, hi], def) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };
  return { kerf: num(o.kerf, CUT_LIMITS.kerf, KERF), trim: num(o.trim, CUT_LIMITS.trim, 0) };
}
function saveCutOpts(o) { store.set(CUT_OPTS_KEY, o); _costCache.clear(); }

/* 配置パターン（木取りの並べ方） */
const CUT_STRATEGIES = {
  long: { name: "長い部品から順に", desc: "長い部品を先に並べる、手作業でも追いやすい基本の並べ方" },
  wide: { name: "幅の広い部品から順に", desc: "幅の広い部品を先に並べ、細い部品をすき間に詰める" },
  best: { name: "すき間が最も小さくなる位置へ", desc: "部品ごとに、置いたあとの余りが最も小さくなる場所を探す" }
};

/* 木取り計算の本体（ギロチンカット／帯詰め方式）
   - 木目方向をそろえるため部品は回転しない
   - 木材の長さ方向に「帯」を切り出し、帯の中で幅方向に部品を詰める
   - 部品と部品の間に切りしろ（kerf）、木材の両端に切り落とし（trim）を確保する
   pieces: [{ name, len, wid, t, stock, pi }] / stockOf(id) → { len, wid, t, price, name } */
function packPieces(pieces, stockOf, { kerf = KERF, trim = 0, strategy = "long" } = {}) {
  const list = pieces.map(p => ({ ...p }));
  const sorters = {
    long: (a, b) => a.stock.localeCompare(b.stock) || b.len - a.len || b.wid - a.wid,
    wide: (a, b) => a.stock.localeCompare(b.stock) || b.wid - a.wid || b.len - a.len,
    best: (a, b) => a.stock.localeCompare(b.stock) || b.len * b.wid - a.len * a.wid
  };
  list.sort(sorters[strategy] || sorters.long);
  const sheets = [];
  const usable = st => st.len - trim * 2;
  list.forEach(pc => {
    const st = stockOf(pc.stock);
    // 切り落としを入れると長さが足りない部品は、木材1本をそのまま使う（端は切り落とさない）
    if (pc.len > usable(st)) {
      pc.x = 0; pc.y = 0; pc.noTrim = true;
      sheets.push({ stockId: pc.stock, stock: st, usedL: st.len, full: true, strips: [{ y: 0, len: pc.len, usedW: pc.wid, pieces: [pc] }] });
      return;
    }
    let target = null, score = Infinity;
    for (const sh of sheets) {
      if (sh.stockId !== pc.stock) continue;
      for (const strip of sh.strips) {
        const need = strip.usedW + kerf + pc.wid;
        if (pc.len <= strip.len && need <= st.wid) {
          const s = strategy === "best" ? (st.wid - need) + (strip.len - pc.len) * .01 : 0;
          if (s < score) { score = s; target = { type: "strip", sh, strip }; }
          if (strategy !== "best") break;
        }
      }
      if (target && strategy !== "best") break;
      const needL = sh.usedL + kerf + pc.len;
      if (needL <= usable(st)) {
        const s = strategy === "best" ? 1e6 + (usable(st) - needL) : 0;
        if (!target && strategy !== "best") { target = { type: "newstrip", sh }; break; }
        if (s < score) { score = s; target = { type: "newstrip", sh }; }
      }
    }
    if (target && target.type === "strip") {
      const { strip } = target;
      pc.x = strip.y; pc.y = strip.usedW + kerf; strip.usedW += kerf + pc.wid; strip.pieces.push(pc);
    } else if (target) {
      const sh = target.sh, y = sh.usedL + kerf;
      pc.x = y; pc.y = 0; sh.strips.push({ y, len: pc.len, usedW: pc.wid, pieces: [pc] }); sh.usedL = y + pc.len;
    } else {
      pc.x = trim; pc.y = 0;
      sheets.push({ stockId: pc.stock, stock: st, usedL: trim + pc.len, strips: [{ y: trim, len: pc.len, usedW: pc.wid, pieces: [pc] }] });
    }
  });
  // 端材：木材の残りの長さと、帯の中の幅方向の余り
  const offcuts = [];
  sheets.forEach((sh, si) => {
    const st = sh.stock, restL = st.len - trim - sh.usedL - kerf;
    if (restL >= 50) offcuts.push({ sheet: si, len: Math.floor(restL), wid: st.wid, t: st.t, stockId: sh.stockId });
    sh.strips.forEach(strip => {
      const restW = st.wid - strip.usedW - kerf;
      if (restW >= 20 && strip.len >= 100) offcuts.push({ sheet: si, len: strip.len, wid: Math.floor(restW), t: st.t, stockId: sh.stockId });
    });
  });
  const byStock = {};
  sheets.forEach(sh => byStock[sh.stockId] = (byStock[sh.stockId] || 0) + 1);
  const usedArea = list.reduce((s, p) => s + p.len * p.wid, 0);
  const totalArea = sheets.reduce((s, sh) => s + sh.stock.len * sh.stock.wid, 0);
  const cost = sheets.reduce((s, sh) => s + (sh.stock.price || 0), 0);
  return { pieces: list, sheets, byStock, offcuts, cost, strategy, kerf, trim, yieldRate: totalArea ? usedArea / totalArea : 0 };
}
/* 3つの配置パターンを計算し、費用 → 本数 → 使用率の順で最も良いものを選ぶ */
function packBest(pieces, stockOf, opts = {}) {
  const all = Object.keys(CUT_STRATEGIES).map(k => packPieces(pieces, stockOf, { ...opts, strategy: k }));
  const rank = (a, b) => a.cost - b.cost || a.sheets.length - b.sheets.length || b.yieldRate - a.yieldRate;
  const best = [...all].sort(rank)[0];
  return { best, all };
}
/* 作品の木取り計算。strategy を省略すると最も良いパターンを使う */
function planCut(w, d, strategy) {
  const parts = partsOf(w, d);
  if (!parts.length) return null;
  const { kerf, trim } = cutOpts();
  const errors = [], warnings = [], pieces = [];
  parts.forEach((p, pi) => {
    const st = STOCKS[p.stock];
    if (p.len <= 0 || p.wid <= 0) { errors.push(`「${p.name}」の寸法が0以下になっています`); return; }
    if (p.len > st.len || p.wid > st.wid) { errors.push(`「${p.name}」（${p.len}×${p.wid}mm）が${st.name}（${st.len}×${st.wid}mm）より大きいため切り出せません`); return; }
    if (p.len > st.len - trim * 2) warnings.push(`「${p.name}」（長さ${p.len}mm）は両端の切り落とし（${trim}mm）を入れると木材の長さが足りないため、${st.name}を1本そのまま使う配置にしています`);
    for (let i = 0; i < p.qty; i++) pieces.push({ name: p.name, len: p.len, wid: p.wid, t: p.t, stock: p.stock, pi });
  });
  const { best, all } = packBest(pieces, id => STOCKS[id], { kerf, trim });
  const chosen = strategy ? all.find(x => x.strategy === strategy) || best : best;
  return { ...chosen, parts, errors, warnings: [...new Set(warnings)], alternatives: all, bestStrategy: best.strategy };
}

/* 材料一覧（木材は木取り結果から本数を算出） */
function materialsOf(w, d = getDims(w, false)) {
  const plan = planCut(w, d);
  const wood = plan ? Object.entries(plan.byStock).map(([id, n]) => {
    const st = STOCKS[id];
    return { key: `wood:${id}`, kind: "wood", name: st.name, spec: `${st.t}×${st.wid}×${st.len}mm`, qty: n, unit: st.unit, price: st.price };
  }) : [];
  const hw = (w.hardware || []).map((h, i) => ({ key: `hw:${i}`, kind: "hardware", name: h.name, spec: h.spec, unit: h.unit, price: h.price,
    qty: Math.max(0, Math.round(typeof h.qty === "function" ? h.qty(d) : h.qty)) })).filter(h => h.qty > 0);
  return [...wood, ...hw];
}
const sumCost = list => list.reduce((s, m) => s + m.price * m.qty, 0);
const _costCache = new Map();
function workCost(w, d) {
  if (d) return sumCost(materialsOf(w, d));
  if (!_costCache.has(w.id)) _costCache.set(w.id, sumCost(materialsOf(w)));
  return _costCache.get(w.id);
}
const workSize = (w, d = getDims(w, false)) => w.size ? w.size(d) : null;

/* 作業時間・乾燥時間は工程の合計から算出し、既存のコードでも w.time として使えるようにする */
WORKS.forEach(w => {
  w.time = w.steps.reduce((s, x) => s + (x.work || 0), 0);
  w.dryTime = w.steps.reduce((s, x) => s + (x.dry || 0), 0);
  Object.defineProperty(w, "materials", { get() { return materialsOf(w); } });
});

/* ---------- 作品比較（最大3件） ---------- */
const Compare = {
  KEY: "tekoba:compare", MAX: 3,
  all() { return (store.get(this.KEY, []) || []).filter(id => getWork(id)).slice(0, this.MAX); },
  has(id) { return this.all().includes(id); },
  set(list) { store.set(this.KEY, list.slice(0, this.MAX)); updateCompareTray(); document.dispatchEvent(new CustomEvent("compare:change")); },
  toggle(id) {
    const list = this.all(); const i = list.indexOf(id);
    if (i >= 0) { list.splice(i, 1); this.set(list); return false; }
    if (list.length >= this.MAX) { toast(`比較できるのは${this.MAX}作品までです。<a href="compare.html">比較ページ</a>で入れ替えてください`); return null; }
    list.push(id); this.set(list); return true;
  }
};
function updateCompareTray() {
  const list = Compare.all();
  $$("[data-compare]").forEach(b => {
    const on = list.includes(b.dataset.compare);
    b.setAttribute("aria-pressed", on);
    const l = b.querySelector(".cmp-label"); if (l) l.textContent = on ? "比較中" : "比較に追加";
  });
  let tray = $(".compare-tray");
  if (document.body.dataset.page === "compare") { tray && tray.remove(); return; }
  if (!list.length) { tray && tray.classList.remove("is-show"); return; }
  if (!tray) { tray = document.createElement("div"); tray.className = "compare-tray"; tray.setAttribute("aria-label", "比較リスト"); document.body.appendChild(tray); }
  tray.innerHTML = `<div class="compare-tray__items">${list.map(id => { const w = getWork(id); return `<span class="compare-tray__item"><img src="${workImage(w)}" alt="">${esc(w.title)}<button type="button" data-compare-remove="${id}" aria-label="${esc(w.title)}を比較から外す">${icon("close")}</button></span>`; }).join("")}</div>
    <span class="compare-tray__count">${list.length} / ${Compare.MAX}</span>
    <a class="btn btn--primary btn--sm" href="compare.html">${list.length < 2 ? "比較ページへ" : "比較する"}</a>`;
  requestAnimationFrame(() => tray.classList.add("is-show"));
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-compare]");
  if (b) { e.preventDefault(); const r = Compare.toggle(b.dataset.compare); if (r !== null) toast(r ? "比較リストに追加しました" : "比較リストから外しました"); return; }
  const r = e.target.closest("[data-compare-remove]");
  if (r) { const list = Compare.all().filter(x => x !== r.dataset.compareRemove); Compare.set(list); }
});

/* ---------- 買い物リスト ---------- */
const Shopping = {
  KEY: "tekoba:shopping",
  data() { const d = store.get(this.KEY, null) || {}; return { works: (d.works || []).filter(id => getWork(id)), checked: d.checked || {} }; },
  save(d) { store.set(this.KEY, d); updateShopBadge(); document.dispatchEvent(new CustomEvent("shopping:change")); },
  has(id) { return this.data().works.includes(id); },
  add(id) {
    const d = this.data(); if (!d.works.includes(id)) d.works.push(id); this.save(d);
    if (!Projects.has(id)) Projects.create(id);
    Projects.log(id, "材料を買い物リストに追加");
  },
  remove(id) { const d = this.data(); d.works = d.works.filter(x => x !== id); delete d.checked[id]; this.save(d); },
  isChecked(id, key) { return (this.data().checked[id] || []).includes(key); },
  setChecked(id, key, on) {
    const d = this.data(); const set = new Set(d.checked[id] || []);
    on ? set.add(key) : set.delete(key); d.checked[id] = [...set]; this.save(d);
  }
};
function updateShopBadge() {
  const n = Shopping.data().works.length;
  $$(".shop-count").forEach(b => { b.textContent = n; b.hidden = n === 0; });
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-shop-add]"); if (!b) return;
  e.preventDefault();
  const id = b.dataset.shopAdd;
  if (Shopping.has(id)) { toast(`すでに買い物リストにあります <a href="shopping.html#w-${id}">リストを見る</a>`); return; }
  Shopping.add(id); toast(`買い物リストに追加しました <a href="shopping.html#w-${id}">リストを見る</a>`);
});

/* ---------- 持っている工具（工具から探す・おすすめ診断で共有） ---------- */
const MyTools = {
  KEY: "tekoba:mytools",
  get() { const v = store.get(this.KEY, null); return Array.isArray(v) ? v.filter(id => toolById(id)) : null; },
  set(list) { store.set(this.KEY, [...new Set(list)]); }
};
/* 作品に使われている工具だけを、使用回数の多い順に */
const USED_TOOLS = TOOLS.filter(t => WORKS.some(w => w.tools.includes(t.id)))
  .map(t => ({ ...t, count: WORKS.filter(w => w.tools.includes(t.id)).length }));
const missingTools = (w, owned) => w.tools.filter(t => !owned.includes(t));

/* ---------- タイマー用の時間表示 ---------- */
const fmtClock = sec => { sec = Math.max(0, Math.ceil(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? `${h}:${String(m).padStart(2, "0")}` : String(m).padStart(2, "0")) + ":" + String(s).padStart(2, "0"); };

/* ---------- お気に入り ---------- */
const Favorites = {
  KEY: "tekoba:favorites",
  all() { return store.get(this.KEY, []).filter(id => getWork(id)); },
  has(id) { return this.all().includes(id); },
  toggle(id) {
    const list = this.all(); const i = list.indexOf(id);
    i >= 0 ? list.splice(i, 1) : list.push(id);
    store.set(this.KEY, list); updateFavBadge();
    document.dispatchEvent(new CustomEvent("favorites:change", { detail: { id, on: i < 0 } }));
    return i < 0;
  }
};
function updateFavBadge() {
  const n = Favorites.all().length;
  $$(".fav-count").forEach(b => { b.textContent = n; b.hidden = n === 0; });
}
/* 作品カード・詳細ページのお気に入りボタンを一括で処理 */
document.addEventListener("click", e => {
  const btn = e.target.closest("[data-fav]");
  if (!btn) return;
  e.preventDefault();
  const id = btn.dataset.fav; const on = Favorites.toggle(id);
  $$(`[data-fav="${id}"]`).forEach(b => {
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", on ? "お気に入りから外す" : "お気に入りに追加");
    const label = b.querySelector(".fav-label"); if (label) label.textContent = on ? "お気に入り済み" : "お気に入りに追加";
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  });
  toast(on ? `お気に入りに追加しました <a href="favorites.html">一覧を見る</a>` : "お気に入りから外しました");
});

/* ---------- マイDIY（プロジェクト）：作品ごとの予算・完成記録・履歴 ----------
   進み具合そのものは、既存のデータ（寸法・買い物リスト・工程チェック）を共有して判定します */
const Projects = {
  KEY: "tekoba:projects",
  all() { const v = store.get(this.KEY, {}) || {}; Object.keys(v).forEach(id => { if (!getWork(id)) delete v[id]; }); return v; },
  get(id) { return this.all()[id] || null; },
  has(id) { return !!this.get(id); },
  save(all) { const ok = store.trySet(this.KEY, all); updateProjBadge(); document.dispatchEvent(new CustomEvent("projects:change")); return ok; },
  create(id) {
    const all = this.all(); if (all[id]) return all[id];
    const now = new Date().toISOString();
    all[id] = { startedAt: now, updatedAt: now, budget: null, extras: [], photos: [], memo: "", completedAt: null, log: [{ t: now, text: "プロジェクトを開始" }] };
    this.save(all); return all[id];
  },
  update(id, fn, logText) {
    const all = this.all(); if (!all[id]) return false;
    fn(all[id]); all[id].updatedAt = new Date().toISOString();
    if (logText) { all[id].log.unshift({ t: all[id].updatedAt, text: logText }); all[id].log = all[id].log.slice(0, 40); }
    return this.save(all);
  },
  log(id, text) { if (this.has(id)) this.update(id, () => {}, text); },
  remove(id) { const all = this.all(); delete all[id]; this.save(all); }
};
const stepsDone = w => (store.get(`tekoba:steps:${w.id}`, []) || []).filter(i => i < w.steps.length);
/* 状況の判定：完成 → 制作中 → 材料がそろった → 買い物中 → 計画中 */
const STAGES = [
  { id: "plan", label: "計画中" }, { id: "buy", label: "買い物中" }, { id: "ready", label: "材料がそろった" },
  { id: "make", label: "制作中" }, { id: "done", label: "完成" }
];
function projectState(w) {
  const p = Projects.get(w.id), d = getDims(w), mats = materialsOf(w, d);
  const sh = Shopping.data(), inList = sh.works.includes(w.id), checked = new Set(sh.checked[w.id] || []);
  const bought = mats.filter(m => checked.has(m.key));
  const done = stepsDone(w);
  const matCost = sumCost(mats), paid = sumCost(bought);
  const extras = p ? p.extras.reduce((s, x) => s + (Number(x.amount) || 0), 0) : 0;
  let stage = "plan";
  if (p && p.completedAt) stage = "done";
  else if (done.length) stage = "make";
  else if (mats.length && bought.length === mats.length) stage = "ready";
  else if (bought.length || inList) stage = "buy";
  return { p, d, mats, bought, done, matCost, paid, extras, total: matCost + extras, spent: paid + extras, stage,
    buyPct: mats.length ? Math.round(bought.length / mats.length * 100) : 100, makePct: Math.round(done.length / w.steps.length * 100), inList };
}
function updateProjBadge() {
  const n = Object.keys(Projects.all()).length;
  $$(".proj-count").forEach(b => { b.textContent = n; b.hidden = n === 0; });
}
/* 写真を縮小して JPEG の文字列にする（保存容量を抑える） */
function shrinkImage(file, max = 1000, quality = .8) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) { reject(new Error("画像ファイルを選んでください")); return; }
    if (file.size > 20 * 1024 * 1024) { reject(new Error("20MB以下の画像を選んでください")); return; }
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("画像を読み込めませんでした")); };
    img.src = url;
  });
}
const fmtDate = iso => { const d = new Date(iso); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`; };
const fmtDateTime = iso => { const d = new Date(iso); return `${fmtDate(iso)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

/* ---------- 安全上の注意：使う工具・材料・工程から自動で表示 ---------- */
function safetyNotes(w) {
  const n = [...(w.cautions || [])], has = t => w.tools.includes(t);
  if (has("circularsaw") || has("jigsaw")) n.push("丸ノコ・ジグソーを使うときは、保護メガネを着け、材料をクランプでしっかり固定してください。刃が止まるまで手を近づけないでください。");
  if (has("driver") || has("drill")) n.push("ビスを打つ位置は板の端から20mm以上離し、硬い木材には下穴を開けると割れを防げます。");
  if (has("sander") || w.steps.some(s => s.photo === "sand")) n.push("研磨で出る木の粉を吸い込まないよう、マスクを着けて換気をしながら作業してください。");
  if (w.steps.some(s => s.photo === "paint")) n.push("塗装は窓を2か所開けるなど換気をしながら行い、乾燥時間を守ってから使ってください。");
  if (w.tags.some(t => /キッズ|子ども|踏み台/.test(t)) || w.category === "kids") n.push("お子さまが使う家具は、角や縁を丸め、ささくれやビスの頭が出ていないか確認してください。");
  if (w.category === "garden") n.push("屋外で使う作品は、ステンレスビスと屋外用塗料を使い、年に1回を目安に塗り直してください。");
  if (w.tags.includes("照明")) n.push("電気配線の工事は資格が必要です。配線が不要な引掛シーリング用の器具を使ってください。");
  if (w.steps.some(s => s.photo === "wallmount" || s.photo === "install") && !w.tags.includes("照明")) n.push("壁や天井に取り付ける場合は、下地の位置と耐荷重を確認してから固定してください。");
  return [...new Set(n)];
}

/* ---------- 作品カード ---------- */
function levelDots(lv) { return `<span class="level" aria-label="難易度 ${LEVELS[lv]}">${[1, 2, 3].map(i => `<i class="${i <= lv ? "on" : ""}"></i>`).join("")}</span>`; }
function workCard(w, opt = {}) {
  const fav = Favorites.has(w.id);
  const title = opt.highlight ? highlight(w.title, opt.highlight) : esc(w.title);
  return `<article class="work-card reveal">
    <div class="work-card__thumb">${imgTag(w)}<span class="work-card__cat">${catName(w.category)}</span></div>
    <button type="button" class="fav-btn" data-fav="${w.id}" aria-pressed="${fav}" aria-label="${fav ? "お気に入りから外す" : "お気に入りに追加"}">${icon("heart")}</button>
    <div class="work-card__body">
      <h3 class="work-card__title"><a href="work.html?id=${w.id}">${title}</a></h3>
      <p class="work-card__summary">${esc(w.summary)}</p>
      <div class="work-card__meta">
        <span class="meta-item">難易度 ${levelDots(w.level)} <strong>${LEVELS[w.level]}</strong></span>
        <span class="meta-item">${icon("clock")}<strong>${fmtTime(w.time)}</strong></span>
        <span class="meta-item">${icon("yen")}<strong>${yen(workCost(w))}</strong></span>
      </div>
      <button type="button" class="cmp-btn" data-compare="${w.id}" aria-pressed="${Compare.has(w.id)}"><span class="cmp-box" aria-hidden="true"></span><span class="cmp-label">${Compare.has(w.id) ? "比較中" : "比較に追加"}</span></button>
    </div>
  </article>`;
}
function highlight(text, q) {
  const safe = esc(text); if (!q) return safe;
  const words = q.split(/\s+/).filter(Boolean).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return safe;
  return safe.replace(new RegExp(`(${words.join("|")})`, "gi"), "<mark>$1</mark>");
}

/* ---------- トースト ---------- */
let toastTimer;
function toast(html) {
  let t = $(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
  t.innerHTML = html; t.classList.add("is-show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("is-show"), 3200);
}

/* ---------- スクロール表示アニメーション ---------- */
const revealObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-visible"); revealObserver.unobserve(en.target); } });
}, { rootMargin: "0px 0px -8% 0px", threshold: .05 }) : null;
function observeReveal(root = document) {
  $$(".reveal:not(.is-visible)", root).forEach((el, i) => {
    if (!revealObserver) { el.classList.add("is-visible"); return; }
    el.style.transitionDelay = `${(i % 6) * 60}ms`; revealObserver.observe(el);
  });
}

/* ---------- ヘッダー・ナビ・トップへ戻る ---------- */
function initChrome() {
  const header = $(".site-header"), menuBtn = $(".menu-btn"), nav = $(".gnav");
  const onScroll = () => {
    header && header.classList.toggle("is-scrolled", scrollY > 8);
    const tt = $(".to-top"); tt && tt.classList.toggle("is-show", scrollY > 600);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (menuBtn && nav) {
    const close = () => { nav.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.setAttribute("aria-label", "メニューを開く"); };
    menuBtn.addEventListener("click", () => {
      const open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open); menuBtn.setAttribute("aria-expanded", open); menuBtn.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    document.addEventListener("click", e => { if (!e.target.closest(".gnav, .menu-btn")) close(); });
    matchMedia("(min-width: 1101px)").addEventListener("change", close);
  }
  const tt = $(".to-top"); tt && tt.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  updateFavBadge(); updateShopBadge(); updateProjBadge(); updateCompareTray();
  observeReveal();
  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
}
document.addEventListener("DOMContentLoaded", initChrome);
/* 他タブでお気に入りが変わったときもバッジを同期 */
addEventListener("storage", e => { if (e.key === Favorites.KEY) updateFavBadge(); if (e.key === Shopping.KEY) updateShopBadge(); if (e.key === Compare.KEY) updateCompareTray(); if (e.key === Projects.KEY) updateProjBadge(); });

/* ---------- FAQアコーディオン（トップ・FAQページ共通） ---------- */
function faqItem(f, i, q = "") {
  return `<div class="faq-item reveal">
    <h3><button type="button" class="faq-q" aria-expanded="false" aria-controls="faq-a-${i}" id="faq-q-${i}">
      <span class="qmark" aria-hidden="true">Q</span><span>${highlight(f.q, q)}</span><span class="plus" aria-hidden="true"></span></button></h3>
    <div class="faq-a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}"><div><p>${highlight(f.a, q)}</p></div></div>
  </div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest(".faq-q"); if (!b) return;
  b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true");
});
