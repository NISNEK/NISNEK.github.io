/* トップページ */
(() => {
  // カテゴリー（件数つき）
  $("#cat-grid").innerHTML = CATEGORIES.map(c => {
    const n = WORKS.filter(w => w.category === c.id).length;
    return `<a class="cat-card reveal" href="works.html?cat=${c.id}" title="${esc(c.desc)}">
      <span class="cat-card__icon">${icon(c.icon)}</span><span class="cat-card__name">${c.name}</span><span class="cat-card__count">${n}作品</span></a>`;
  }).join("");

  // 新着作品 6件
  const latest = [...WORKS].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  $("#new-works").innerHTML = latest.map(w => workCard(w)).join("");

  // 人気キーワード（タグの出現数上位）
  const tagCount = {};
  WORKS.forEach(w => w.tags.forEach(t => tagCount[t] = (tagCount[t] || 0) + 1));
  const hot = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);
  $("#hot-keywords").outerHTML = hot.map(t => `<a href="works.html?q=${encodeURIComponent(t)}">${esc(t)}</a>`).join("");

  // 数値（カウントアップ）
  const costs = WORKS.map(workCost);
  const avg = costs.reduce((a, b) => a + b, 0) / costs.length;
  const countUp = (el, to, fmt = n => n) => {
    const start = performance.now(), dur = 1000;
    const step = t => { const p = Math.min(1, (t - start) / dur); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    matchMedia("(prefers-reduced-motion: reduce)").matches ? el.textContent = fmt(to) : requestAnimationFrame(step);
  };
  countUp($("#stat-works"), WORKS.length);
  countUp($("#stat-easy"), WORKS.filter(w => w.level === 1).length);
  countUp($("#stat-avg"), Math.round(avg / 100) * 100, yen);

  // ヒーローの材料費バッジ
  $("#hero-cost").textContent = yen(workCost(getWork("wall-shelf")));

  // FAQ 抜粋
  $("#faq-preview").innerHTML = FAQS.filter(f => f.cat === "はじめての方").map((f, i) => faqItem(f, i)).join("");
  observeReveal();
})();
