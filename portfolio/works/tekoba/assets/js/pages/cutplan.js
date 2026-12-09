/* 木取り図メーカー：寸法入力 → 木取り計算 → SVG描画・印刷・PNG保存 */
(() => {
  const cutWorks = WORKS.filter(w => w.parts && w.dims);
  const sel = $("#work-select"), form = $("#dims-form");
  const PALETTE = ["#E8B07E", "#9DBB8E", "#E3967A", "#8FB3BE", "#E7C66B", "#B9A2CF", "#D7A98C", "#A7C4A0"];
  let work, dims, lastPlan;

  sel.innerHTML = cutWorks.map(w => `<option value="${w.id}">${esc(w.title)}</option>`).join("");
  const qid = new URLSearchParams(location.search).get("id");
  work = getWork(qid);
  if (!work || !work.parts) {
    if (qid && getWork(qid)) $("#info").innerHTML = `<div class="notice notice--info" style="margin-bottom:20px">${icon("alert")}<span>「${esc(getWork(qid).title)}」は木材を切り出さない作品のため、木取り図はありません。ほかの作品を選んでください。</span></div>`;
    work = cutWorks[0];
  }
  sel.value = work.id;

  /* ---------- 入力フォーム ---------- */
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
    const raw = t.dataset.range ? t.value : t.value;
    const err = validateDim(spec, raw);
    field.classList.toggle("has-error", !!err); $(`#err-${key}`).textContent = err;
    $(`[data-num="${key}"]`).setAttribute("aria-invalid", !!err);
    if (err) { renderInvalid(); return; }
    if (t.dataset.num) $(`[data-range="${key}"]`).value = raw;
    dims[key] = Number(raw);
    clearTimeout(timer); timer = setTimeout(() => { saveDims(work, dims); render(); }, 80);
  });
  sel.addEventListener("change", () => {
    work = getWork(sel.value); history.replaceState(null, "", `?id=${work.id}`);
    $("#errors").innerHTML = ""; $("#info").innerHTML = ""; buildForm(); render();
  });
  $("#reset-dims").addEventListener("click", () => { clearDims(work); buildForm(); render(); toast("寸法を初期値に戻しました"); });

  function renderInvalid() {
    $("#errors").innerHTML = `<div class="notice notice--error" style="margin-bottom:20px">${icon("alert")}<span>入力値に誤りがあります。左の入力欄を修正すると、木取り図が更新されます（現在は最後の正しい寸法の結果を表示しています）。</span></div>`;
  }

  /* ---------- 計算結果の表示 ---------- */
  function render() {
    const plan = planCut(work, dims); lastPlan = plan;
    const mats = materialsOf(work, dims).filter(m => m.kind === "wood");
    const woodCost = sumCost(mats), total = workCost(work, dims);
    const partIndex = new Map(plan.parts.map((p, i) => [i, i]));
    $("#errors").innerHTML = plan.errors.length ? `<div class="notice notice--error" style="margin-bottom:20px">${icon("alert")}<span>${plan.errors.map(esc).join("<br>")}</span></div>` : "";
    $("#custom-badge").hidden = !isCustomDims(work);
    const size = workSize(work, dims);
    $("#stats").innerHTML = `
      <div class="stat"><dt>必要な木材</dt><dd>${plan.sheets.length}<small>本・枚</small></dd></div>
      <div class="stat"><dt>木材費</dt><dd>${yen(woodCost)}</dd></div>
      <div class="stat"><dt>材料の使用率</dt><dd>${Math.round(plan.yieldRate * 100)}<small>%</small></dd></div>
      <div class="stat"><dt>材料費の合計（金物・塗料込み）</dt><dd>${yen(total)}</dd></div>`;
    $("#stock-body").innerHTML = mats.map(m => `<tr><td><strong>${esc(m.name)}</strong></td><td>${esc(m.spec)}</td><td class="num">${m.qty}${m.unit}</td><td class="num">${yen(m.price)}</td><td class="num">${yen(m.price * m.qty)}</td></tr>`).join("");
    $("#parts-body").innerHTML = plan.parts.map((p, i) => `<tr><td><span class="badge" style="background:${PALETTE[i % PALETTE.length]};color:#2B2420">P${i + 1}</span></td><td><strong>${esc(p.name)}</strong></td><td class="num">${p.len} × ${p.wid} × ${p.t}</td><td class="num">${p.qty}</td><td>${esc(STOCKS[p.stock].name)}</td></tr>`).join("");
    $("#legend").innerHTML = plan.parts.map((p, i) => `<span><i style="background:${PALETTE[i % PALETTE.length]}"></i>P${i + 1} ${esc(p.name)}</span>`).join("") + `<span><i style="background-image:repeating-linear-gradient(45deg,#ddd 0 3px,#f6f6f6 3px 7px)"></i>端材</span>`;
    $("#kerf").textContent = KERF;
    let exaggerated = false;
    $("#sheets").innerHTML = plan.sheets.map((sh, i) => {
      const { svg, ex } = sheetSVG(sh, i, plan.sheets.length);
      exaggerated = exaggerated || ex;
      const used = sh.strips.reduce((s, st) => s + st.pieces.reduce((a, p) => a + p.len * p.wid, 0), 0);
      return `<figure class="cut-sheet"><figcaption class="cut-sheet__head"><strong>${i + 1}. ${esc(sh.stock.name)}（${sh.stock.t}×${sh.stock.wid}×${sh.stock.len}mm）</strong><span>部品${sh.strips.reduce((s, st) => s + st.pieces.length, 0)}個／使用率 ${Math.round(used / (sh.stock.len * sh.stock.wid) * 100)}%</span></figcaption>${svg}</figure>`;
    }).join("") || `<div class="empty"><h3>表示できる木取り図がありません</h3><p>寸法を見直してください。</p></div>`;
    $("#scale-note").textContent = exaggerated ? "細い角材は見やすいよう幅方向を拡大して表示しています（寸法の数値は実寸です）。" : "";
    $("#print-head").innerHTML = `<h1 style="font-size:1.3rem">${esc(work.title)}　木取り図</h1><p>${work.dims.map(x => `${x.label}：${dims[x.key]}${x.unit}`).join("　")}　／　完成サイズ：${fmtSize(size)}</p>`;
  }

  /* 1枚（1本）の木材を SVG で描く。長さ方向を横軸にとる */
  function sheetSVG(sh, idx, total, forExport = false) {
    const st = sh.stock, W = 1000, padL = 46, padT = 34, padR = 16, padB = 16;
    const sx = (W - padL - padR) / st.len;
    let sy = sx, ex = false;
    if (st.wid * sy < 80) { sy = 80 / st.wid; ex = true; }
    const bw = st.len * sx, bh = st.wid * sy, H = padT + bh + padB;
    const pieces = sh.strips.flatMap(s => s.pieces);
    const partNo = p => lastPlan.parts.findIndex(x => x.name === p.name && x.stock === p.stock && x.len === p.len && x.wid === p.wid);
    const rects = pieces.map(p => {
      const n = partNo(p), x = padL + p.x * sx, y = padT + p.y * sy, w = p.len * sx, h = p.wid * sy;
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
    // 端材（長さ方向の残り）
    const restL = st.len - sh.usedL;
    const rest = restL > 5 ? `<text x="${padL + (sh.usedL + restL / 2) * sx}" y="${padT + bh / 2 + 4}" text-anchor="middle" font-size="14" fill="#8C8177">${restL > 90 ? `端材 ${Math.round(restL)}mm` : ""}</text>` : "";
    const id = `hatch${idx}${forExport ? "x" : ""}`;
    const svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="'Hiragino Sans','Yu Gothic','Meiryo',sans-serif" role="img" aria-label="${esc(st.name)} ${idx + 1}本目の木取り図">
      <defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#F7F3EE"/><line x1="0" y1="0" x2="0" y2="8" stroke="#DDD3C6" stroke-width="3"/></pattern></defs>
      <rect x="${padL}" y="${padT}" width="${bw}" height="${bh}" fill="url(#${id})" stroke="#8A5A3B" stroke-width="1.5"/>
      ${rects}${rest}
      <line x1="${padL}" y1="${padT - 14}" x2="${padL + bw}" y2="${padT - 14}" stroke="#8C8177"/><line x1="${padL}" y1="${padT - 19}" x2="${padL}" y2="${padT - 9}" stroke="#8C8177"/><line x1="${padL + bw}" y1="${padT - 19}" x2="${padL + bw}" y2="${padT - 9}" stroke="#8C8177"/>
      <text x="${padL + bw / 2}" y="${padT - 19}" text-anchor="middle" font-size="15" fill="#5C524A">${st.len}mm</text>
      <line x1="${padL - 14}" y1="${padT}" x2="${padL - 14}" y2="${padT + bh}" stroke="#8C8177"/>
      <text x="${padL - 20}" y="${padT + bh / 2}" text-anchor="middle" font-size="15" fill="#5C524A" transform="rotate(-90 ${padL - 20} ${padT + bh / 2})">${st.wid}</text>
    </svg>`;
    return { svg, ex, H, W };
  }

  /* ---------- 印刷・PNG保存 ---------- */
  $("#print-btn").addEventListener("click", () => print());
  $("#png-btn").addEventListener("click", async () => {
    const btn = $("#png-btn"); btn.disabled = true;
    try {
      const W = 1000, gap = 24, head = 90;
      const parts = lastPlan.sheets.map((sh, i) => sheetSVG(sh, i, lastPlan.sheets.length, true));
      const H = head + parts.reduce((s, p) => s + p.H + 30 + gap, 0);
      let y = head, body = "";
      lastPlan.sheets.forEach((sh, i) => {
        body += `<text x="20" y="${y + 18}" font-size="14" font-weight="700" fill="#2B2420">${i + 1}. ${esc(sh.stock.name)}（${sh.stock.t}×${sh.stock.wid}×${sh.stock.len}mm）</text>`;
        body += `<g transform="translate(0 ${y + 26})">${parts[i].svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>`;
        y += parts[i].H + 30 + gap;
      });
      const title = `${work.title}　木取り図`;
      const sub = work.dims.map(x => `${x.label} ${dims[x.key]}${x.unit}`).join(" ／ ") + `　（切りしろ ${KERF}mm）`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Hiragino Sans','Yu Gothic','Meiryo',sans-serif"><rect width="100%" height="100%" fill="#ffffff"/>
        <text x="20" y="38" font-size="22" font-weight="700" fill="#2B2420">${esc(title)}</text><text x="20" y="66" font-size="13" fill="#5C524A">${esc(sub)}</text>${body}
        <text x="${W - 20}" y="${H - 8}" text-anchor="end" font-size="11" fill="#8C8177">TEKOBA DIY 木取り図メーカー</text></svg>`;
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await img.decode();
      const scale = 2, c = document.createElement("canvas"); c.width = W * scale; c.height = H * scale;
      const ctx = c.getContext("2d"); ctx.scale(scale, scale); ctx.drawImage(img, 0, 0);
      const blob = await new Promise(r => c.toBlob(r, "image/png"));
      if (!blob) throw new Error("PNGを作成できませんでした");
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `kidorizu-${work.id}.png`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast("木取り図をPNG画像で保存しました");
    } catch (e) {
      toast("PNG画像を作成できませんでした。印刷機能をご利用ください");
    } finally { btn.disabled = false; }
  });

  buildForm(); render();
})();
