/* FAQ：キーワード検索（ハイライト）＋カテゴリー切り替え */
(() => {
  const cats = ["すべて", ...new Set(FAQS.map(f => f.cat))];
  let cat = "すべて";
  const qI = $("#faq-q");
  function render() {
    const q = qI.value.trim(), words = normalize(q).split(" ").filter(Boolean);
    const matchQ = f => words.every(k => normalize(f.q + " " + f.a).includes(k));
    $("#faq-nav").innerHTML = cats.map(c => {
      const n = FAQS.filter(f => (c === "すべて" || f.cat === c) && matchQ(f)).length;
      return `<button type="button" data-cat="${c}" aria-pressed="${c === cat}">${c}<span class="count">${n}</span></button>`;
    }).join("");
    const list = FAQS.map((f, i) => [f, i]).filter(([f]) => (cat === "すべて" || f.cat === cat) && matchQ(f));
    $("#faq-count").textContent = list.length;
    $("#faq-list").innerHTML = list.map(([f, i]) => faqItem(f, i, q)).join("");
    $("#faq-empty").hidden = list.length > 0;
    // 検索中は回答を開いて見せる
    if (words.length) $$(".faq-q", $("#faq-list")).forEach(b => b.setAttribute("aria-expanded", "true"));
    observeReveal($("#faq-list"));
  }
  $("#faq-nav").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; cat = b.dataset.cat; render(); });
  qI.addEventListener("input", render);
  render();
})();
