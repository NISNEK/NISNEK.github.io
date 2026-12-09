/* チケット購入フロー（フロントエンドのみのデモ）
   1 作品 → 2 日時 → 3 座席 → 4 券種 → 5 確認 → 6 完了
   入力途中の内容は sessionStorage に保存し、再読み込みしても続きから再開できます。
   ※実際の予約・決済は行いません。サーバー導入時は「確定」時にAPIで座席を仮押さえ→決済する想定です。 */
(function () {
  "use strict";
  var L = window.LUMINA, U = L.util, esc = U.esc, yen = U.yen;
  var MAX_SEATS = 8;
  var STEPS = ["作品", "日時", "座席", "券種", "確認", "完了"];
  var KEY = "lumina:ticket-flow";
  var st;

  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* noop */ } }
  function fresh() { return { step: 1, movieId: null, date: null, showId: null, seats: [], tickets: {} }; }

  function show() { return L.getShowing(st.showId); }
  function movie() { return L.getMovie(st.movieId); }
  function ticketCount() { return Object.keys(st.tickets).reduce(function (a, k) { return a + st.tickets[k]; }, 0); }
  function seatInfo(id) {
    var sh = show(); if (!sh) return null;
    var found = null;
    L.seatLayout(sh.screen).forEach(function (r) { r.seats.forEach(function (s) { if (s.id === id) found = s; }); });
    return found;
  }

  function calc() {
    var sh = show(), lines = [], total = 0;
    if (!sh) return { lines: lines, total: 0 };
    var est = !ticketCount() && st.seats.length; // 券種選択前は一般料金で目安を表示
    L.site.ticketTypes.forEach(function (t) {
      var n = est ? (t.id === "general" ? st.seats.length : 0) : (st.tickets[t.id] || 0); if (!n) return;
      var p = L.priceFor(t.id, sh), unit = p.price + p.surcharge;
      lines.push({ label: t.label + (p.reason ? "（" + p.reason + "）" : "") + (est ? "（目安）" : ""), n: n, unit: unit, sub: unit * n, base: p.price, sur: p.surcharge });
      total += unit * n;
    });
    var prem = st.seats.filter(function (id) { var s = seatInfo(id); return s && s.type === "premium"; }).length;
    if (prem) { var pp = L.site.surcharges.premium.price; lines.push({ label: "プレミアムシート追加料金", n: prem, unit: pp, sub: pp * prem }); total += pp * prem; }
    return { lines: lines, total: total };
  }

  /* ---------- 共通部品 ---------- */
  function renderSteps() {
    U.$("#steps").innerHTML = STEPS.map(function (s, i) {
      var n = i + 1;
      return '<li class="' + (n < st.step ? "done" : n === st.step ? "current" : "") + '"' + (n === st.step ? ' aria-current="step"' : "") + ">" + s + "</li>";
    }).join("");
  }
  function summary() {
    var m = movie(), sh = show(), c = calc();
    var rows = "";
    rows += "<dt>作品</dt><dd>" + (m ? esc(m.title) : '<span class="muted">未選択</span>') + "</dd>";
    rows += "<dt>日時</dt><dd>" + (sh ? U.fmtDate(sh.date) + " " + U.hm(sh.start) + "〜" + U.hm(sh.end) : '<span class="muted">未選択</span>') + "</dd>";
    if (sh) rows += "<dt>劇場</dt><dd>SCREEN " + sh.screen + "｜" + sh.format + "｜" + sh.audio + "</dd>";
    rows += "<dt>座席</dt><dd>" + (st.seats.length ? st.seats.join("、") : '<span class="muted">未選択</span>') + "</dd>";
    var lines = c.lines.map(function (l) { return "<dt>" + esc(l.label) + "</dt><dd>" + yen(l.unit) + " × " + l.n + "</dd>"; }).join("");
    return '<aside class="summary" aria-labelledby="sum-h"><h2 id="sum-h">選択中の内容</h2><dl>' + rows + lines + "</dl>" +
      '<div class="total"><span>合計（税込）</span><b aria-live="polite">' + yen(c.total) + "</b></div>" +
      '<p class="muted small" style="margin:12px 0 0">デモのため決済は行われません。</p></aside>';
  }
  function layout(main) {
    U.$("#flow-root").innerHTML = st.step === 6 ? main : '<div class="flow"><div class="flow-main">' + main + "</div>" + summary() + "</div>";
    renderSteps();
    var h = U.$("#flow-root h2"); if (h && st._focus) { h.setAttribute("tabindex", "-1"); h.focus(); }
    st._focus = true;
  }
  function go(step) { st.step = step; save(); render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function nav(backStep, nextLabel, nextOk) {
    return '<div class="flow-nav">' + (backStep ? '<button class="btn btn-ghost" type="button" data-back="' + backStep + '">戻る</button>' : "<span></span>") +
      (nextLabel ? '<button class="btn btn-primary" type="button" data-next ' + (nextOk ? "" : "disabled") + ">" + nextLabel + "</button>" : "") + "</div>";
  }

  /* ---------- 1. 作品 ---------- */
  function step1() {
    var days = L.scheduleDays();
    var list = L.movies.filter(function (m) { return days.some(function (d) { return L.getShowings(d).some(function (s) { return s.movieId === m.id; }); }); });
    layout('<h2>作品を選んでください</h2><p class="muted small">7日以内に上映がある作品を表示しています。</p><div class="pick-list">' +
      list.map(function (m) {
        return '<button type="button" class="pick-movie" data-movie="' + m.id + '" aria-pressed="' + (st.movieId === m.id) + '"><img src="' + L.poster(m) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + L.posterFallback(m) + '\'"><b>' + esc(m.title) + '</b><span class="muted small">' + m.runtime + "分</span></button>";
      }).join("") + "</div>");
  }

  /* ---------- 2. 日時 ---------- */
  function step2() {
    var m = movie(), days = L.scheduleDays();
    var withShows = days.filter(function (d) { return L.getShowings(d).some(function (s) { return s.movieId === m.id; }); });
    if (!st.date || withShows.indexOf(st.date) < 0) st.date = withShows[0];
    var shows = L.getShowings(st.date).filter(function (s) { return s.movieId === m.id; });
    layout("<h2>上映日と時間を選んでください</h2>" +
      '<div class="date-tabs" role="tablist" aria-label="上映日">' + days.map(function (d) {
        var dt = U.parseYmd(d), w = dt.getDay(), has = withShows.indexOf(d) >= 0;
        return '<button type="button" role="tab" class="date-tab' + (w === 6 ? " sat" : w === 0 ? " sun" : "") + '" data-date="' + d + '" aria-selected="' + (d === st.date) + '"' + (has ? "" : " disabled") + '><span class="w">' + (dt.getMonth() + 1) + '月</span><span class="d">' + dt.getDate() + '</span><span class="w">' + U.WEEK[w] + '</span><span class="tag">' + (has ? L.dayTag(d) : "上映なし") + "</span></button>";
      }).join("") + "</div>" +
      '<div class="show-grid" id="pick-shows">' + shows.map(L.showLink).join("") + "</div>" + nav(1));
  }

  /* ---------- 3. 座席 ---------- */
  function step3() {
    var sh = show(), taken = L.takenSeats(sh), sc = L.getScreen(sh.screen);
    st.seats = st.seats.filter(function (id) { return !taken[id]; });
    var rows = L.seatLayout(sh.screen).map(function (r) {
      return '<div class="seat-row"><span class="row-label" aria-hidden="true">' + r.row + "</span>" + r.seats.map(function (s) {
        var isT = !!taken[s.id], sel = st.seats.indexOf(s.id) >= 0;
        var typeLabel = s.type === "premium" ? "プレミアムシート" : s.type === "wheel" ? "車いすスペース" : "";
        return '<button type="button" class="seat ' + (s.type !== "normal" ? s.type : "") + (isT ? " taken" : "") + '" data-seat="' + s.id + '" aria-pressed="' + sel + '"' + (isT ? ' disabled aria-label="' + s.id + " 予約済み" + '"' : ' aria-label="' + s.id + (typeLabel ? " " + typeLabel : "") + '"') + ">" + (sel ? s.col : "") + "</button>" + (s.aisle ? '<span class="aisle" aria-hidden="true"></span>' : "");
      }).join("") + '<span class="row-label" aria-hidden="true">' + r.row + "</span></div>";
    }).join("");
    layout("<h2>座席を選んでください</h2>" +
      '<p class="muted small">SCREEN ' + sh.screen + "（" + sc.label + "）｜1回の購入で最大" + MAX_SEATS + "席まで選べます。<span id=\"seat-count\">選択中 " + st.seats.length + "席</span></p>" +
      '<div class="seatmap-wrap"><div class="screen-bar">SCREEN</div><p class="seat-hint">座席表は左右にスクロールできます</p><div class="seatmap-scroll"><div class="seatmap" role="group" aria-label="座席表">' + rows + "</div></div>" +
      '<div class="seat-legend"><span><i></i>空席</span><span><i class="sel"></i>選択中</span><span><i class="taken"></i>予約済み</span>' + (sc.premiumRows.length ? '<span><i class="premium"></i>プレミアム（+1,000円）</span>' : "") + '<span><i class="wheel"></i>車いすスペース</span></div></div>' +
      nav(2, "券種の選択へ進む", st.seats.length > 0));
    fitSeats(sc);
  }
  // 座席表が画面幅に収まるよう席の大きさを調整（最小16px、それ以下は横スクロール）
  function fitSeats(sc) {
    var wrap = U.$(".seatmap-scroll"); if (!wrap) return;
    var gap = window.innerWidth <= 560 ? 3 : 5;
    var avail = wrap.clientWidth - 2 * 20 - 2 * 16 - (sc.cols + 4) * gap;
    var size = Math.max(16, Math.min(26, Math.floor(avail / sc.cols)));
    U.$(".seatmap").style.setProperty("--seat", size + "px");
  }
  window.addEventListener("resize", function () { if (st && st.step === 3 && show()) fitSeats(L.getScreen(show().screen)); });

  /* ---------- 4. 券種 ---------- */
  function step4() {
    var sh = show(), n = st.seats.length;
    if (ticketCount() > n) st.ticketsSet = false;
    if (!st.ticketsSet) { st.tickets = { general: n }; st.ticketsSet = true; save(); }
    var rows = L.site.ticketTypes.map(function (t) {
      var p = L.priceFor(t.id, sh), c = st.tickets[t.id] || 0;
      return '<div class="tt-row"><span class="name">' + esc(t.label) + (t.note ? '<span class="note">' + esc(t.note) + "</span>" : "") + (p.reason ? '<span class="note" style="color:var(--amber)">' + esc(p.reason) + "適用</span>" : "") + "</span>" +
        '<span class="price">' + (p.price < p.base ? "<s>" + yen(p.base + p.surcharge) + "</s>" : "") + yen(p.price + p.surcharge) + "</span>" +
        '<span class="stepper"><button type="button" data-tt="' + t.id + '" data-d="-1" aria-label="' + esc(t.label) + 'を1枚減らす"' + (c ? "" : " disabled") + '>−</button><output aria-live="polite">' + c + '</output><button type="button" data-tt="' + t.id + '" data-d="1" aria-label="' + esc(t.label) + 'を1枚増やす"' + (ticketCount() < n ? "" : " disabled") + ">＋</button></span></div>";
    }).join("");
    var left = n - ticketCount();
    var sur = L.site.surcharges[sh.format];
    layout("<h2>券種と枚数を選んでください</h2>" +
      '<p class="muted small">選択した座席 ' + n + "席分の券種を選びます。" + (sur ? "表示料金には" + sur.label + "の追加料金（" + yen(sur.price) + "）を含みます。" : "") + "</p>" +
      '<div class="ticket-types">' + rows + "</div>" +
      '<p class="small" style="margin-top:14px" aria-live="polite">' + (left ? '<span style="color:var(--amber)">あと' + left + "枚選んでください。</span>" : "座席数と枚数がそろいました。") + "</p>" +
      nav(3, "購入内容の確認へ", left === 0));
  }

  /* ---------- 5. 確認 ---------- */
  function step5() {
    var m = movie(), sh = show(), c = calc();
    layout("<h2>購入内容の確認</h2>" +
      '<div class="notice warn">これはデモです。「購入を確定する」を押しても、実際の予約・決済は行われず、料金も発生しません。</div>' +
      '<div class="seatmap-wrap" style="padding:20px"><dl class="spec" style="margin:0">' +
      "<dt>作品</dt><dd>" + esc(m.title) + (m.ageLimit && m.ageLimit !== "G" ? "（" + m.ageLimit + "）" : "") + "</dd>" +
      "<dt>上映日時</dt><dd>" + U.fmtDate(sh.date, true) + " " + U.hm(sh.start) + "開映（" + U.hm(sh.end) + "終映予定）</dd>" +
      "<dt>スクリーン</dt><dd>SCREEN " + sh.screen + "｜" + sh.format + "｜" + sh.audio + "</dd>" +
      "<dt>座席</dt><dd>" + st.seats.join("、") + "</dd>" +
      c.lines.map(function (l) { return "<dt>" + esc(l.label) + "</dt><dd>" + yen(l.unit) + " × " + l.n + "枚 ＝ " + yen(l.sub) + "</dd>"; }).join("") +
      '<dt>合計</dt><dd><b style="font-size:1.3rem;color:var(--amber)">' + yen(c.total) + "</b>（税込）</dd></dl></div>" +
      '<form id="confirm-form" novalidate style="margin-top:20px"><div class="form-grid"><div class="field full"><label for="t-mail">確認メールの送信先（デモ・送信されません）<span class="req">必須</span></label><input class="input" id="t-mail" name="email" type="email" autocomplete="email" placeholder="name@example.com"><span class="field-error" data-error-for="email"></span></div>' +
      '<div class="field full"><label class="check"><input type="checkbox" name="agree"> 年齢制限・入場時の注意事項を確認しました</label><span class="field-error" data-error-for="agree"></span></div></div>' +
      '<div class="flow-nav"><button class="btn btn-ghost" type="button" data-back="4">戻る</button><button class="btn btn-primary" type="submit">購入を確定する（デモ）</button></div></form>');
    U.$("#confirm-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = L.validate(e.target, { email: L.rules.email, agree: function (v) { return v ? "" : "確認のうえチェックを入れてください。"; } });
      if (!ok) return;
      var booked = L.store.get("booked", {});
      booked[sh.id] = (booked[sh.id] || []).concat(st.seats);
      L.store.set("booked", booked);
      st.done = { no: "DEMO-" + String(U.hash(sh.id + st.seats.join() + Date.now()) % 1000000).padStart(6, "0"), total: c.total, lines: c.lines };
      go(6);
    });
  }

  /* ---------- 6. 完了 ---------- */
  function step6() {
    var m = movie(), sh = show();
    layout('<div class="complete"><h2 style="font-size:var(--fs-2xl)">デモ購入が完了しました</h2>' +
      '<p>実際の予約・決済は行われていません。この画面は操作の流れを確認するためのものです。</p>' +
      '<div class="ticket-stub"><span class="demo-stamp">DEMO</span><h2>' + esc(m.title) + "</h2><dl>" +
      "<dt>番号</dt><dd>" + st.done.no + "（デモ用・入場には使えません）</dd>" +
      "<dt>日時</dt><dd>" + U.fmtDate(sh.date, true) + " " + U.hm(sh.start) + "開映</dd>" +
      "<dt>劇場</dt><dd>SCREEN " + sh.screen + "｜" + sh.format + "｜" + sh.audio + "</dd>" +
      "<dt>座席</dt><dd>" + st.seats.join("、") + "</dd>" +
      "<dt>合計</dt><dd>" + yen(st.done.total) + "（デモ・請求なし）</dd></dl></div>" +
      '<p class="muted small">選んだ座席は、この端末のブラウザ内でのみ「予約済み」として表示されます。</p>' +
      '<div class="flow-nav" style="justify-content:center"><button class="btn btn-ghost" type="button" id="undo">このデモ予約を取り消す</button><a class="btn btn-quiet" href="food.html">フードを事前注文する</a><button class="btn btn-primary" type="button" id="again">別のチケットを購入する</button></div></div>');
    U.$("#again").addEventListener("click", function () { st = fresh(); save(); render(); });
    U.$("#undo").addEventListener("click", function () {
      var booked = L.store.get("booked", {});
      booked[sh.id] = (booked[sh.id] || []).filter(function (id) { return st.seats.indexOf(id) < 0; });
      L.store.set("booked", booked);
      L.toast("デモ予約を取り消しました。座席は空席に戻りました");
      this.disabled = true;
    });
  }

  function render() {
    // 状態の整合性チェック（データ変更や日付経過に備える）
    if (st.step >= 2 && !movie()) st = fresh();
    if (st.step >= 3 && (!show() || (st.step < 6 && L.isPast(show())))) { st.step = movie() ? 2 : 1; st.showId = null; st.seats = []; }
    [null, step1, step2, step3, step4, step5, step6][st.step]();
  }

  document.addEventListener("DOMContentLoaded", function () {
    st = load() || fresh();
    if (st.step === 6) st = fresh();
    st._focus = false;
    var qShow = U.qs("show"), qMovie = U.qs("movie");
    if (qShow && L.getShowing(qShow)) {
      var sh = L.getShowing(qShow);
      if (st.showId !== qShow) { st = fresh(); st.movieId = sh.movieId; st.date = sh.date; st.showId = qShow; }
      st.step = 3; st._focus = false;
    } else if (qMovie && L.getMovie(qMovie)) {
      if (st.movieId !== qMovie) { st = fresh(); st.movieId = qMovie; }
      st.step = 2; st._focus = false;
    }
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* noop */ }

    U.$("#flow-root").addEventListener("click", function (e) {
      var t = e.target;
      var pm = t.closest("[data-movie]");
      if (pm) { if (st.movieId !== pm.getAttribute("data-movie")) { st.movieId = pm.getAttribute("data-movie"); st.date = null; st.showId = null; st.seats = []; st.tickets = {}; } go(2); return; }
      var dt = t.closest("[data-date]");
      if (dt) { st.date = dt.getAttribute("data-date"); save(); render(); U.$('[data-date="' + st.date + '"]').focus(); return; }
      var showA = t.closest("#pick-shows a.show");
      if (showA) {
        e.preventDefault();
        if (showA.getAttribute("aria-disabled") === "true") return;
        var id = new URLSearchParams(showA.getAttribute("href").split("?")[1]).get("show");
        if (st.showId !== id) { st.showId = id; st.seats = []; st.tickets = {}; st.ticketsSet = false; }
        go(3); return;
      }
      var seat = t.closest("[data-seat]");
      if (seat && !seat.disabled) {
        var sid = seat.getAttribute("data-seat"), i = st.seats.indexOf(sid);
        if (i >= 0) st.seats.splice(i, 1);
        else if (st.seats.length >= MAX_SEATS) { L.toast("一度に選べるのは" + MAX_SEATS + "席までです"); return; }
        else st.seats.push(sid);
        st.seats.sort(function (a, b) { return a.charCodeAt(0) - b.charCodeAt(0) || parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10); });
        st.tickets = {}; st.ticketsSet = false; save(); st._focus = false; render();
        var again = U.$('[data-seat="' + sid + '"]'); if (again) again.focus();
        return;
      }
      var tt = t.closest("[data-tt]");
      if (tt && !tt.disabled) {
        var k = tt.getAttribute("data-tt"), d = +tt.getAttribute("data-d");
        st.tickets[k] = Math.max(0, (st.tickets[k] || 0) + d); if (!st.tickets[k]) delete st.tickets[k];
        save(); st._focus = false; render();
        var b = U.$('[data-tt="' + k + '"][data-d="' + d + '"]'); if (b && !b.disabled) b.focus();
        return;
      }
      if (t.closest("[data-back]")) { go(+t.closest("[data-back]").getAttribute("data-back")); return; }
      if (t.closest("[data-next]")) { go(st.step + 1); }
    });
    render();
  });
})();
