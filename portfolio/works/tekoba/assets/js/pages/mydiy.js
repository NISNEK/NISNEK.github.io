/* マイDIY：作品ごとのプロジェクト管理
   ・一覧（mydiy.html）… 進行中・完成の作品と、予算・進み具合のまとめ、完成ギャラリー
   ・詳細（mydiy.html?id=作品ID）… DIYの流れ、予算管理、完成記録（写真・メモ）、履歴
   進み具合は、寸法・買い物リスト・工程チェックの保存データをそのまま使います。 */
(() => {
  const root = $("#mydiy-root");
  const id = new URLSearchParams(location.search).get("id");
  const stageLabel = s => STAGES.find(x => x.id === s).label;
  const stageBadge = s => `<span class="stage stage--${s}">${stageLabel(s)}</span>`;
  const PHOTO_MAX = 4;

  if (id) { detail(id); return; }
  list();

  /* ============================== 一覧 ============================== */
  function list() {
    let filter = store.get("tekoba:mydiy-filter", "all");
    function render() {
      const ids = Object.keys(Projects.all());
      const items = ids.map(pid => ({ w: getWork(pid), s: projectState(getWork(pid)) }))
        .sort((a, b) => (a.s.stage === "done") - (b.s.stage === "done") || (b.s.p.updatedAt || "").localeCompare(a.s.p.updatedAt || ""));
      const active = items.filter(x => x.s.stage !== "done"), done = items.filter(x => x.s.stage === "done");
      const budget = items.reduce((s, x) => s + (x.s.p.budget || 0), 0);
      $("#mydiy-stats").innerHTML = `
        <div class="stat"><dt>進行中</dt><dd>${active.length}<small>作品</small></dd></div>
        <div class="stat"><dt>完成</dt><dd>${done.length}<small>作品</small></dd></div>
        <div class="stat"><dt>使った金額（購入済み＋工具など）</dt><dd>${yen(items.reduce((s, x) => s + x.s.spent, 0))}</dd></div>
        <div class="stat"><dt>予算の合計</dt><dd>${budget ? yen(budget) : "未設定"}</dd></div>`;
      $$("#mydiy-filter [data-f]").forEach(b => {
        const n = b.dataset.f === "all" ? items.length : b.dataset.f === "done" ? done.length : active.length;
        b.setAttribute("aria-pressed", b.dataset.f === filter); b.querySelector(".count").textContent = n;
      });
      const shown = filter === "done" ? done : filter === "active" ? active : items;
      if (!items.length) {
        const picks = WORKS.filter(w => w.level === 1).sort((a, b) => workCost(a) - workCost(b)).slice(0, 3);
        root.innerHTML = `<div class="empty">${icon("box")}<h3>まだプロジェクトがありません</h3>
          <p>作品ページの「この作品をつくる」を押すと、寸法・材料・買い物・制作・完成記録をここでまとめて管理できます。<br>買い物リストに追加した作品や、制作モードで工程を進めた作品も自動で追加されます。</p>
          <div class="btn-row" style="justify-content:center">${picks.map(w => `<button type="button" class="btn btn--light btn--sm" data-start="${w.id}">＋ ${esc(w.title)}</button>`).join("")}
          <a class="btn btn--primary btn--sm" href="works.html">作品を探す</a></div></div>`;
      } else if (!shown.length) {
        root.innerHTML = `<div class="empty empty--sm"><p>${filter === "done" ? "まだ完成した作品はありません。制作モードで工程を進め、完成したら写真を記録しましょう。" : "進行中の作品はありません。"}</p><button type="button" class="btn btn--light btn--sm" data-f-all>すべて表示</button></div>`;
      } else {
        root.innerHTML = `<div class="proj-grid">${shown.map(({ w, s }) => card(w, s)).join("")}</div>`;
      }
      // 完成ギャラリー（制作履歴）
      const gal = $("#gallery");
      gal.innerHTML = done.length ? done.sort((a, b) => b.s.p.completedAt.localeCompare(a.s.p.completedAt)).map(({ w, s }) => `
        <a class="gal-item" href="mydiy.html?id=${w.id}">
          <img src="${s.p.photos[0] ? s.p.photos[0].src : workImage(w)}" alt="${esc(w.title)}の完成写真" loading="lazy">
          <span class="gal-item__body"><strong>${esc(w.title)}</strong><small>${fmtDate(s.p.completedAt)} 完成・${yen(s.spent)}${s.p.photos.length ? "" : "（写真未登録）"}</small>${s.p.memo ? `<em>${esc(s.p.memo.slice(0, 60))}${s.p.memo.length > 60 ? "…" : ""}</em>` : ""}</span>
        </a>`).join("") : `<div class="empty empty--sm"><p>完成した作品はまだありません。完成したら、写真とひとことメモを記録しておきましょう。</p></div>`;
      observeReveal(root);
    }
    function card(w, s) {
      const over = s.p.budget && s.total > s.p.budget;
      return `<article class="proj-card reveal">
        <a class="proj-card__thumb" href="mydiy.html?id=${w.id}"><img src="${s.p.photos[0] ? s.p.photos[0].src : workImage(w)}" alt="" loading="lazy">${stageBadge(s.stage)}</a>
        <div class="proj-card__body">
          <h3><a href="mydiy.html?id=${w.id}">${esc(w.title)}</a></h3>
          <p class="proj-card__meta">${fmtDate(s.p.startedAt)} 開始${isCustomDims(w) ? "・カスタム寸法" : ""}</p>
          <div class="mini-bar"><span>買い物</span><div class="progress"><span style="width:${s.buyPct}%"></span></div><b>${s.bought.length}/${s.mats.length}</b></div>
          <div class="mini-bar"><span>制作</span><div class="progress"><span style="width:${s.makePct}%"></span></div><b>${s.done.length}/${w.steps.length}</b></div>
          <p class="proj-card__money">見込み ${yen(s.total)}${s.p.budget ? `／予算 ${yen(s.p.budget)}${over ? ` <span class="badge badge--danger">予算オーバー</span>` : ""}` : ""}</p>
          <a class="btn btn--primary btn--sm" href="mydiy.html?id=${w.id}">管理する${icon("arrow")}</a>
        </div>
      </article>`;
    }
    $("#mydiy-filter").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; filter = b.dataset.f; store.set("tekoba:mydiy-filter", filter); render(); });
    root.addEventListener("click", e => {
      const st = e.target.closest("[data-start]");
      if (st) { Projects.create(st.dataset.start); toast(`「${esc(getWork(st.dataset.start).title)}」をマイDIYに追加しました`); render(); }
      if (e.target.closest("[data-f-all]")) { filter = "all"; render(); }
    });
    ["projects:change", "shopping:change"].forEach(ev => document.addEventListener(ev, render));
    addEventListener("storage", render);
    render();
  }

  /* ============================== 詳細 ============================== */
  function detail(pid) {
    const w = getWork(pid);
    $("#list-only").hidden = true;
    if (!w) {
      root.innerHTML = `<div class="empty">${icon("search")}<h3>作品が見つかりませんでした</h3><p>URLが正しいか確認してください。</p><a class="btn btn--primary" href="mydiy.html">マイDIYの一覧へ</a></div>`;
      return;
    }
    if (!Projects.has(pid)) {
      $("#page-title").textContent = w.title;
      root.innerHTML = `<div class="empty">${icon("box")}<h3>この作品はまだマイDIYに追加されていません</h3><p>追加すると、寸法・材料・買い物・制作・完成記録をまとめて管理できます。</p>
        <div class="btn-row" style="justify-content:center"><button type="button" class="btn btn--primary" id="create">マイDIYに追加する</button><a class="btn btn--light" href="work.html?id=${w.id}">作品ページへ</a></div></div>`;
      $("#create").addEventListener("click", () => { Projects.create(pid); toast("マイDIYに追加しました"); detail(pid); });
      return;
    }
    document.title = `マイDIY：${w.title}｜TEKOBA DIY`;
    $("#page-title").textContent = w.title;
    $("#page-lead").textContent = "寸法・材料・買い物・制作・完成記録を、この作品のページでまとめて管理できます。";
    $("#breadcrumb").innerHTML = `<li><a href="index.html">ホーム</a></li><li><a href="mydiy.html">マイDIY</a></li><li aria-current="page">${esc(w.title)}</li>`;

    root.innerHTML = `
      <div class="proj-detail">
        <div class="proj-main">
          <section class="panel" aria-labelledby="flow-title"><h2 id="flow-title">DIYの流れ <span id="stage-badge"></span></h2><ol class="proj-flow" id="flow"></ol></section>
          <section class="panel" aria-labelledby="budget-title" id="budget">
            <h2 id="budget-title">予算と費用</h2>
            <div class="proj-budget-head">
              <div class="field" style="margin:0"><label for="budget-in">この作品の予算</label>
                <div class="yen-input"><span>¥</span><input class="input" id="budget-in" type="number" inputmode="numeric" min="0" max="1000000" step="100" placeholder="例：8000" aria-describedby="budget-err"></div>
                <p class="error-msg" id="budget-err" role="alert"></p></div>
              <div id="budget-meter" class="proj-meter"></div>
            </div>
            <div class="table-wrap" style="margin-top:16px"><table class="parts-table"><tbody id="cost-body"></tbody></table></div>
            <h3 class="proj-sub">工具代・そのほかの費用</h3>
            <form class="extra-form" id="extra-form" novalidate>
              <div class="field"><label for="ex-name">内容</label><input class="input" id="ex-name" maxlength="30" placeholder="例：クランプ 2本"></div>
              <div class="field"><label for="ex-kind">種類</label><div class="select"><select id="ex-kind"><option value="tool">工具</option><option value="other">そのほか</option></select></div></div>
              <div class="field"><label for="ex-amount">金額</label><div class="yen-input"><span>¥</span><input class="input" id="ex-amount" type="number" inputmode="numeric" min="1" max="1000000" placeholder="1980"></div></div>
              <button class="btn btn--light btn--sm" type="submit">追加</button>
              <p class="error-msg" id="ex-err" role="alert"></p>
            </form>
            <ul class="budget-list" id="extras"></ul>
            <div id="tool-suggest"></div>
          </section>
          <section class="panel" aria-labelledby="rec-title" id="record">
            <h2 id="rec-title">完成記録</h2>
            <div id="record-state"></div>
            <div class="photo-grid" id="photos"></div>
            <div class="btn-row" style="margin:14px 0 20px">
              <label class="btn btn--light btn--sm photo-add" id="photo-label">${icon("plus")}写真を追加<input type="file" id="photo-in" accept="image/*" multiple class="sr-only"></label>
              <span class="hint" id="photo-hint" style="margin:0;align-self:center">最大${PHOTO_MAX}枚・自動で縮小して保存します</span>
            </div>
            <div class="field"><label for="memo">ひとことメモ<span class="hint" style="margin:0" id="memo-state"></span></label>
              <textarea class="textarea" id="memo" maxlength="400" placeholder="工夫した点、次に作るときに気をつけたいことなど" style="min-height:110px"></textarea>
              <p class="hint"><span>自動で保存されます</span><span><span id="memo-count">0</span> / 400</span></p></div>
            <div class="btn-row" id="complete-actions"></div>
          </section>
        </div>
        <aside class="side-sticky">
          <div class="side-card proj-side">
            <img src="${workImage(w)}" alt="${esc(w.title)}の完成イメージ">
            <dl class="spec-list spec-list--sm" id="side-spec"></dl>
            <div class="btn-row"><a class="btn btn--light btn--sm" href="work.html?id=${w.id}">作品ページ</a><button type="button" class="btn btn--light btn--sm" id="remove">マイDIYから外す</button></div>
          </div>
          <div class="side-card"><h2>履歴</h2><ol class="log-list" id="log"></ol></div>
        </aside>
      </div>`;

    const memo = $("#memo"), budgetIn = $("#budget-in");
    function render() {
      const s = projectState(w), p = s.p;
      if (!p) { location.href = "mydiy.html"; return; }
      $("#stage-badge").innerHTML = stageBadge(s.stage);
      const dimsText = w.dims ? w.dims.map(x => `${x.label} ${s.d[x.key]}${x.unit}`).join("・") : "寸法の変更はありません";
      const steps = [
        { done: true, title: "作品を選ぶ", text: `${fmtDate(p.startedAt)} に開始`, link: `<a href="work.html?id=${w.id}">作品ページ</a>` },
        { done: !w.parts || isCustomDims(w), opt: true, title: "寸法・仕様を決める", text: w.parts ? `${isCustomDims(w) ? "カスタム寸法" : "標準の寸法"}：${dimsText}` : "この作品は寸法を変えずに作ります", link: w.parts ? `<a href="cutplan.html?id=${w.id}">木取り図で寸法を変える</a>` : "" },
        { done: true, title: "材料を計算する", text: `材料 ${s.mats.length}品目・${yen(s.matCost)}（木材は木取り図から算出）`, link: `<a href="work.html?id=${w.id}#materials">材料一覧</a>` },
        { done: s.mats.length > 0 && s.bought.length === s.mats.length, title: "材料を買う", text: s.inList || s.bought.length ? `購入済み ${s.bought.length} / ${s.mats.length}品目（残り ${yen(s.matCost - s.paid)}）` : "買い物リストに追加すると、購入状況を管理できます", link: s.inList ? `<a href="shopping.html#w-${w.id}">買い物リストで管理</a>` : `<button type="button" class="text-btn" data-shop-add="${w.id}">買い物リストに追加</button>`, pct: s.buyPct },
        { done: s.done.length === w.steps.length, title: "制作モードでつくる", text: `${s.done.length} / ${w.steps.length} 工程 完了（作業 ${fmtTime(w.time)}${w.dryTime ? `＋乾燥 ${fmtTime(w.dryTime)}` : ""}）`, link: `<a href="make.html?id=${w.id}">${s.done.length ? "続きから作る" : "制作モードを開く"}</a>`, pct: s.makePct },
        { done: !!p.completedAt, title: "完成を記録する", text: p.completedAt ? `${fmtDate(p.completedAt)} 完成・写真 ${p.photos.length}枚` : "写真とメモを残して、制作履歴に追加しましょう", link: `<a href="#record">完成記録へ</a>` }
      ];
      const curIdx = steps.findIndex(x => !x.done && !x.opt);
      $("#flow").innerHTML = steps.map((x, i) => `<li class="${x.done ? "is-done" : ""} ${i === curIdx ? "is-current" : ""}">
        <span class="proj-flow__n">${x.done ? icon("check") : i + 1}</span>
        <div><strong>${x.title}</strong><p>${esc(x.text)}</p>${x.pct !== undefined && !x.done ? `<div class="progress"><span style="width:${x.pct}%"></span></div>` : ""}${x.link ? `<p class="proj-flow__link">${x.link}</p>` : ""}</div></li>`).join("");

      // 予算
      if (document.activeElement !== budgetIn) budgetIn.value = p.budget ?? "";
      const tools = p.extras.filter(x => x.kind === "tool"), others = p.extras.filter(x => x.kind !== "tool");
      const sum = a => a.reduce((t, x) => t + x.amount, 0);
      $("#cost-body").innerHTML = `
        <tr><th scope="row">材料費（計算）</th><td class="num">${yen(s.matCost)}</td></tr>
        <tr><th scope="row" class="sub">うち購入済み</th><td class="num">${yen(s.paid)}</td></tr>
        <tr><th scope="row">工具代</th><td class="num">${yen(sum(tools))}</td></tr>
        <tr><th scope="row">そのほか</th><td class="num">${yen(sum(others))}</td></tr>
        <tr class="total"><th scope="row">合計の見込み</th><td class="num">${yen(s.total)}</td></tr>
        <tr><th scope="row">使った金額（購入済み＋工具・そのほか）</th><td class="num">${yen(s.spent)}</td></tr>`;
      const pct = p.budget ? Math.min(100, Math.round(s.total / p.budget * 100)) : 0, over = p.budget && s.total > p.budget;
      $("#budget-meter").innerHTML = p.budget ? `<div class="budget-bar ${over ? "is-over" : ""}" role="progressbar" aria-label="予算に対する見込み額" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
        <p class="budget-status ${over ? "is-over" : ""}">${over ? `予算を ${yen(s.total - p.budget)} 超えています。寸法を見直すか、手持ちの材料を使えないか確認しましょう。` : `予算の残り ${yen(p.budget - s.total)}（見込みの ${pct}%）`}</p>`
        : `<p class="hint" style="margin:0">予算を入力すると、見込み額との差を表示します。</p>`;
      $("#extras").innerHTML = p.extras.map(x => `<li class="budget-item"><span>${esc(x.name)}</span><span class="badge">${x.kind === "tool" ? "工具" : "そのほか"}</span><span class="bi-sub">${yen(x.amount)}</span><button type="button" class="del-btn" data-ex-del="${x.id}" aria-label="${esc(x.name)}を削除">${icon("trash")}</button></li>`).join("");
      const owned = MyTools.get();
      const missing = owned ? missingTools(w, owned).filter(t => !p.extras.some(x => x.toolId === t)) : [];
      $("#tool-suggest").innerHTML = missing.length ? `<div class="notice notice--info" style="margin-top:14px">${icon("tool")}<span>「工具から探す」で登録した手持ちの工具では、${missing.map(t => `<strong>${esc(toolShort(t))}</strong>`).join("・")}が足りません。購入したら上の欄に金額を記録しましょう。
          <span class="btn-row" style="margin-top:8px">${missing.map(t => `<button type="button" class="btn btn--light btn--sm" data-tool-add="${t}">＋ ${esc(toolShort(t))}</button>`).join("")}</span></span></div>`
        : owned ? "" : `<p class="hint" style="display:block">「<a href="toolmatch.html" style="text-decoration:underline">工具から探す</a>」で手持ちの工具を登録すると、足りない工具をここに表示します。</p>`;

      // 完成記録
      $("#photos").innerHTML = p.photos.length ? p.photos.map((ph, i) => `<figure class="photo"><img src="${ph.src}" alt="${esc(w.title)}の完成写真 ${i + 1}"><figcaption>${fmtDate(ph.date)}</figcaption><button type="button" class="del-btn" data-ph-del="${i}" aria-label="写真${i + 1}を削除">${icon("trash")}</button></figure>`).join("")
        : `<div class="photo-empty">${icon("box")}<span>まだ写真がありません</span></div>`;
      $("#photo-label").classList.toggle("is-disabled", p.photos.length >= PHOTO_MAX);
      $("#photo-in").disabled = p.photos.length >= PHOTO_MAX;
      $("#photo-hint").textContent = p.photos.length >= PHOTO_MAX ? `写真は${PHOTO_MAX}枚まで登録できます` : `あと${PHOTO_MAX - p.photos.length}枚・自動で縮小して保存します`;
      if (document.activeElement !== memo) memo.value = p.memo || "";
      $("#memo-count").textContent = memo.value.length;
      $("#record-state").innerHTML = p.completedAt ? `<div class="notice notice--ok" style="margin-bottom:16px">${icon("check")}<span><strong>${fmtDate(p.completedAt)} に完成しました。</strong>マイDIYの「完成ギャラリー」に表示されています。</span></div>`
        : s.done.length === w.steps.length ? `<div class="notice notice--info" style="margin-bottom:16px">${icon("check")}<span>すべての工程が完了しています。写真を追加して、完成として記録しましょう。</span></div>` : "";
      $("#complete-actions").innerHTML = p.completedAt ? `<button type="button" class="btn btn--light btn--sm" id="uncomplete">完成を取り消す</button>`
        : `<button type="button" class="btn btn--primary" id="complete">${icon("check")}完成として記録する</button>${s.done.length < w.steps.length ? `<span class="hint" style="margin:0;align-self:center">未完了の工程が ${w.steps.length - s.done.length} つあります</span>` : ""}`;

      $("#side-spec").innerHTML = `<div><dt>状況</dt><dd>${stageBadge(s.stage)}</dd></div><div><dt>完成サイズ</dt><dd>${w.size ? fmtSize(workSize(w, s.d)) : "—"}</dd></div><div><dt>最終更新</dt><dd>${fmtDateTime(p.updatedAt)}</dd></div>`;
      $("#log").innerHTML = p.log.map(l => `<li><time>${fmtDateTime(l.t)}</time>${esc(l.text)}</li>`).join("");
    }

    // 予算
    let bt;
    budgetIn.addEventListener("input", () => {
      clearTimeout(bt); const v = budgetIn.value === "" ? null : Number(budgetIn.value);
      const err = v !== null && (!Number.isFinite(v) || v < 0 || v > 1000000) ? "0〜1,000,000円で入力してください" : "";
      $("#budget-err").textContent = err; budgetIn.closest(".field").classList.toggle("has-error", !!err);
      if (err) return;
      bt = setTimeout(() => { Projects.update(pid, p => p.budget = v, v === null ? "予算を未設定に変更" : `予算を ${yen(v)} に設定`); toast("予算を保存しました"); }, 600);
    });
    // 工具・そのほかの費用
    $("#extra-form").addEventListener("submit", e => {
      e.preventDefault();
      const name = $("#ex-name").value.trim(), amount = Number($("#ex-amount").value), kind = $("#ex-kind").value;
      const err = !name ? "内容を入力してください" : !(amount >= 1 && amount <= 1000000) ? "金額を1〜1,000,000円で入力してください" : "";
      $("#ex-err").textContent = err; $("#extra-form").classList.toggle("has-error", !!err);
      if (err) { (!name ? $("#ex-name") : $("#ex-amount")).focus(); return; }
      Projects.update(pid, p => p.extras.push({ id: Date.now().toString(36), name, amount: Math.round(amount), kind }), `${kind === "tool" ? "工具代" : "費用"}「${name}」${yen(amount)} を追加`);
      $("#ex-name").value = ""; $("#ex-amount").value = ""; $("#ex-name").focus(); toast("費用を追加しました");
    });
    root.addEventListener("click", async e => {
      const ta = e.target.closest("[data-tool-add]");
      if (ta) { const t = toolById(ta.dataset.toolAdd); $("#ex-name").value = t.name; $("#ex-kind").value = "tool"; $("#ex-amount").focus(); $("#extra-form").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      const del = e.target.closest("[data-ex-del]");
      if (del) {
        const before = Projects.get(pid).extras, x = before.find(v => v.id === del.dataset.exDel);
        Projects.update(pid, p => p.extras = p.extras.filter(v => v.id !== x.id), `「${x.name}」を削除`);
        toast(`「${esc(x.name)}」を削除しました <a href="#" id="undo-ex">元に戻す</a>`);
        $("#undo-ex").addEventListener("click", ev => { ev.preventDefault(); Projects.update(pid, p => p.extras = before, "削除を取り消し"); toast("元に戻しました"); });
        return;
      }
      const ph = e.target.closest("[data-ph-del]");
      if (ph) {
        const before = Projects.get(pid).photos;
        Projects.update(pid, p => p.photos.splice(+ph.dataset.phDel, 1), "写真を1枚削除");
        toast(`写真を削除しました <a href="#" id="undo-ph">元に戻す</a>`);
        $("#undo-ph").addEventListener("click", ev => { ev.preventDefault(); Projects.update(pid, p => p.photos = before, "写真の削除を取り消し"); toast("元に戻しました"); });
        return;
      }
      if (e.target.closest("#complete")) {
        Projects.update(pid, p => p.completedAt = new Date().toISOString(), "完成として記録");
        toast("完成おめでとうございます！完成ギャラリーに追加しました"); return;
      }
      if (e.target.closest("#uncomplete")) { Projects.update(pid, p => p.completedAt = null, "完成の記録を取り消し"); toast("完成の記録を取り消しました"); return; }
      if (e.target.closest("#remove")) {
        const before = Projects.all();
        Projects.remove(pid);
        toast(`マイDIYから外しました <a href="#" id="undo-rm">元に戻す</a>`);
        $("#undo-rm").addEventListener("click", ev => { ev.preventDefault(); Projects.save(before); toast("元に戻しました"); render(); });
        setTimeout(() => { if (!Projects.has(pid)) location.href = "mydiy.html"; }, 3400);
      }
    });
    // 写真
    $("#photo-in").addEventListener("change", async e => {
      const files = [...e.target.files]; e.target.value = "";
      const room = PHOTO_MAX - Projects.get(pid).photos.length;
      if (!files.length) return;
      const label = $("#photo-label"); label.classList.add("is-loading"); $("#photo-hint").textContent = "写真を処理しています…";
      let added = 0, failed = "";
      for (const f of files.slice(0, room)) {
        try {
          const src = await shrinkImage(f);
          const ok = Projects.update(pid, p => p.photos.push({ src, date: new Date().toISOString() }), "完成写真を追加");
          if (!ok) { Projects.update(pid, p => p.photos = p.photos.filter(x => x.src !== src)); failed = "ブラウザの保存容量が足りないため、写真を保存できませんでした。ほかの写真を削除してからお試しください"; break; }
          added++;
        } catch (err) { failed = err.message; }
      }
      label.classList.remove("is-loading");
      if (files.length > room) failed = failed || `写真は${PHOTO_MAX}枚まで登録できます（${files.length - room}枚は追加していません）`;
      toast(failed ? esc(failed) : `写真を${added}枚保存しました`);
      render();
    });
    // メモ（入力が止まったら自動保存）
    let mt;
    memo.addEventListener("input", () => {
      $("#memo-count").textContent = memo.value.length; $("#memo-state").textContent = "入力中…";
      clearTimeout(mt); mt = setTimeout(() => { Projects.update(pid, p => p.memo = memo.value); $("#memo-state").textContent = "保存しました"; }, 700);
    });
    ["projects:change", "shopping:change"].forEach(ev => document.addEventListener(ev, render));
    addEventListener("storage", render);
    render();
    if (location.hash) setTimeout(() => { const t = $(location.hash); t && t.scrollIntoView({ block: "start" }); }, 60);
  }
})();
