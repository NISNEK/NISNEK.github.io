/* 工具ガイド（絞り込み・検索）＋ 材料費シミュレーター */
(() => {
  /* ----- 工具ガイド ----- */
  const usedBy = id => WORKS.filter(w => w.tools.includes(id));
  const LV_LABEL = { 1: "まず揃えたい", 2: "あると便利", 3: "本格派" };
  let lv = "";
  function renderTools() {
    const words = normalize($("#tool-q").value).split(" ").filter(Boolean);
    const list = TOOLS.filter(t => (!lv || t.level === +lv) && words.every(k => normalize(`${t.name} ${t.type} ${t.note}`).includes(k)));
    $("#tool-count").textContent = list.length;
    $("#tool-empty").hidden = list.length > 0;
    $("#tool-grid").innerHTML = list.map(t => {
      const n = usedBy(t.id).length;
      return `<article class="tool-card reveal" id="tool-${t.id}">
        <div class="tool-card__top"><span class="tool-card__type">${esc(t.type)}</span><span class="tag">${LV_LABEL[t.level]}</span></div>
        <h3>${highlight(t.name, $("#tool-q").value.trim())}</h3>
        <p>${esc(t.note)}</p>
        <div class="tool-card__price">価格帯の目安：${esc(t.price)}</div>
        ${n ? `<a class="link-arrow" style="font-size:.85rem" href="works.html?tool=${t.id}">この工具を使う作品（${n}件）${icon("arrow")}</a>` : `<span class="tool-card__used">掲載作品での使用なし</span>`}
      </article>`;
    }).join("");
    observeReveal($("#tool-grid"));
  }
  $("#tool-level").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    lv = b.dataset.lv; $$("#tool-level button").forEach(x => x.setAttribute("aria-pressed", x === b)); renderTools();
  });
  $("#tool-q").addEventListener("input", renderTools);
  renderTools();
  // 作品ページから #tool-xxx で来たときは該当カードを強調
  const hashTool = location.hash.startsWith("#tool-") && $(location.hash);
  if (hashTool) { hashTool.classList.add("is-highlight", "is-visible"); setTimeout(() => hashTool.scrollIntoView({ behavior: "smooth", block: "center" }), 100); setTimeout(() => hashTool.classList.remove("is-highlight"), 2600); }

  /* ----- 材料費シミュレーター ----- */
  const KEY = "tekoba:budget";
  let data = store.get(KEY, { items: [], limit: "" });
  const save = () => store.set(KEY, data);
  const sel = $("#import");
  sel.innerHTML += WORKS.map(w => `<option value="${w.id}">${esc(w.title)}（${yen(workCost(w))}）</option>`).join("");

  function renderBudget() {
    const list = $("#budget-list");
    list.innerHTML = data.items.map((it, i) => `<li class="budget-item">
      <span>${esc(it.name)}</span>
      <span class="bi-meta">${yen(it.price)} × ${it.qty}</span>
      <span class="bi-sub">${yen(it.price * it.qty)}</span>
      <button type="button" class="del-btn" data-del="${i}" aria-label="${esc(it.name)}を削除">${icon("trash")}</button></li>`).join("");
    $("#budget-empty").hidden = data.items.length > 0;
    const total = data.items.reduce((s, it) => s + it.price * it.qty, 0);
    $("#b-total").textContent = yen(total);
    $("#b-count").textContent = `${data.items.length}品目`;
    const limit = +data.limit, bar = $("#budget-bar"), st = $("#budget-status");
    if (limit > 0) {
      const over = total > limit;
      bar.firstElementChild.style.width = `${Math.min(100, (total / limit) * 100)}%`;
      bar.classList.toggle("is-over", over); st.classList.toggle("is-over", over);
      st.textContent = over ? `予算を ${yen(total - limit)} オーバーしています` : `残り ${yen(limit - total)}（予算の${Math.round((total / limit) * 100)}%を使用）`;
    } else {
      bar.firstElementChild.style.width = "0"; bar.classList.remove("is-over"); st.classList.remove("is-over");
      st.textContent = "予算を入力すると残額を表示します。";
    }
    save();
  }

  // 入力チェック付きの追加フォーム
  const f = $("#budget-form"), nameI = $("#b-name"), priceI = $("#b-price"), qtyI = $("#b-qty");
  const setErr = (input, bad) => { input.closest(".field").classList.toggle("has-error", bad); input.setAttribute("aria-invalid", bad); if (bad) input.setAttribute("aria-describedby", input.id + "-err"); };
  f.addEventListener("submit", e => {
    e.preventDefault();
    const name = nameI.value.trim(), price = priceI.value === "" ? NaN : +priceI.value, qty = +qtyI.value;
    const bad = [[nameI, !name], [priceI, !(price >= 0) || !Number.isFinite(price)], [qtyI, !(qty >= 1) || !Number.isInteger(qty)]];
    bad.forEach(([i, b]) => setErr(i, b));
    const first = bad.find(([, b]) => b); if (first) { first[0].focus(); return; }
    data.items.push({ name, price: Math.round(price), qty });
    nameI.value = ""; priceI.value = ""; qtyI.value = 1; nameI.focus();
    renderBudget(); toast(`「${esc(name)}」を追加しました`);
  });
  [nameI, priceI, qtyI].forEach(i => i.addEventListener("input", () => setErr(i, false)));
  $("#budget-list").addEventListener("click", e => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    const [removed] = data.items.splice(+b.dataset.del, 1); renderBudget(); toast(`「${esc(removed.name)}」を削除しました`);
  });
  const limitI = $("#b-limit"); limitI.value = data.limit;
  limitI.addEventListener("input", () => { data.limit = limitI.value === "" ? "" : Math.max(0, Math.round(+limitI.value)); renderBudget(); });

  function importWork(id) {
    const w = getWork(id); if (!w) return;
    w.materials.forEach(m => data.items.push({ name: `${m.name}（${m.spec}）`, price: m.price, qty: m.qty }));
    renderBudget(); toast(`「${esc(w.title)}」の材料${w.materials.length}点を読み込みました`);
  }
  $("#import-btn").addEventListener("click", () => { if (!sel.value) { sel.focus(); toast("読み込む作品を選択してください"); return; } importWork(sel.value); });

  let clearArmed = false, armTimer;
  $("#b-clear").addEventListener("click", e => {
    if (!data.items.length) return;
    if (!clearArmed) { clearArmed = true; e.currentTarget.textContent = "もう一度押して削除"; armTimer = setTimeout(() => { clearArmed = false; $("#b-clear").textContent = "すべて削除"; }, 3000); return; }
    clearTimeout(armTimer); clearArmed = false; e.currentTarget.textContent = "すべて削除";
    data.items = []; renderBudget(); toast("すべて削除しました");
  });
  $("#b-print").addEventListener("click", () => print());

  // 作品ページの「シミュレーターで編集」から来た場合
  const imp = new URLSearchParams(location.search).get("import");
  if (imp && getWork(imp)) {
    importWork(imp); sel.value = imp;
    history.replaceState(null, "", "tools.html#budget");
  }
  renderBudget();
})();
