/* 制作モード：工程表示＋カウントダウンタイマー（LocalStorage でページを閉じても継続） */
(() => {
  const root = $("#make-root");
  const w = getWork(new URLSearchParams(location.search).get("id"));

  /* 作品が指定されていないときは作品選択を表示 */
  if (!w) {
    $("#make-lead").textContent = "作る作品を選んでください。工程の写真・説明・作業時間を見ながら、タイマーで時間を管理できます。";
    // マイDIYで進行中の作品を先頭に
    const prog = x => { const p = Projects.get(x.id); return p && !p.completedAt ? 1 : 0; };
    const list = [...WORKS].sort((a, b) => prog(b) - prog(a));
    root.innerHTML = `<div class="work-grid">${list.map(x => `<article class="work-card reveal"><div class="work-card__thumb">${imgTag(x)}<span class="work-card__cat">${prog(x) ? `制作中・${stepsDone(x).length}/${x.steps.length}工程` : `${x.steps.length}工程`}</span></div>
      <div class="work-card__body"><h3 class="work-card__title"><a href="make.html?id=${x.id}">${esc(x.title)}</a></h3>
      <div class="work-card__meta"><span class="meta-item">${icon("clock")}作業 <strong>${fmtTime(x.time)}</strong></span>${x.dryTime ? `<span class="meta-item">乾燥など <strong>${fmtTime(x.dryTime)}</strong></span>` : ""}</div></div></article>`).join("")}</div>`;
    observeReveal(root); return;
  }

  document.title = `制作モード：${w.title}｜TEKOBA DIY`;
  $("#make-title").textContent = w.title;
  $("#make-lead").textContent = `全${w.steps.length}工程　作業 ${fmtTime(w.time)}${w.dryTime ? `＋乾燥・待ち ${fmtTime(w.dryTime)}` : ""}`;
  $("#breadcrumb").innerHTML = `<li><a href="index.html">ホーム</a></li><li><a href="works.html">作品を探す</a></li><li><a href="work.html?id=${w.id}">${esc(w.title)}</a></li><li aria-current="page">制作モード</li>`;

  const STEP_KEY = `tekoba:steps:${w.id}`, CUR_KEY = `tekoba:make:${w.id}`, TIMER_KEY = `tekoba:timer:${w.id}`;
  let done = (store.get(STEP_KEY, []) || []).filter(i => i < w.steps.length);
  let cur = Math.min(w.steps.length - 1, Math.max(0, +store.get(CUR_KEY, 0) || 0));
  let T = store.get(TIMER_KEY, null);
  if (!T || T.workId !== w.id) T = null;

  root.innerHTML = `
  <div class="make-layout">
    <div>
      <article class="make-step" id="step-card" aria-live="polite"></article>
      <div id="finish"></div>
    </div>
    <aside>
      <div class="panel timer" id="timer">
        <div class="timer__modes" role="group" aria-label="タイマーの種類">
          <button type="button" data-mode="work" aria-pressed="true">作業時間</button>
          <button type="button" data-mode="dry" aria-pressed="false">乾燥・待ち時間</button>
        </div>
        <p class="hint" id="timer-label" style="justify-content:center;margin:-6px 0 12px"></p>
        <div class="timer__ring">
          <svg viewBox="0 0 220 220" aria-hidden="true"><circle class="bg" cx="110" cy="110" r="96"/><circle class="fg" id="ring" cx="110" cy="110" r="96"/></svg>
          <div class="timer__time"><strong id="clock" role="timer" aria-live="off">00:00</strong><span id="timer-status">待機中</span></div>
        </div>
        <div class="timer__controls">
          <button type="button" class="btn btn--primary" id="t-start">スタート</button>
          <button type="button" class="btn btn--light" id="t-reset">リセット</button>
        </div>
        <div class="timer__extra">
          <button type="button" class="text-btn" id="t-plus">＋5分</button>
          <button type="button" class="text-btn" id="t-demo">10秒で動作確認</button>
        </div>
        <p class="hint" style="justify-content:center;margin-top:12px">ページを閉じてもタイマーは続きます。</p>
        <p class="timer__keys"><span><span class="kbd">Space</span> 開始・停止</span><span><span class="kbd">←</span> <span class="kbd">→</span> 工程の移動</span></p>
      </div>
      <div class="panel">
        <h2 style="justify-content:space-between">工程 <span class="badge" id="prog-badge"></span></h2>
        <div class="progress" style="margin-bottom:14px"><span id="prog-bar"></span></div>
        <ol class="make-steps" id="step-list"></ol>
        <div class="btn-row" style="margin-top:14px">
          <a class="btn btn--light btn--sm" href="work.html?id=${w.id}">作品ページ</a>
          <a class="btn btn--light btn--sm" href="shopping.html#w-${w.id}" data-shop-add="${w.id}">材料を買い物リストへ</a>
          <button type="button" class="text-btn" id="reset-all">進み具合をリセット</button>
        </div>
      </div>
    </aside>
  </div>`;

  /* マイDIYと連携：工程を進めたら自動で追加し、履歴に残す */
  function logStep(i, on) {
    if (!Projects.has(w.id)) Projects.create(w.id);
    Projects.log(w.id, `STEP ${i + 1}「${w.steps[i].title}」を${on ? "完了" : "未完了に戻す"}（制作モード）`);
  }

  /* ---------- 工程の表示 ---------- */
  function drawStep() {
    const s = w.steps[cur], isDone = done.includes(cur), last = cur === w.steps.length - 1;
    $("#step-card").innerHTML = `
      <figure class="make-step__photo"><img src="${stepPhoto(s.photo)}" alt="${esc(STEP_PHOTOS[s.photo])}の作業イメージ"><figcaption>作業イメージ：${esc(STEP_PHOTOS[s.photo])}（写真：Unsplash）</figcaption></figure>
      <div class="make-step__body">
        <span class="make-step__num">STEP ${cur + 1} / ${w.steps.length}</span>
        <h2>${esc(s.title)}</h2>
        <p>${esc(s.body)}</p>
        <div class="make-step__times">
          <span class="badge badge--accent">${icon("clock", 'style="width:14px;height:14px"')}作業 ${fmtTime(s.work)}</span>
          ${s.dry ? `<span class="badge" style="background:#E2EEEE;color:#3C6667">乾燥・待ち ${fmtTime(s.dry)}</span>` : ""}
          ${isDone ? `<span class="badge badge--green">${icon("check", 'style="width:14px;height:14px"')}完了済み</span>` : ""}
        </div>
      </div>
      <div class="make-nav">
        <button type="button" class="btn btn--light" id="prev" ${cur === 0 ? "disabled" : ""}>← 前の工程</button>
        <div class="btn-row">
          <button type="button" class="btn btn--light" id="toggle-done">${isDone ? "未完了に戻す" : "完了にする"}</button>
          <button type="button" class="btn btn--primary" id="next">${last ? (isDone ? "完成！" : "完了して完成") : "完了して次へ →"}</button>
        </div>
      </div>`;
    $("#step-list").innerHTML = w.steps.map((x, i) => `<li class="${done.includes(i) ? "is-done" : ""}"><button type="button" data-go="${i}" ${i === cur ? 'aria-current="step"' : ""}><span class="n">${done.includes(i) ? "✓" : i + 1}</span><span>${esc(x.title)}</span><span class="t">${fmtTime(x.work)}${x.dry ? "＋乾燥" : ""}</span></button></li>`).join("");
    const pct = Math.round(done.length / w.steps.length * 100);
    $("#prog-badge").textContent = `${done.length} / ${w.steps.length} 完了`;
    $("#prog-bar").style.width = pct + "%";
    $("#finish").innerHTML = done.length === w.steps.length ? `<div class="panel" style="margin-top:24px;text-align:center"><div class="complete"><div class="check-circle">${icon("check")}</div><h2>完成おめでとうございます！</h2><p>すべての工程が完了しました。マイDIYに写真とメモを残すと、完成ギャラリーにいつでも見返せる記録ができます。</p><div class="btn-row" style="justify-content:center;margin-top:18px"><a class="btn btn--primary" href="mydiy.html?id=${w.id}#record">${icon("check")}完成写真を記録する</a><a class="btn btn--light" href="toolmatch.html">次に作れる作品を探す</a><button type="button" class="btn btn--light" id="again">もう一度最初から</button></div></div></div>` : "";
    store.set(STEP_KEY, done); store.set(CUR_KEY, cur);
    if (!T || T.status === "idle" || T.status === "done") setTimer(cur, T && T.step === cur ? T.mode : "work");
    drawTimer();
  }
  function go(i) { cur = Math.max(0, Math.min(w.steps.length - 1, i)); drawStep(); $("#step-card").scrollIntoView({ behavior: "smooth", block: "nearest" }); }

  root.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.id === "prev") go(cur - 1);
    if (t.id === "toggle-done") { const on = !done.includes(cur); done = on ? [...done, cur] : done.filter(x => x !== cur); logStep(cur, on); drawStep(); }
    if (t.id === "next") {
      if (!done.includes(cur)) { done = [...done, cur]; logStep(cur, true); }
      if (cur < w.steps.length - 1) go(cur + 1); else { drawStep(); $("#finish").scrollIntoView({ behavior: "smooth", block: "center" }); }
    }
    if (t.dataset.go !== undefined) go(+t.dataset.go);
    if (t.id === "reset-all") { done = []; cur = 0; T = null; store.set(TIMER_KEY, null); drawStep(); toast("進み具合をリセットしました"); }
    if (t.id === "again") { done = []; go(0); }
  });

  /* ---------- タイマー ---------- */
  const ring = $("#ring"), C = 2 * Math.PI * 96;
  ring.style.strokeDasharray = C;
  function setTimer(step, mode) {
    const s = w.steps[step]; if (mode === "dry" && !s.dry) mode = "work";
    const sec = (mode === "dry" ? s.dry : s.work) * 60;
    T = { workId: w.id, step, mode, duration: sec, remaining: sec, endAt: null, status: "idle" };
    store.set(TIMER_KEY, T);
  }
  const remaining = () => !T ? 0 : T.status === "running" ? Math.max(0, (T.endAt - Date.now()) / 1000) : T.remaining;
  function drawTimer() {
    if (!T) return;
    const s = w.steps[T.step], rem = remaining();
    $("#clock").textContent = fmtClock(rem);
    ring.style.strokeDashoffset = C * (1 - (T.duration ? rem / T.duration : 0));
    const tm = $("#timer");
    tm.classList.toggle("is-dry", T.mode === "dry"); tm.classList.toggle("is-done", T.status === "done");
    $$("[data-mode]").forEach(b => { b.setAttribute("aria-pressed", b.dataset.mode === T.mode); b.disabled = b.dataset.mode === "dry" && !w.steps[cur].dry; });
    $("#timer-status").textContent = { idle: "待機中", running: "計測中", paused: "一時停止中", done: "時間になりました" }[T.status];
    const other = T.step !== cur;
    $("#timer-label").innerHTML = `STEP ${T.step + 1}「${esc(s.title)}」の${T.mode === "dry" ? "乾燥・待ち時間" : "作業時間"}` + (other ? `<br><button type="button" class="text-btn" id="t-switch">表示中の工程（STEP ${cur + 1}）に切り替える</button>` : "");
    const start = $("#t-start");
    start.textContent = T.status === "running" ? "一時停止" : T.status === "paused" ? "再開" : T.status === "done" ? "もう一度" : "スタート";
    start.classList.toggle("btn--primary", T.status !== "running"); start.classList.toggle("btn--ghost", T.status === "running");
    document.title = T.status === "running" ? `${fmtClock(rem)}｜${w.title}` : T.status === "done" ? `⏰ 時間です｜${w.title}` : `制作モード：${w.title}｜TEKOBA DIY`;
  }
  function startPause() {
    if (T.status === "running") { T.remaining = remaining(); T.endAt = null; T.status = "paused"; }
    else if (T.status === "done") { T.remaining = T.duration; T.endAt = Date.now() + T.duration * 1000; T.status = "running"; }
    else { if (T.remaining <= 0) return; T.endAt = Date.now() + T.remaining * 1000; T.status = "running"; }
    store.set(TIMER_KEY, T); drawTimer();
  }
  function finish() {
    T.remaining = 0; T.endAt = null; T.status = "done"; store.set(TIMER_KEY, T); drawTimer();
    beep(); toast(`STEP ${T.step + 1} の${T.mode === "dry" ? "乾燥・待ち時間" : "作業時間"}が終わりました`);
  }
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, .35, .7].forEach(t => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(.0001, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(.25, ctx.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + t + .25);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + .3); });
    } catch (e) { /* 音が出せない環境では表示のみ */ }
  }
  $("#t-start").addEventListener("click", startPause);
  $("#t-reset").addEventListener("click", () => { setTimer(T.step, T.mode); drawTimer(); });
  $("#t-plus").addEventListener("click", () => {
    T.duration += 300;
    if (T.status === "running") T.endAt += 300000; else T.remaining += 300;
    if (T.status === "done") T.status = "paused";
    store.set(TIMER_KEY, T); drawTimer();
  });
  $("#t-demo").addEventListener("click", () => { T = { workId: w.id, step: cur, mode: T.mode, duration: 10, remaining: 10, endAt: null, status: "idle" }; startPause(); toast("10秒のタイマーを開始しました"); });
  $("#timer").addEventListener("click", e => {
    const m = e.target.closest("[data-mode]");
    if (m && !m.disabled) { if (T.status === "running" && T.mode !== m.dataset.mode) { toast("計測中です。一時停止またはリセットしてから切り替えてください"); return; } setTimer(cur, m.dataset.mode); drawTimer(); }
    if (e.target.id === "t-switch") { setTimer(cur, "work"); drawTimer(); }
  });
  document.addEventListener("keydown", e => {
    if (e.target.closest("input, textarea, select, button, a")) return;
    if (e.code === "Space") { e.preventDefault(); startPause(); }
    if (e.key === "ArrowRight") go(cur + 1);
    if (e.key === "ArrowLeft") go(cur - 1);
  });
  setInterval(() => { if (T && T.status === "running") { if (remaining() <= 0) finish(); else drawTimer(); } }, 250);
  // ページを開き直したときに、閉じている間に時間が過ぎていた場合
  if (T && T.status === "running" && remaining() <= 0) { T.status = "done"; T.remaining = 0; T.endAt = null; store.set(TIMER_KEY, T); }
  drawStep();
})();
