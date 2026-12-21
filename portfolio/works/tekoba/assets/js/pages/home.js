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

  // おすすめ作品：手持ちの工具が登録されていれば「今の工具で作れる作品」、なければ「はじめての方向け」
  const owned = MyTools.get();
  let rec, why;
  if (owned && owned.length) {
    rec = WORKS.filter(w => !missingTools(w, owned).length).sort((a, b) => a.level - b.level || workCost(a) - workCost(b));
    why = `「工具から探す」で登録した工具（${owned.length}点）だけで作れる作品です。`;
    if (rec.length < 3) { rec = [...rec, ...WORKS.filter(w => missingTools(w, owned).length === 1 && !rec.includes(w))].slice(0, 6); why += "あと1点の工具で作れる作品も含みます。"; }
  } else {
    rec = WORKS.filter(w => w.level === 1).sort((a, b) => (a.time + a.dryTime / 4) - (b.time + b.dryTime / 4));
    why = "はじめての方でも作りやすく、短い時間で完成する作品です。手持ちの工具を登録すると、作れる作品に切り替わります。";
  }
  $("#rec-lead").textContent = why;
  $("#rec-works").innerHTML = rec.slice(0, 6).map(w => workCard(w)).join("");

  // つくりかけの作品（マイDIY）
  const active = Object.keys(Projects.all()).map(getWork).map(w => ({ w, s: projectState(w) })).filter(x => x.s.stage !== "done")
    .sort((a, b) => b.s.p.updatedAt.localeCompare(a.s.p.updatedAt)).slice(0, 3);
  if (active.length) {
    $("#continue-section").hidden = false;
    $("#continue").innerHTML = active.map(({ w, s }) => `<article class="proj-card reveal">
      <a class="proj-card__thumb" href="mydiy.html?id=${w.id}"><img src="${workImage(w)}" alt="" loading="lazy"><span class="stage stage--${s.stage}">${STAGES.find(x => x.id === s.stage).label}</span></a>
      <div class="proj-card__body"><h3><a href="mydiy.html?id=${w.id}">${esc(w.title)}</a></h3>
        <div class="mini-bar"><span>買い物</span><div class="progress"><span style="width:${s.buyPct}%"></span></div><b>${s.bought.length}/${s.mats.length}</b></div>
        <div class="mini-bar"><span>制作</span><div class="progress"><span style="width:${s.makePct}%"></span></div><b>${s.done.length}/${w.steps.length}</b></div>
        <a class="btn btn--primary btn--sm" href="${s.stage === "make" || s.stage === "ready" ? `make.html?id=${w.id}` : `mydiy.html?id=${w.id}`}">${s.stage === "make" || s.stage === "ready" ? "続きから作る" : "管理する"}${icon("arrow")}</a></div></article>`).join("");
  }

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
  const heroWork = getWork("wall-shelf");
  $("#hero-cost").textContent = yen(workCost(heroWork));
  $("#hero-time").textContent = `${LEVELS[heroWork.level]}・${fmtTime(heroWork.time)}`;

  // FAQ 抜粋
  $("#faq-preview").innerHTML = FAQS.filter(f => f.cat === "はじめての方").map((f, i) => faqItem(f, i)).join("");
  observeReveal();
})();
