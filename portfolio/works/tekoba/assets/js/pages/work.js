/* 作品詳細：材料一覧（保存した寸法で計算）・工程（写真・時間・進捗）・各ツールへの導線・関連作品 */
(() => {
  const id = new URLSearchParams(location.search).get("id");
  const w = getWork(id);
  const root = $("#detail");

  if (!w) {
    document.title = "作品が見つかりません｜TEKOBA DIY";
    root.innerHTML = `<div class="empty" style="margin-bottom:96px">${icon("search")}<h3>お探しの作品が見つかりませんでした</h3>
      <p>URLが変更されたか、掲載が終了した可能性があります。</p><a class="btn btn--primary" href="works.html">作品一覧へ戻る</a></div>`;
    $("#related-section").hidden = true;
    return;
  }

  document.title = `${w.title}｜TEKOBA DIY`;
  const md = $('meta[name="description"]'); if (md) md.content = w.summary;
  $("#breadcrumb").insertAdjacentHTML("beforeend",
    `<li><a href="works.html?cat=${w.category}">${catName(w.category)}</a></li><li aria-current="page">${esc(w.title)}</li>`);

  const STEP_KEY = `tekoba:steps:${w.id}`;
  let done = (store.get(STEP_KEY, []) || []).filter(i => i < w.steps.length);
  const fav = Favorites.has(w.id);
  const toolsUsed = w.tools.map(toolById).filter(Boolean);
  const d = getDims(w), custom = isCustomDims(w);
  const mats = materialsOf(w, d), size = workSize(w, d);

  root.innerHTML = `
  <div class="detail-hero">
    <div class="detail-visual reveal">${imgTag(w, true)}</div>
    <div class="detail-info reveal">
      <span class="work-card__cat">${catName(w.category)}</span>
      <h1>${esc(w.title)}</h1>
      <p class="summary">${esc(w.summary)}</p>
      <dl class="spec-list">
        <div><dt>難易度</dt><dd>${levelDots(w.level)}${LEVELS[w.level]}</dd></div>
        <div><dt>作業時間${w.dryTime ? `（＋乾燥 ${fmtTime(w.dryTime)}）` : ""}</dt><dd>${fmtTime(w.time)}</dd></div>
        <div><dt>材料費の目安</dt><dd>${yen(sumCost(mats))}</dd></div>
      </dl>
      <p class="hint" style="margin:-12px 0 14px">完成サイズ：${fmtSize(size)}${custom ? "（カスタム寸法）" : ""}</p>
      <ul class="tag-list">${w.tags.map(t => `<li><a class="tag" href="works.html?q=${encodeURIComponent(t)}">#${esc(t)}</a></li>`).join("")}</ul>
      <div class="detail-actions">
        <a class="btn btn--primary" href="make.html?id=${w.id}">${icon("clock")}制作モードで作る</a>
        <button type="button" class="btn btn--light btn-fav" data-fav="${w.id}" aria-pressed="${fav}" aria-label="${fav ? "お気に入りから外す" : "お気に入りに追加"}">${icon("heart")}<span class="fav-label">${fav ? "お気に入り済み" : "お気に入りに追加"}</span></button>
        <button type="button" class="btn btn--light" data-compare="${w.id}" aria-pressed="${Compare.has(w.id)}">${icon("filter")}<span class="cmp-label">${Compare.has(w.id) ? "比較中" : "比較に追加"}</span></button>
      </div>
    </div>
  </div>

  <div class="detail-body">
    <div class="detail-main">
      <section class="reveal" aria-labelledby="pt-title">
        <h2 id="pt-title">失敗しないためのポイント</h2>
        <ul class="point-list">${w.points.map(p => `<li>${icon("bulb")}<span>${esc(p)}</span></li>`).join("")}</ul>
      </section>

      <section id="materials" class="reveal" aria-labelledby="mat-title" style="scroll-margin-top:90px">
        <h2 id="mat-title">材料と費用</h2>
        ${w.dims ? `<p class="hint" style="margin:-8px 0 12px">${custom ? `<span><span class="badge badge--warn">カスタム寸法</span> ${w.dims.map(x => `${x.label} ${d[x.key]}${x.unit}`).join("・")} で計算しています。</span>` : `<span>標準の寸法（${w.dims.map(x => `${x.label} ${d[x.key]}${x.unit}`).join("・")}）で計算しています。</span>`}</p>` : ""}
        <div class="table-wrap">
          <table class="parts-table">
            <thead><tr><th scope="col">材料</th><th scope="col" class="num">数量</th><th scope="col" class="num">単価（税込）</th><th scope="col" class="num">小計</th></tr></thead>
            <tbody>${mats.map(m => `<tr><td><strong>${esc(m.name)}</strong><br><small style="color:var(--ink-3)">${esc(m.spec)}${m.kind === "wood" ? "・木取り図から算出" : ""}</small></td><td class="num">${m.qty}${m.unit}</td><td class="num">${yen(m.price)}</td><td class="num">${yen(m.price * m.qty)}</td></tr>`).join("")}</tbody>
          </table>
        </div>
        <div class="calc-summary"><div><div class="sub">材料 ${mats.length}点（税込の目安）</div><div class="total">${yen(sumCost(mats))}</div></div>
          <div class="btn-row no-print">
            <button type="button" class="btn btn--sm btn--light" data-shop-add="${w.id}">${icon("box")}買い物リストに追加</button>
            ${w.parts ? `<a class="btn btn--sm btn--light" href="cutplan.html?id=${w.id}">${icon("calc")}寸法を変えて木取り図を作る</a>` : ""}
          </div>
        </div>
        ${w.parts ? "" : `<p class="hint">この作品は木材を切り出す工程がないため、木取り図はありません。</p>`}
      </section>

      <section id="steps" class="reveal" aria-labelledby="step-title" style="scroll-margin-top:90px">
        <h2 id="step-title">作り方</h2>
        <div class="step-progress"><span id="step-text"></span><div class="progress" role="progressbar" aria-label="作業の進み具合" aria-valuemin="0" aria-valuemax="${w.steps.length}" id="step-bar"><span></span></div>
          <button type="button" class="text-btn no-print" id="step-reset">リセット</button></div>
        <ol class="step-list">${w.steps.map((s, i) => `
          <li class="step" data-i="${i}">
            <span class="step__num">${i + 1}</span>
            <div class="step__body">
              <div class="step__head"><h3>${esc(s.title)}</h3>
                <label class="step-check no-print"><input type="checkbox" data-step="${i}">完了</label></div>
              <div class="step__photo"><img src="${stepPhoto(s.photo)}" alt="${esc(STEP_PHOTOS[s.photo])}の作業イメージ" loading="lazy"><div>
                <p style="margin-top:0">${esc(s.body)}</p>
                <div class="step__time"><span class="badge badge--accent">作業 ${fmtTime(s.work)}</span>${s.dry ? `<span class="badge" style="background:#E2EEEE;color:#3C6667">乾燥・待ち ${fmtTime(s.dry)}</span>` : ""}</div>
              </div></div>
            </div>
          </li>`).join("")}
        </ol>
        <p class="hint">写真は工程の種類ごとの作業イメージです（写真：Unsplash）。</p>
        <div class="btn-row" style="margin-top:12px"><a class="btn btn--primary" href="make.html?id=${w.id}">${icon("clock")}制作モードで、タイマーを使いながら作る</a></div>
      </section>
    </div>

    <aside class="side-sticky">
      <div class="side-card reveal">
        <h2>使う工具<span style="font-size:.8rem;color:var(--ink-3);font-weight:500">${toolsUsed.length}点</span></h2>
        <ul class="tool-mini">${toolsUsed.map(t => `<li><a href="tools.html#tool-${t.id}"><span>${esc(t.name)}</span><span class="lv">${LEVELS[t.level]}</span></a></li>`).join("")}</ul>
        <a class="link-arrow" style="font-size:.85rem;margin-top:12px" href="toolmatch.html">手持ちの工具で作れる作品を探す${icon("arrow")}</a>
      </div>
      <div class="side-card reveal">
        <h2>この作品について</h2>
        <p style="font-size:.88rem;color:var(--ink-2);margin-bottom:16px">作り方や材料についてご不明な点があれば、お気軽にご質問ください。</p>
        <div class="share-row">
          <a class="btn btn--primary btn--sm" style="flex:1" href="contact.html?work=${w.id}">${icon("chat")}質問する</a>
          <button type="button" class="btn btn--light btn--sm" id="copy-link">${icon("link")}リンクをコピー</button>
        </div>
      </div>
    </aside>
  </div>`;

  /* ----- 作業手順の進捗（制作モードと共有） ----- */
  function drawSteps() {
    $$(".step").forEach(li => {
      const i = +li.dataset.i, on = done.includes(i);
      li.classList.toggle("is-done", on); $(`[data-step="${i}"]`, li).checked = on;
    });
    const n = done.length, all = w.steps.length;
    $("#step-text").textContent = n === all ? "すべての工程が完了しました" : `${n} / ${all} 工程 完了`;
    $("#step-bar span").style.width = `${(n / all) * 100}%`;
    $("#step-bar").setAttribute("aria-valuenow", n);
    store.set(STEP_KEY, done);
  }
  $(".step-list").addEventListener("change", e => {
    const i = +e.target.dataset.step; if (Number.isNaN(i)) return;
    done = e.target.checked ? [...new Set([...done, i])] : done.filter(x => x !== i);
    drawSteps();
    if (done.length === w.steps.length) toast("完成おめでとうございます！");
  });
  $("#step-reset").addEventListener("click", () => { done = []; drawSteps(); });
  drawSteps();

  /* ----- リンクコピー ----- */
  $("#copy-link").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(location.href); toast("リンクをコピーしました"); }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = location.href; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove(); toast(ok ? "リンクをコピーしました" : "コピーできませんでした。アドレスバーのURLをご利用ください");
    }
  });

  /* ----- 関連作品：同じカテゴリー＞共通タグ＞共通工具＞難易度の近さ でスコアリング ----- */
  const related = WORKS.filter(x => x.id !== w.id).map(x => ({
    x, score: (x.category === w.category ? 10 : 0) + x.tags.filter(t => w.tags.includes(t)).length * 3
      + x.tools.filter(t => w.tools.includes(t)).length * .5 - Math.abs(x.level - w.level)
  })).sort((a, b) => b.score - a.score).slice(0, 3).map(r => r.x);
  $("#related").innerHTML = related.map(x => workCard(x)).join("");
  observeReveal();
})();
