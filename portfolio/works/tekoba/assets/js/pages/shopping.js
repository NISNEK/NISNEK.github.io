/* 買い物リスト：作品ごとの材料チェック（LocalStorage に保存） */
(() => {
  const list = $("#shop-list"), addSel = $("#add-select");

  let first = true;
  function render() {
    const data = Shopping.data();
    addSel.innerHTML = `<option value="">作品を選択…</option>` + WORKS.filter(w => !data.works.includes(w.id)).map(w => `<option value="${w.id}">${esc(w.title)}（${yen(workCost(w))}）</option>`).join("");
    let allItems = 0, allDone = 0, allTotal = 0, allRemain = 0;

    list.innerHTML = data.works.map(id => {
      const w = getWork(id), d = getDims(w), mats = materialsOf(w, d);
      const checked = new Set(data.checked[id] || []);
      const done = mats.filter(m => checked.has(m.key));
      const total = sumCost(mats), paid = sumCost(done), pct = mats.length ? Math.round(done.length / mats.length * 100) : 0;
      allItems += mats.length; allDone += done.length; allTotal += total; allRemain += total - paid;
      return `<article class="shop-work ${first ? "reveal" : ""}" id="w-${id}">
        <div class="shop-work__head">
          <img src="${workImage(w)}" alt="">
          <div><h2><a href="work.html?id=${id}">${esc(w.title)}</a></h2>
            <p class="sub">${isCustomDims(w) ? `<span class="badge badge--warn">カスタム寸法</span>${w.dims.map(x => `${x.label} ${d[x.key]}${x.unit}`).join("・")}` : "標準の寸法"}${w.parts ? `<a class="text-btn no-print" href="cutplan.html?id=${id}">寸法を変更</a>` : ""}</p></div>
          <div class="btn-row no-print">
            <button type="button" class="btn btn--light btn--sm" data-all="${id}">${done.length === mats.length ? "チェックを外す" : "すべて購入済み"}</button>
            <button type="button" class="btn btn--light btn--sm" data-remove="${id}" aria-label="${esc(w.title)}を買い物リストから削除">削除</button>
          </div>
        </div>
        <div class="shop-progress"><span>購入済み ${done.length} / ${mats.length}品目</span><div class="progress" role="progressbar" aria-label="${esc(w.title)}の購入状況" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div><strong>${pct}%</strong></div>
        <ul class="shop-list">${mats.map(m => `
          <li class="shop-item ${checked.has(m.key) ? "is-done" : ""}">
            <label><input type="checkbox" data-w="${id}" data-k="${m.key}" ${checked.has(m.key) ? "checked" : ""}>
            <span class="nm">${esc(m.name)}<small>${esc(m.spec)}${m.kind === "wood" ? "・木取り図から算出" : ""}</small></span></label>
            <span class="q">${yen(m.price)} × ${m.qty}${m.unit}</span>
            <span class="p">${yen(m.price * m.qty)}</span>
          </li>`).join("")}</ul>
        <div class="shop-work__foot"><span class="tot">合計 <strong>${yen(total)}</strong></span><span class="tot">購入済み ${yen(paid)}　／　残り <strong style="color:${total - paid ? "var(--accent-d)" : "var(--green)"}">${yen(total - paid)}</strong></span></div>
      </article>`;
    }).join("");

    if (!data.works.length) {
      const picks = WORKS.filter(w => w.level === 1).sort((a, b) => workCost(a) - workCost(b)).slice(0, 3);
      list.innerHTML = `<div class="empty">${icon("box")}<h3>買い物リストは空です</h3><p>作品ページの「買い物リストに追加」ボタンか、上の選択欄から作品を追加してください。<br>試しに、はじめての方向けの作品を追加してみましょう。</p>
        <div class="btn-row" style="justify-content:center">${picks.map(w => `<button type="button" class="btn btn--light btn--sm" data-quick="${w.id}">＋ ${esc(w.title)}</button>`).join("")}</div></div>`;
    }
    const pct = allItems ? Math.round(allDone / allItems * 100) : 0;
    $("#shop-stats").innerHTML = `
      <div class="stat"><dt>作品数</dt><dd>${data.works.length}<small>作品</small></dd></div>
      <div class="stat"><dt>購入済み</dt><dd>${allDone}<small>/ ${allItems}品目</small></dd></div>
      <div class="stat"><dt>材料費の合計</dt><dd>${yen(allTotal)}</dd></div>
      <div class="stat"><dt>残りの金額</dt><dd style="color:var(--accent-d)">${yen(allRemain)}</dd></div>`;
    $("#all-bar span").style.width = pct + "%"; $("#all-bar").setAttribute("aria-valuenow", pct); $("#all-pct").textContent = pct + "%";
    if (first) observeReveal(list); first = false;
  }

  list.addEventListener("change", e => {
    const t = e.target; if (!t.dataset.k) return;
    Shopping.setChecked(t.dataset.w, t.dataset.k, t.checked);
    const y = scrollY; render(); scrollTo(0, y);
    const again = $(`[data-w="${t.dataset.w}"][data-k="${t.dataset.k}"]`); again && again.focus({ preventScroll: true });
    const w = getWork(t.dataset.w), mats = materialsOf(w, getDims(w));
    if (mats.every(m => Shopping.isChecked(w.id, m.key))) toast(`「${esc(w.title)}」の材料がすべてそろいました！ <a href="make.html?id=${w.id}">制作をはじめる</a>`);
  });
  list.addEventListener("click", e => {
    const all = e.target.closest("[data-all]");
    if (all) {
      const w = getWork(all.dataset.all), mats = materialsOf(w, getDims(w)), d = Shopping.data();
      const done = mats.every(m => (d.checked[w.id] || []).includes(m.key));
      d.checked[w.id] = done ? [] : mats.map(m => m.key); Shopping.save(d); const y = scrollY; render(); scrollTo(0, y); return;
    }
    const rm = e.target.closest("[data-remove]");
    if (rm) {
      const id = rm.dataset.remove, before = Shopping.data();
      Shopping.remove(id); render();
      toast(`「${esc(getWork(id).title)}」を削除しました <a href="#" id="undo">元に戻す</a>`);
      $("#undo").addEventListener("click", ev => { ev.preventDefault(); Shopping.save(before); render(); toast("元に戻しました"); });
      return;
    }
    const q = e.target.closest("[data-quick]");
    if (q) { Shopping.add(q.dataset.quick); render(); toast("買い物リストに追加しました"); }
  });
  $("#add-btn").addEventListener("click", () => {
    if (!addSel.value) { addSel.focus(); toast("追加する作品を選択してください"); return; }
    const id = addSel.value; Shopping.add(id); render(); toast("買い物リストに追加しました");
    $(`#w-${id}`).scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#print-btn").addEventListener("click", () => print());
  addEventListener("storage", e => { if (e.key === Shopping.KEY || e.key === DIMS_KEY) render(); });

  render();
  // 作品ページなどから #w-作品ID で来たときは該当作品を強調
  const t = location.hash && $(location.hash);
  if (t) { t.classList.add("is-target", "is-visible"); setTimeout(() => t.scrollIntoView({ block: "start" }), 50); setTimeout(() => t.classList.remove("is-target"), 2500); }
})();
