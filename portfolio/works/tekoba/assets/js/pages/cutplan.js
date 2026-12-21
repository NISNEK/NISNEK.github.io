/* 木取り図メーカー
   ・作品から作る：掲載作品の寸法を変えて計算（寸法は作品ページ・買い物リスト・マイDIYと共有）
   ・自由に入力する：木材と部品を自由に入力して計算
   どちらも 3つの配置パターンを計算して比較し、木取り図・端材・購入本数を表示します。 */
(() => {
  const cutWorks = WORKS.filter(w => w.parts && w.dims);
  const sel = $("#work-select"), form = $("#dims-form");
  const PALETTE = ["#E8B07E", "#9DBB8E", "#E3967A", "#8FB3BE", "#E7C66B", "#B9A2CF", "#D7A98C", "#A7C4A0"];
  const MODE_KEY = "tekoba:cutmode", CUSTOM_KEY = "tekoba:cutcustom";
  const SAMPLE = {
    stock: { name: "1×4材 6フィート", len: 1820, wid: 89, t: 19, price: 398 },
    parts: [{ name: "天板", len: 600, wid: "", qty: 3 }, { name: "脚", len: 400, wid: "", qty: 4 }, { name: "幕板", len: 520, wid: "", qty: 2 }, { name: "補強", len: 230, wid: 40, qty: 2 }]
  };
  const params = new URLSearchParams(location.search);
  let mode = params.get("mode") === "custom" ? "custom" : params.get("id") ? "work" : (store.get(MODE_KEY, "work") === "custom" ? "custom" : "work");
  let work, dims, model, chosen = null;
  let custom = store.get(CUSTOM_KEY, null) || JSON.parse(JSON.stringify(SAMPLE));

  /* ================= 作品モード ================= */
  sel.innerHTML = cutWorks.map(w => `<option value="${w.id}">${esc(w.title)}</option>`).join("");
  const qid = params.get("id");
  work = getWork(qid);
  if (!work || !work.parts) {
    if (qid && getWork(qid)) $("#info").innerHTML = `<div class="notice notice--info" style="margin-bottom:20px">${icon("alert")}<span>「${esc(getWork(qid).title)}」は木材を切り出さない作品のため、木取り図はありません。ほかの作品を選ぶか、「自由に入力する」をお使いください。</span></div>`;
    work = cutWorks[0];
  }
  sel.value = work.id;

  function buildForm() {
    dims = getDims(work);
    form.innerHTML = work.dims.map(x => `
      <div class="dim-field" data-key="${x.key}">
        <label for="dim-${x.key}">${esc(x.label)}<span>${x.min}〜${x.max}${x.unit}</span></label>
        <div class="dim-input">
          <input type="range" min="${x.min}" max="${x.max}" step="${x.step}" value="${dims[x.key]}" aria-label="${esc(x.label)}（スライダー）" data-range="${x.key}">
          <div class="num"><input id="dim-${x.key}" type="number" inputmode="numeric" min="${x.min}" max="${x.max}" step="${x.step}" value="${dims[x.key]}" data-num="${x.key}" aria-describedby="err-${x.key}"><span>${x.unit}</span></div>
        </div>
        <p class="error-msg" id="err-${x.key}" role="alert"></p>
      </div>`).join("");
    $("#work-link").href = `work.html?id=${work.id}`;
    $("#shop-btn").dataset.shopAdd = work.id;
  }
  let timer;
  form.addEventListener("input", e => {
    const t = e.target, key = t.dataset.range || t.dataset.num; if (!key) return;
    const spec = work.dims.find(x => x.key === key), field = t.closest(".dim-field");
    if (t.dataset.range) $(`[data-num="${key}"]`).value = t.value;
    const err = validateDim(spec, t.value);
    field.classList.toggle("has-error", !!err); $(`#err-${key}`).textContent = err;
    $(`[data-num="${key}"]`).setAttribute("aria-invalid", !!err);
    if (err) { showInvalid("入力値に誤りがあります。左の入力欄を修正すると、木取り図が更新されます（現在は最後の正しい寸法の結果を表示しています）。"); return; }
    if (t.dataset.num) $(`[data-range="${key}"]`).value = t.value;
    dims[key] = Number(t.value);
    clearTimeout(timer); timer = setTimeout(() => { saveDims(work, dims); Projects.log(work.id, null); chosen = null; render(); }, 80);
  });
  sel.addEventListener("change", () => {
    work = getWork(sel.value); history.replaceState(null, "", `?id=${work.id}`);
    $("#errors").innerHTML = ""; $("#info").innerHTML = ""; chosen = null; buildForm(); render();
  });
  $("#reset-dims").addEventListener("click", () => { clearDims(work); chosen = null; buildForm(); render(); toast("寸法を初期値に戻しました"); });

  /* ================= 自由入力モード ================= */
  $("#stock-preset").innerHTML = `<option value="">選択すると下の欄に入力されます</option>` +
    Object.entries(STOCKS).map(([id, st]) => `<option value="${id}">${esc(st.name)}（${st.t}×${st.wid}×${st.len}mm・${yen(st.price)}）</option>`).join("");
  function fillStock() { ["name", "len", "wid", "t", "price"].forEach(k => $(`[data-st="${k}"]`).value = custom.stock[k] ?? ""); }
  function drawPartsEdit() {
    $("#parts-edit").innerHTML = custom.parts.length ? `<div class="cp-row cp-row--head" aria-hidden="true"><span>部品名</span><span>長さ</span><span>幅</span><span>数量</span><span></span></div>` +
      custom.parts.map((p, i) => `<div class="cp-row" data-i="${i}">
        <input class="input" aria-label="部品${i + 1}の名前" data-p="name" value="${esc(p.name)}" maxlength="20" placeholder="部品${i + 1}">
        <input class="input" aria-label="部品${i + 1}の長さ（mm）" data-p="len" type="number" inputmode="numeric" min="1" value="${p.len}">
        <input class="input" aria-label="部品${i + 1}の幅（mm）" data-p="wid" type="number" inputmode="numeric" min="1" value="${p.wid}" placeholder="${custom.stock.wid || ""}">
        <input class="input" aria-label="部品${i + 1}の数量" data-p="qty" type="number" inputmode="numeric" min="1" max="50" value="${p.qty}">
        <button type="button" class="del-btn" data-del="${i}" aria-label="部品${i + 1}を削除">${icon("trash")}</button>
        <p class="error-msg cp-err" id="perr-${i}" role="alert"></p>
      </div>`).join("")
      : `<div class="empty empty--sm"><p>部品がありません。「＋ 部品を追加」から入力してください。</p></div>`;
  }
  function saveCustom() { store.set(CUSTOM_KEY, custom); }
  $("#stock-preset").addEventListener("change", e => {
    const st = STOCKS[e.target.value]; if (!st) return;
    custom.stock = { name: st.name, len: st.len, wid: st.wid, t: st.t, price: st.price };
    fillStock(); drawPartsEdit(); saveCustom(); chosen = null; render(); e.target.value = "";
    toast(`「${esc(st.name)}」を設定しました`);
  });
  $("#stock-fields").addEventListener("input", e => {
    const k = e.target.dataset.st; if (!k) return;
    custom.stock[k] = k === "name" ? e.target.value : e.target.value === "" ? "" : Number(e.target.value);
    saveCustom(); chosen = null; clearTimeout(timer); timer = setTimeout(render, 120);
  });
  $("#parts-edit").addEventListener("input", e => {
    const row = e.target.closest(".cp-row"), k = e.target.dataset.p; if (!row || !k) return;
    const p = custom.parts[+row.dataset.i];
    p[k] = k === "name" ? e.target.value : e.target.value === "" ? "" : Number(e.target.value);
    saveCustom(); chosen = null; clearTimeout(timer); timer = setTimeout(render, 120);
  });
  $("#parts-edit").addEventListener("click", e => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    const removed = custom.parts.splice(+b.dataset.del, 1)[0], at = +b.dataset.del;
    saveCustom(); drawPartsEdit(); chosen = null; render();
    toast(`「${esc(removed.name || "部品")}」を削除しました <a href="#" id="undo-part">元に戻す</a>`);
    $("#undo-part").addEventListener("click", ev => { ev.preventDefault(); custom.parts.splice(at, 0, removed); saveCustom(); drawPartsEdit(); render(); toast("元に戻しました"); });
  });
  $("#add-part").addEventListener("click", () => {
    if (custom.parts.length >= 20) { toast("部品は20種類まで入力できます"); return; }
    custom.parts.push({ name: "", len: "", wid: "", qty: 1 }); saveCustom(); drawPartsEdit();
    $(`.cp-row[data-i="${custom.parts.length - 1}"] [data-p="name"]`).focus();
  });
  $("#sample-parts").addEventListener("click", () => { custom = JSON.parse(JSON.stringify(SAMPLE)); saveCustom(); fillStock(); drawPartsEdit(); chosen = null; render(); toast("入力例を読み込みました"); });
  $("#clear-parts").addEventListener("click", () => {
    const before = JSON.parse(JSON.stringify(custom.parts));
    custom.parts = []; saveCustom(); drawPartsEdit(); render();
    toast(`部品をすべて消しました <a href="#" id="undo-clear">元に戻す</a>`);
    $("#undo-clear").addEventListener("click", ev => { ev.preventDefault(); custom.parts = before; saveCustom(); drawPartsEdit(); render(); toast("元に戻しました"); });
  });

  function customModel() {
    const st = custom.stock, errs = [];
    const chk = (v, lo, hi, label) => { if (v === "" || !Number.isFinite(Number(v))) return `${label}を入力してください`; if (v < lo || v > hi) return `${label}は${lo}〜${hi}の範囲で入力してください`; return ""; };
    const stErr = [chk(st.len, 100, 4000, "長さ"), chk(st.wid, 10, 1220, "幅"), chk(st.t, 1, 100, "厚み"), chk(st.price, 0, 100000, "価格")].filter(Boolean);
    $("#stock-err").textContent = stErr.join("／");
    $("#stock-fields").closest(".cp-fieldset").classList.toggle("has-error", !!stErr.length);
    if (stErr.length) return { invalid: "木材の寸法・価格を正しく入力してください。" };
    const stock = { name: st.name || "木材", len: +st.len, wid: +st.wid, t: +st.t, price: +st.price, unit: "本" };
    const parts = [], pieces = [], warns = [];
    custom.parts.forEach((p, i) => {
      const row = $(`.cp-row[data-i="${i}"]`), wid = p.wid === "" ? stock.wid : Number(p.wid);
      let e = "";
      if (p.len === "" || !(p.len > 0)) e = "長さを入力してください";
      else if (!(wid > 0)) e = "幅を正しく入力してください";
      else if (!(p.qty >= 1 && p.qty <= 50) || !Number.isInteger(Number(p.qty))) e = "数量は1〜50の整数で入力してください";
      else if (p.len > stock.len) e = `長さが木材（${stock.len}mm）を超えています`;
      else if (wid > stock.wid) e = `幅が木材（${stock.wid}mm）を超えています`;
      if (row) { const pe = $(`#perr-${i}`); pe.textContent = e; row.classList.toggle("has-error", !!e); }
      if (e) { errs.push(`部品${i + 1}（${p.name || "名前なし"}）：${e}`); return; }
      if (p.len > stock.len - cutOpts().trim * 2) warns.push(`「${p.name || `部品${i + 1}`}」は両端の切り落としを入れると長さが足りないため、木材1本をそのまま使う配置にしています`);
      const part = { name: p.name || `部品${i + 1}`, stock: "custom", len: +p.len, wid, t: stock.t, qty: +p.qty };
      parts.push(part);
      for (let k = 0; k < part.qty; k++) pieces.push({ name: part.name, len: part.len, wid, t: stock.t, stock: "custom", pi: parts.length - 1 });
    });
    if (!pieces.length) return { empty: true, errs };
    warns.splice(0, warns.length, ...new Set(warns));
    const { best, all } = packBest(pieces, () => stock, cutOpts());
    return { stock, parts, errs, warns, stockOf: () => stock, best, all, title: "自由入力の木取り図", sub: `${stock.name}（${stock.t}×${stock.wid}×${stock.len}mm）` };
  }
  function workModel() {
    const plan = planCut(work, dims);
    return { parts: plan.parts, errs: plan.errors, warns: plan.warnings, stockOf: id => STOCKS[id], best: plan.alternatives.find(a => a.strategy === plan.bestStrategy), all: plan.alternatives,
      title: `${work.title}　木取り図`, sub: work.dims.map(x => `${x.label} ${dims[x.key]}${x.unit}`).join(" ／ ") + `　完成サイズ：${fmtSize(workSize(work, dims))}` };
  }

  /* ================= 切り方の設定 ================= */
  const kerfIn = $("#opt-kerf"), trimIn = $("#opt-trim");
  function fillOpts() { const o = cutOpts(); kerfIn.value = o.kerf; trimIn.value = o.trim; }
  [kerfIn, trimIn].forEach(inp => inp.addEventListener("input", () => {
    const k = inp === kerfIn ? "kerf" : "trim", [lo, hi] = CUT_LIMITS[k], v = inp.value === "" ? NaN : Number(inp.value);
    const err = !Number.isFinite(v) ? "数値を入力してください" : v < lo || v > hi ? `${lo}〜${hi}mmで入力してください` : "";
    $(`#err-${k}`).textContent = err; inp.closest(".field").classList.toggle("has-error", !!err); inp.setAttribute("aria-invalid", !!err);
    if (err) return;
    saveCutOpts({ ...cutOpts(), [k]: v }); chosen = null; clearTimeout(timer); timer = setTimeout(render, 120);
  }));

  /* ================= モード切替 ================= */
  function setMode(m) {
    mode = m; store.set(MODE_KEY, m);
    $$("#mode-seg [data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === m));
    $("#mode-work").hidden = m !== "work"; $("#mode-custom").hidden = m !== "custom";
    $("#shop-btn").hidden = m !== "work"; $("#work-link").hidden = m !== "work";
    $("#info").hidden = m !== "work";
    history.replaceState(null, "", m === "work" ? `?id=${work.id}` : "?mode=custom");
    chosen = null; render();
  }
  $("#mode-seg").addEventListener("click", e => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });

  function showInvalid(msg) { $("#errors").innerHTML = `<div class="notice notice--error" style="margin-bottom:20px">${icon("alert")}<span>${msg}</span></div>`; }

  /* ================= 計算結果の表示 ================= */
  function render() {
    model = mode === "work" ? workModel() : customModel();
    if (model.invalid) { showInvalid(model.invalid + "（現在は最後の正しい結果を表示しています）"); return; }
    if (model.empty) {
      $("#errors").innerHTML = model.errs.length ? `<div class="notice notice--error" style="margin-bottom:20px">${icon("alert")}<span>${model.errs.map(esc).join("<br>")}</span></div>` : "";
      ["#stats", "#stock-body", "#parts-body", "#legend", "#patterns", "#offcuts"].forEach(s => $(s).innerHTML = "");
      $("#sheets").innerHTML = `<div class="empty">${icon("calc")}<h3>部品を入力すると、木取り図がここに表示されます</h3><p>左の「切り出す部品」に、部品の名前・長さ・幅・数量を入力してください。</p><button type="button" class="btn btn--light btn--sm" data-sample>入力例を読み込む</button></div>`;
      $("#pattern-name").textContent = ""; $("#diagram-note").textContent = "";
      $("#print-btn").disabled = $("#png-btn").disabled = true;
      return;
    }
    $("#print-btn").disabled = $("#png-btn").disabled = false;
    const plan = model.all.find(a => a.strategy === chosen) || model.best;
    $("#errors").innerHTML = (model.errs.length ? `<div class="notice notice--error" style="margin-bottom:20px">${icon("alert")}<span>${model.errs.map(esc).join("<br>")}</span></div>` : "")
      + (model.warns.length ? `<div class="notice notice--info" style="margin-bottom:20px">${icon("alert")}<span>${model.warns.map(esc).join("<br>")}</span></div>` : "");
    $("#custom-badge").hidden = !(mode === "work" && isCustomDims(work));

    // 購入本数・木材費
    const mats = Object.entries(plan.byStock).map(([id, n]) => { const st = model.stockOf(id); return { name: st.name, spec: `${st.t}×${st.wid}×${st.len}mm`, qty: n, unit: st.unit || "本", price: st.price }; });
    const woodCost = sumCost(mats);
    const offArea = plan.offcuts.reduce((s, o) => s + o.len * o.wid, 0);
    const extra = mode === "work" ? `<div class="stat"><dt>材料費の合計（金物・塗料込み）</dt><dd>${yen(woodCost + sumCost(materialsOf(work, dims).filter(m => m.kind !== "wood")))}</dd></div>`
      : `<div class="stat"><dt>使える端材</dt><dd>${plan.offcuts.length}<small>本</small></dd></div>`;
    $("#stats").innerHTML = `
      <div class="stat"><dt>購入する木材</dt><dd>${plan.sheets.length}<small>本・枚</small></dd></div>
      <div class="stat"><dt>木材費</dt><dd>${yen(woodCost)}</dd></div>
      <div class="stat"><dt>材料の使用率</dt><dd>${Math.round(plan.yieldRate * 100)}<small>%</small></dd></div>${extra}`;
    $("#stock-body").innerHTML = mats.map(m => `<tr><td><strong>${esc(m.name)}</strong></td><td>${esc(m.spec)}</td><td class="num">${m.qty}${m.unit}</td><td class="num">${yen(m.price)}</td><td class="num">${yen(m.price * m.qty)}</td></tr>`).join("");

    // 配置パターンの比較
    $("#patterns").innerHTML = model.all.map(a => {
      const on = a.strategy === plan.strategy, rec = a.strategy === model.best.strategy;
      return `<button type="button" class="pattern ${on ? "is-on" : ""}" role="radio" aria-checked="${on}" data-strategy="${a.strategy}">
        <span class="pattern__name">${esc(CUT_STRATEGIES[a.strategy].name)}${rec ? `<span class="badge badge--accent">おすすめ</span>` : ""}</span>
        <span class="pattern__desc">${esc(CUT_STRATEGIES[a.strategy].desc)}</span>
        <dl class="pattern__nums"><div><dt>木材</dt><dd>${a.sheets.length}本</dd></div><div><dt>木材費</dt><dd>${yen(a.cost)}</dd></div><div><dt>使用率</dt><dd>${Math.round(a.yieldRate * 100)}%</dd></div><div><dt>端材</dt><dd>${a.offcuts.length}本</dd></div></dl>
      </button>`;
    }).join("");
    const same = model.all.every(a => a.sheets.length === model.best.sheets.length && a.cost === model.best.cost);
    $("#pattern-name").textContent = CUT_STRATEGIES[plan.strategy].name;

    // 部品リスト・凡例
    $("#parts-body").innerHTML = model.parts.map((p, i) => `<tr><td><span class="badge" style="background:${PALETTE[i % PALETTE.length]};color:#2B2420">P${i + 1}</span></td><td><strong>${esc(p.name)}</strong></td><td class="num">${p.len} × ${p.wid} × ${p.t}</td><td class="num">${p.qty}</td><td>${esc(model.stockOf(p.stock).name)}</td></tr>`).join("");
    $("#legend").innerHTML = model.parts.map((p, i) => `<span><i style="background:${PALETTE[i % PALETTE.length]}"></i>P${i + 1} ${esc(p.name)}</span>`).join("") + `<span><i style="background-image:repeating-linear-gradient(45deg,#ddd 0 3px,#f6f6f6 3px 7px)"></i>端材</span>`;

    let exaggerated = false;
    $("#sheets").innerHTML = plan.sheets.map((sh, i) => {
      const { svg, ex } = sheetSVG(plan, sh, i);
      exaggerated = exaggerated || ex;
      const used = sh.strips.reduce((s, st) => s + st.pieces.reduce((a, p) => a + p.len * p.wid, 0), 0);
      return `<figure class="cut-sheet"><figcaption class="cut-sheet__head"><strong>${i + 1}. ${esc(sh.stock.name)}（${sh.stock.t}×${sh.stock.wid}×${sh.stock.len}mm）</strong><span>部品${sh.strips.reduce((s, st) => s + st.pieces.length, 0)}個／使用率 ${Math.round(used / (sh.stock.len * sh.stock.wid) * 100)}%</span></figcaption>${svg}</figure>`;
    }).join("");
    $("#diagram-note").textContent = `切りしろ ${plan.kerf}mm${plan.trim ? `・両端の切り落とし ${plan.trim}mm` : ""}で計算しています。部品は木目方向をそろえるため回転させていません。` +
      (same ? "今回の部品では、どの配置パターンでも本数・費用は同じです。" : "") + (exaggerated ? "細い角材は見やすいよう幅方向を拡大して表示しています（寸法の数値は実寸です）。" : "");

    // 端材
    $("#offcuts").innerHTML = plan.offcuts.length ? `<ul class="offcut-list">${plan.offcuts.map(o => `<li><span class="badge">${o.sheet + 1}本目</span><strong>${o.len} × ${o.wid} × ${o.t}mm</strong><small>${esc(model.stockOf(o.stockId).name)}</small></li>`).join("")}</ul>
      <p class="hint">端材の合計面積は、購入する木材の約${Math.round(offArea / plan.sheets.reduce((s, sh) => s + sh.stock.len * sh.stock.wid, 0) * 100)}%です。コースターやスマホスタンドなど、小さな作品に活用できます。</p>`
      : `<div class="empty empty--sm"><p>使える大きさの端材はありません（ほとんどむだなく使えています）。</p></div>`;

    $("#print-head").innerHTML = `<h1 style="font-size:1.3rem">${esc(model.title)}</h1><p>${esc(model.sub)}　／　配置：${esc(CUT_STRATEGIES[plan.strategy].name)}　／　切りしろ ${plan.kerf}mm${plan.trim ? `・切り落とし ${plan.trim}mm` : ""}</p>`;
    model.plan = plan;
  }
  $("#patterns").addEventListener("click", e => {
    const b = e.target.closest("[data-strategy]"); if (!b) return;
    chosen = b.dataset.strategy; render(); $(`[data-strategy="${chosen}"]`).focus();
  });
  $("#patterns").addEventListener("keydown", e => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault(); const keys = Object.keys(CUT_STRATEGIES), cur = keys.indexOf(model.plan.strategy);
    chosen = keys[(cur + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : keys.length - 1)) % keys.length]; render(); $(`[data-strategy="${chosen}"]`).focus();
  });
  document.addEventListener("click", e => { if (e.target.closest("[data-sample]")) $("#sample-parts").click(); });

  /* 1枚（1本）の木材を SVG で描く。長さ方向を横軸にとる */
  function sheetSVG(plan, sh, idx, forExport = false) {
    const st = sh.stock, W = 1000, padL = 46, padT = 34, padR = 16, padB = 16;
    const sx = (W - padL - padR) / st.len;
    let sy = sx, ex = false;
    if (st.wid * sy < 80) { sy = 80 / st.wid; ex = true; }
    const bw = st.len * sx, bh = st.wid * sy, H = padT + bh + padB;
    const pieces = sh.strips.flatMap(s => s.pieces);
    const rects = pieces.map(p => {
      const n = p.pi, x = padL + p.x * sx, y = padT + p.y * sy, w = p.len * sx, h = p.wid * sy;
      const label = `${p.name}`, dim = `${p.len}×${p.wid}`;
      const fs = Math.max(12, Math.min(22, h / 3));
      const fits2 = w > Math.max(label.length * fs * 1.05, dim.length * fs * .62) + 10 && h >= fs * 2.6;
      const fits1 = w > (`P${n + 1} ${dim}`).length * fs * .62 + 8;
      const txt = fits2
        ? `<text x="${x + w / 2}" y="${y + h / 2 - fs * .25}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#2B2420">${esc(label)}</text><text x="${x + w / 2}" y="${y + h / 2 + fs * 1.05}" text-anchor="middle" font-size="${fs * .9}" fill="#4a3f38">${dim}</text>`
        : fits1 ? `<text x="${x + w / 2}" y="${y + h / 2 + fs * .35}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#2B2420">P${n + 1} ${dim}</text>`
        : `<text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#2B2420">P${n + 1}</text>`;
      return `<g><title>${esc(p.name)} ${p.len}×${p.wid}mm</title><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PALETTE[n % PALETTE.length]}" stroke="#6B4429" stroke-width="1.2"/>${txt}</g>`;
    }).join("");
    // 切り落とし（両端）
    const trimR = plan.trim && !sh.full ? `<rect x="${padL}" y="${padT}" width="${plan.trim * sx}" height="${bh}" fill="#CDBFAE" opacity=".7"/><rect x="${padL + bw - plan.trim * sx}" y="${padT}" width="${plan.trim * sx}" height="${bh}" fill="#CDBFAE" opacity=".7"/>` : "";
    const restL = sh.full ? st.len - sh.strips[0].len : st.len - plan.trim - sh.usedL;
    const rest = restL > 5 ? `<text x="${padL + (sh.usedL + restL / 2) * sx}" y="${padT + bh / 2 + 4}" text-anchor="middle" font-size="14" fill="#8C8177">${restL * sx > 90 ? `端材 ${Math.round(restL)}mm` : ""}</text>` : "";
    const id = `hatch${idx}${forExport ? "x" : ""}`;
    const svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="'Hiragino Sans','Yu Gothic','Meiryo',sans-serif" role="img" aria-label="${esc(st.name)} ${idx + 1}本目の木取り図">
      <defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#F7F3EE"/><line x1="0" y1="0" x2="0" y2="8" stroke="#DDD3C6" stroke-width="3"/></pattern></defs>
      <rect x="${padL}" y="${padT}" width="${bw}" height="${bh}" fill="url(#${id})" stroke="#8A5A3B" stroke-width="1.5"/>
      ${trimR}${rects}${rest}
      <line x1="${padL}" y1="${padT - 14}" x2="${padL + bw}" y2="${padT - 14}" stroke="#8C8177"/><line x1="${padL}" y1="${padT - 19}" x2="${padL}" y2="${padT - 9}" stroke="#8C8177"/><line x1="${padL + bw}" y1="${padT - 19}" x2="${padL + bw}" y2="${padT - 9}" stroke="#8C8177"/>
      <text x="${padL + bw / 2}" y="${padT - 19}" text-anchor="middle" font-size="15" fill="#5C524A">${st.len}mm</text>
      <line x1="${padL - 14}" y1="${padT}" x2="${padL - 14}" y2="${padT + bh}" stroke="#8C8177"/>
      <text x="${padL - 20}" y="${padT + bh / 2}" text-anchor="middle" font-size="15" fill="#5C524A" transform="rotate(-90 ${padL - 20} ${padT + bh / 2})">${st.wid}</text>
    </svg>`;
    return { svg, ex, H, W };
  }

  /* ================= 印刷・PNG保存 ================= */
  $("#print-btn").addEventListener("click", () => print());
  $("#png-btn").addEventListener("click", async () => {
    const btn = $("#png-btn"), plan = model.plan; btn.disabled = true; btn.textContent = "作成中…";
    try {
      const W = 1000, gap = 24, head = 90;
      const parts = plan.sheets.map((sh, i) => sheetSVG(plan, sh, i, true));
      const H = head + parts.reduce((s, p) => s + p.H + 30 + gap, 0);
      let y = head, body = "";
      plan.sheets.forEach((sh, i) => {
        body += `<text x="20" y="${y + 18}" font-size="14" font-weight="700" fill="#2B2420">${i + 1}. ${esc(sh.stock.name)}（${sh.stock.t}×${sh.stock.wid}×${sh.stock.len}mm）</text>`;
        body += `<g transform="translate(0 ${y + 26})">${parts[i].svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>`;
        y += parts[i].H + 30 + gap;
      });
      const sub = `${model.sub}　（切りしろ ${plan.kerf}mm${plan.trim ? `・切り落とし ${plan.trim}mm` : ""}）`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Hiragino Sans','Yu Gothic','Meiryo',sans-serif"><rect width="100%" height="100%" fill="#ffffff"/>
        <text x="20" y="38" font-size="22" font-weight="700" fill="#2B2420">${esc(model.title)}</text><text x="20" y="66" font-size="13" fill="#5C524A">${esc(sub)}</text>${body}
        <text x="${W - 20}" y="${H - 8}" text-anchor="end" font-size="11" fill="#8C8177">TEKOBA DIY 木取り図メーカー</text></svg>`;
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await img.decode();
      const scale = 2, c = document.createElement("canvas"); c.width = W * scale; c.height = H * scale;
      const ctx = c.getContext("2d"); ctx.scale(scale, scale); ctx.drawImage(img, 0, 0);
      const blob = await new Promise(r => c.toBlob(r, "image/png"));
      if (!blob) throw new Error("PNGを作成できませんでした");
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = mode === "work" ? `kidorizu-${work.id}.png` : "kidorizu-custom.png";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast("木取り図をPNG画像で保存しました");
    } catch (e) {
      toast("PNG画像を作成できませんでした。印刷機能をご利用ください");
    } finally { btn.disabled = false; btn.textContent = "PNG画像で保存"; }
  });

  fillOpts(); fillStock(); drawPartsEdit(); buildForm(); setMode(mode);
})();
