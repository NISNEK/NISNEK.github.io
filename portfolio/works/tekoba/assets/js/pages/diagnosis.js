/* おすすめ診断：予算・時間・経験・工具（＋作りたいもの）から作品をスコアリング */
(() => {
  const KEY = "tekoba:diagnosis", form = $("#quiz");
  const toolHTML = t => `<div class="tool-pick"><input type="checkbox" name="tools" id="dt-${t.id}" value="${t.id}"><label for="dt-${t.id}"><span class="tick" aria-hidden="true"></span>${esc(t.short)}</label></div>`;
  $("#tool-picks").innerHTML = USED_TOOLS.slice().sort((a, b) => a.level - b.level || b.count - a.count).map(toolHTML).join("");
  $("#cat-picks").innerHTML = CATEGORIES.map(c => `<div class="tool-pick"><input type="checkbox" name="cats" id="dc-${c.id}" value="${c.id}"><label for="dc-${c.id}"><span class="tick" aria-hidden="true"></span>${c.name}</label></div>`).join("");
  const setTools = ids => $$('input[name="tools"]').forEach(i => i.checked = ids.includes(i.value));
  $("#tools-basic").addEventListener("click", () => setTools(["saw", "measure", "sandpaper", "brush"]));
  $("#tools-none").addEventListener("click", () => setTools([]));

  function read() {
    const v = n => ($(`input[name="${n}"]:checked`) || {}).value;
    return { budget: v("budget"), time: v("time"), level: v("level"),
      tools: $$('input[name="tools"]:checked').map(i => i.value), cats: $$('input[name="cats"]:checked').map(i => i.value) };
  }
  function fill(a) {
    ["budget", "time", "level"].forEach(n => { const i = a[n] !== undefined && $(`input[name="${n}"][value="${a[n]}"]`); if (i) i.checked = true; });
    setTools(a.tools || []); $$('input[name="cats"]').forEach(i => i.checked = (a.cats || []).includes(i.value));
  }

  /* スコア計算（100点満点） */
  function score(w, a) {
    const cost = workCost(w), budget = +a.budget, time = +a.time, lv = +a.level, miss = missingTools(w, a.tools);
    const r = []; let s = 0;
    if (!budget || cost <= budget) { s += 30; r.push(["ok", `材料費 ${yen(cost)}${budget ? "で予算内" : ""}`]); }
    else { s += 30 * Math.max(0, 1 - (cost - budget) / budget); r.push(["ng", `材料費 ${yen(cost)}（予算を${yen(cost - budget)}オーバー）`]); }
    if (!time || w.time <= time) { s += 25; r.push(["ok", `作業時間 ${fmtTime(w.time)}${w.dryTime ? `（別に乾燥・待ち ${fmtTime(w.dryTime)}）` : ""}`]); }
    else { s += 25 * Math.max(0, 1 - (w.time - time) / time); r.push(["ng", `作業時間 ${fmtTime(w.time)}（使える時間より長め）`]); }
    if (w.level <= lv) { s += 20; r.push(["ok", `難易度「${LEVELS[w.level]}」で経験に合っています`]); }
    else { s += Math.max(0, 20 - 12 * (w.level - lv)); r.push(["ng", `難易度「${LEVELS[w.level]}」で少しチャレンジ`]); }
    s += 25 * (w.tools.length - miss.length) / w.tools.length;
    r.push(miss.length ? ["ng", `不足している工具：${miss.map(toolShort).join("、")}`] : ["ok", "手持ちの工具だけで作れます"]);
    if (a.cats.length) { if (a.cats.includes(w.category)) { s += 10; r.push(["ok", `作りたいもの「${catName(w.category)}」に合っています`]); } else s -= 15; }
    return { w, miss, reasons: r, score: Math.max(0, Math.min(100, Math.round(s))) };
  }

  function show(a, scroll) {
    const res = WORKS.map(w => score(w, a)).sort((x, y) => y.score - x.score || workCost(x.w) - workCost(y.w));
    const top = res.slice(0, 3), more = res.slice(3, 6);
    const perfect = res.filter(r => r.reasons.every(x => x[0] === "ok")).length;
    const box = $("#result");
    box.innerHTML = `
      <div class="section-head" style="margin-bottom:20px"><div><span class="eyebrow">Result</span><h2 class="section-title">あなたへのおすすめ</h2>
      <p class="section-lead">${perfect ? `すべての条件を満たす作品が <strong>${perfect}件</strong> 見つかりました。` : "すべての条件を満たす作品はありませんでしたが、条件に近い作品を選びました。"}</p></div>
      <button type="button" class="btn btn--light btn--sm" id="retry">条件を変える</button></div>
      ${top.map((r, i) => `<article class="result-card reveal">
        <span class="rank">${i + 1}</span><img src="${workImage(r.w)}" alt="">
        <div><span class="work-card__cat" style="position:static">${catName(r.w.category)}</span>
          <h3><a href="work.html?id=${r.w.id}">${esc(r.w.title)}</a></h3>
          <div class="score"><span>相性</span><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.score}" aria-label="相性"><span style="width:${r.score}%"></span></div><strong>${r.score}%</strong></div>
          <ul class="reasons">${r.reasons.map(([k, t]) => `<li><span class="${k}">${k === "ok" ? "✓" : "△"}</span>${esc(t)}</li>`).join("")}</ul>
          <div class="btn-row"><a class="btn btn--primary btn--sm" href="work.html?id=${r.w.id}">作り方を見る</a><button type="button" class="btn btn--light btn--sm" data-shop-add="${r.w.id}">買い物リストに追加</button><button type="button" class="btn btn--light btn--sm" data-compare="${r.w.id}" aria-pressed="${Compare.has(r.w.id)}"><span class="cmp-label">${Compare.has(r.w.id) ? "比較中" : "比較に追加"}</span></button></div>
        </div></article>`).join("")}
      <h3 style="margin:36px 0 14px;font-size:1.05rem">ほかの候補</h3>
      <div class="match-list">${more.map(r => `<article class="match-card"><img src="${workImage(r.w)}" alt="" loading="lazy"><div><h3><a href="work.html?id=${r.w.id}">${esc(r.w.title)}</a></h3><div class="meta"><span>相性 ${r.score}%</span><span>${yen(workCost(r.w))}</span><span>${fmtTime(r.w.time)}</span></div>${r.miss.length ? `<div class="need"><span style="font-size:.78rem">不足：</span>${r.miss.map(t => `<span class="tool-chip tool-chip--miss">${esc(toolShort(t))}</span>`).join("")}</div>` : ""}</div></article>`).join("")}</div>`;
    observeReveal(box);
    $("#retry").addEventListener("click", () => form.scrollIntoView({ behavior: "smooth" }));
    if (scroll) { box.scrollIntoView({ behavior: "smooth", block: "start" }); box.focus({ preventScroll: true }); }
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const a = read(), missing = [["budget", "予算"], ["time", "制作に使える時間"], ["level", "DIYの経験"]].filter(([k]) => !a[k]);
    const err = $("#quiz-error");
    if (missing.length) {
      err.innerHTML = `次の質問に答えてください：<ul>${missing.map(([k, l]) => `<li><a href="#q-${k}">${l}</a></li>`).join("")}</ul>`;
      err.classList.add("is-show"); err.focus(); return;
    }
    err.classList.remove("is-show");
    store.set(KEY, a); MyTools.set(a.tools); show(a, true);
  });
  form.addEventListener("reset", () => { setTimeout(() => { $("#result").innerHTML = ""; $("#quiz-error").classList.remove("is-show"); store.set(KEY, null); }, 0); });

  const saved = store.get(KEY, null);
  if (saved) { fill(saved); show(saved, false); }
  else setTools(MyTools.get() || []);
})();
