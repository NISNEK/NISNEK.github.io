/* =========================================================
   core.js — 全ページ共通の処理
   ・ヘッダー/フッターの描画、スマホナビ
   ・ローカルストレージ（お気に入り・カート・予約デモ）
   ・上映スケジュールの生成（デモ用・決定的に生成）
   ・料金計算
   file:// で直接開けるよう ES Modules は使わず、グローバル LUMINA にまとめています。
   ========================================================= */
(function () {
  "use strict";
  var L = window.LUMINA = window.LUMINA || {};

  /* ---------- 小さなユーティリティ ---------- */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var yen = function (n) { return "¥" + Number(n).toLocaleString("ja-JP"); };
  var WEEK = ["日", "月", "火", "水", "木", "金", "土"];
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var ymd = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var parseYmd = function (s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var fmtDate = function (s, withYear) {
    var d = typeof s === "string" ? parseYmd(s) : s;
    return (withYear ? d.getFullYear() + "年" : "") + (d.getMonth() + 1) + "月" + d.getDate() + "日（" + WEEK[d.getDay()] + "）";
  };
  var fmtDot = function (s) { return s.replace(/-/g, "."); };
  var hm = function (min) { return Math.floor(min / 60) + ":" + pad(min % 60); };
  var today = function () { var d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  var addDays = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
  var qs = function (key) { return new URLSearchParams(location.search).get(key); };
  // 文字列から決定的な疑似乱数（同じ上映回は常に同じ空席状況になる）
  var hash = function (str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  var rng = function (seed) { var s = hash(String(seed)) || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; };

  var U;
  L.util = U = { $: $, $$: $$, esc: esc, yen: yen, ymd: ymd, parseYmd: parseYmd, fmtDate: fmtDate, fmtDot: fmtDot, hm: hm, today: today, addDays: addDays, qs: qs, hash: hash, rng: rng, WEEK: WEEK };

  /* ---------- ストレージ（使えない環境でも落ちないように） ---------- */
  var mem = {};
  L.store = {
    get: function (k, def) {
      try { var v = localStorage.getItem("lumina:" + k); return v == null ? def : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : def; }
    },
    set: function (k, v) {
      try { localStorage.setItem("lumina:" + k, JSON.stringify(v)); } catch (e) { mem[k] = v; }
      document.dispatchEvent(new CustomEvent("lumina:store", { detail: { key: k } }));
    }
  };

  /* ---------- 作品 ---------- */
  L.getMovie = function (id) { return (L.movies || []).filter(function (m) { return m.id === id; })[0] || null; };
  // 公式ポスター（映画.comから取得しローカル保存）。無い場合は当館デザインのSVGにフォールバック
  L.poster = function (m) { return L.movieImages && L.movieImages[m.id] ? "assets/images/posters-official/" + m.id + ".jpg" : L.posterFallback(m); };
  L.posterFallback = function (m) { return "assets/images/posters/" + m.id + ".svg"; };
  L.still = function (m) { return L.movieImages && L.movieImages[m.id] ? "assets/images/stills/" + m.id + ".jpg" : L.posterFallback(m); };
  L.posterImg = function (m, attrs) {
    return '<img src="' + L.poster(m) + '" alt="' + esc(m.title) + ' ポスター" ' + (attrs || 'loading="lazy"') +
      ' onerror="this.onerror=null;this.src=\'' + L.posterFallback(m) + '\'">';
  };
  L.statusLabel = { now: "上映中", soon: "公開予定", ended: "上映終了" };

  /* お気に入り */
  L.fav = {
    list: function () { return L.store.get("favorites", []); },
    has: function (id) { return L.fav.list().indexOf(id) >= 0; },
    toggle: function (id) {
      var l = L.fav.list(), i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1); else l.push(id);
      L.store.set("favorites", l);
      return i < 0;
    }
  };

  /* ---------- 上映スケジュール生成（デモ） ----------
     今日から7日分を、スクリーンごとに上映作品を割り当てて時間を詰めて組みます。
     実データに置き換える場合は L.getShowings(dateStr) をAPI呼び出しに差し替えてください。 */
  var DAYS = 7;
  var cache = {};
  L.scheduleDays = function () {
    var t = today(), out = [];
    for (var i = 0; i < DAYS; i++) out.push(ymd(addDays(t, i)));
    return out;
  };
  function screeningMovies(dateStr) {
    return (L.movies || []).filter(function (m) {
      if (m.status === "now") return true;
      if (m.status === "soon") return m.theaterStart <= dateStr;
      return false;
    });
  }
  L.getShowings = function (dateStr) {
    if (cache[dateStr]) return cache[dateStr];
    var screens = L.site.screens, movies = screeningMovies(dateStr);
    var r = rng("day" + dateStr);
    // 重み：注目作は2スクリーン、それ以外は1スクリーン
    var assign = {}; screens.forEach(function (s) { assign[s.no] = []; });
    var maxMovies = movies.filter(function (m) { return m.formats.indexOf("LUMINA MAX") >= 0; });
    // SCREEN 1（LUMINA MAX）は対応作品を日替わりで2〜3本
    var off = hash(dateStr) % Math.max(1, maxMovies.length);
    for (var k = 0; k < Math.min(3, maxMovies.length); k++) assign[1].push(maxMovies[(off + k) % maxMovies.length]);
    var others = movies.slice().sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    var sIdx = 0, normal = screens.filter(function (s) { return s.no !== 1; });
    others.forEach(function (m) {
      var copies = m.featured ? 2 : 1;
      if (m.formats.length === 1 && m.formats[0] === "LUMINA MAX") copies = 0; // MAX専用作品は SCREEN1 のみ
      for (var c = 0; c < copies; c++) { assign[normal[sIdx % normal.length].no].push(m); sIdx++; }
    });
    var list = [];
    screens.forEach(function (s) {
      var ms = assign[s.no]; if (!ms.length) return;
      var t = 9 * 60 + (s.no * 7) % 30 + Math.floor(r() * 3) * 5; // 開始時刻を少しずらす
      var i = 0, guard = 0;
      while (t <= 22 * 60 + 30 && guard++ < 20) {
        var m = ms[i % ms.length];
        var fmt = s.no === 1 && m.formats.indexOf("LUMINA MAX") >= 0 ? "LUMINA MAX"
          : (m.formats.indexOf("3D") >= 0 && (s.no === 2 || s.no === 3) && i % 2 === 1 ? "3D" : "2D");
        var audio = m.audio[(i + s.no) % m.audio.length];
        var startMin = Math.round(t / 5) * 5;
        var id = dateStr.replace(/-/g, "") + "-" + s.no + "-" + pad(Math.floor(startMin / 60)) + pad(startMin % 60);
        list.push({
          id: id, date: dateStr, movieId: m.id, screen: s.no, start: startMin,
          end: startMin + 10 + m.runtime, format: fmt, audio: audio,
          family: s.no === 5 && startMin < 12 * 60 && [0, 6].indexOf(parseYmd(dateStr).getDay()) >= 0
        });
        t = startMin + 10 + m.runtime + 25; // 予告10分＋清掃・入替25分
        i++;
      }
    });
    list.sort(function (a, b) { return a.start - b.start || a.screen - b.screen; });
    cache[dateStr] = list;
    return list;
  };
  L.getShowing = function (id) {
    if (!id) return null;
    var m = /^(\d{4})(\d{2})(\d{2})-/.exec(id); if (!m) return null;
    var ds = m[1] + "-" + m[2] + "-" + m[3];
    return L.getShowings(ds).filter(function (s) { return s.id === id; })[0] || null;
  };
  L.getScreen = function (no) { return L.site.screens.filter(function (s) { return s.no === no; })[0]; };
  L.isPast = function (sh) {
    var now = new Date(), d = parseYmd(sh.date);
    d.setMinutes(sh.start - 20); // 開映20分前で販売終了
    return now > d;
  };

  /* 座席表と予約済み席（デモ：決定的生成＋この端末で「購入」した席） */
  var ROWS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  L.seatLayout = function (screenNo) {
    var s = L.getScreen(screenNo), rows = [];
    var aisleAfter = s.cols >= 20 ? [5, s.cols - 5] : [3, s.cols - 3];
    for (var r = 0; r < s.rows; r++) {
      var letter = ROWS[r], seats = [];
      for (var c = 1; c <= s.cols; c++) {
        var type = s.premiumRows.indexOf(letter) >= 0 ? "premium" : "normal";
        if (r === s.rows - 1 && s.premiumRows.indexOf(letter) < 0 && c <= s.wheelchair) type = "wheel";
        seats.push({ id: letter + c, row: letter, col: c, type: type, aisle: aisleAfter.indexOf(c) >= 0 });
      }
      rows.push({ row: letter, seats: seats });
    }
    return rows;
  };
  L.takenSeats = function (sh) {
    var s = L.getScreen(sh.screen), r = rng("seat" + sh.id);
    var dow = parseYmd(sh.date).getDay();
    var base = 0.18 + (sh.start >= 17 * 60 ? 0.22 : 0) + (dow === 0 || dow === 6 ? 0.2 : 0);
    var m = L.getMovie(sh.movieId); if (m && m.featured) base += 0.15;
    base = Math.min(base + r() * 0.25 - 0.1, 0.97);
    if (r() < 0.06) base = 1; // まれに満席回
    var taken = {};
    L.seatLayout(sh.screen).forEach(function (row, ri) {
      row.seats.forEach(function (seat) {
        var center = 1 - Math.abs(seat.col - (s.cols + 1) / 2) / s.cols; // 中央・後方ほど埋まりやすい
        var p = base * (0.7 + center * 0.4) * (0.75 + ri / s.rows * 0.4);
        if (base >= 1 || r() < p) taken[seat.id] = true;
      });
    });
    var mine = L.store.get("booked", {})[sh.id] || [];
    mine.forEach(function (id) { taken[id] = true; });
    return taken;
  };
  L.availability = function (sh) {
    var total = L.getScreen(sh.screen).rows * L.getScreen(sh.screen).cols;
    var t = Object.keys(L.takenSeats(sh)).length, left = total - t;
    var level = left <= 0 ? "full" : left / total < 0.15 ? "few" : "ok";
    return { left: left, total: total, level: level, label: level === "full" ? "満席" : level === "few" ? "残りわずか" : "購入可" };
  };

  /* 料金計算 */
  L.priceFor = function (typeId, sh) {
    var t = L.site.ticketTypes.filter(function (x) { return x.id === typeId; })[0];
    var base = t.price, reason = "";
    if (t.discountable && sh) {
      var d = parseYmd(sh.date);
      L.site.discountDays.forEach(function (dd) {
        var hit = (dd.id === "firstday" && d.getDate() === 1) || (dd.id === "wednesday" && d.getDay() === 3) || (dd.id === "late" && sh.start >= 20 * 60);
        if (hit && dd.price < base) { base = dd.price; reason = dd.label; }
      });
    }
    var sur = 0;
    if (sh && L.site.surcharges[sh.format]) sur = L.site.surcharges[sh.format].price;
    return { base: t.price, price: base, surcharge: sur, reason: reason, type: t };
  };
  L.dayTag = function (dateStr) {
    var d = parseYmd(dateStr);
    if (d.getDate() === 1) return "ファーストデイ";
    if (d.getDay() === 3) return "サービスデイ";
    return "";
  };

  /* ---------- 共通UI ---------- */
  var ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-8.6C1.4 8.6 3 5 6.6 5c2 0 3.4 1.2 4.4 2.6C12 6.2 13.4 5 15.4 5 19 5 20.6 8.6 19.2 11.4 17 15.6 12 20 12 20z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>'
  };
  L.icon = ICON;
  L.logo = function (size) {
    // 映写レンズの光がスクリーンに届く形をモチーフにしたロゴマーク
    return '<svg viewBox="0 0 40 40" width="' + (size || 38) + '" height="' + (size || 38) + '" aria-hidden="true">' +
      '<rect x="0.5" y="0.5" width="39" height="39" rx="9" fill="#221b2d" stroke="#3d3349"/>' +
      '<path d="M9 20 L31 9 L31 31 Z" fill="#e9b86b" opacity=".28"/>' +
      '<path d="M9 20 L31 13.5 L31 26.5 Z" fill="#e9b86b" opacity=".55"/>' +
      '<circle cx="9" cy="20" r="3.4" fill="#e9b86b"/>' +
      '<rect x="31" y="8" width="2.4" height="24" rx="1.2" fill="#f3ede4"/></svg>';
  };

  var NAV = [
    { href: "index.html", label: "トップ" },
    { href: "movies.html", label: "上映作品" },
    { href: "schedule.html", label: "上映スケジュール" },
    { href: "ticket.html", label: "チケット購入" },
    { href: "food.html", label: "フード・ドリンク" },
    { href: "membership.html", label: "会員サービス" },
    { href: "theater.html", label: "劇場案内" },
    { href: "news.html", label: "お知らせ" }
  ];

  function currentPage() {
    var p = location.pathname.split("/").pop() || "index.html";
    if (p === "movie.html") return "movies.html";
    return p;
  }

  function renderHeader() {
    var host = $("#site-header"); if (!host) return;
    var cur = currentPage();
    host.className = "site-header";
    host.innerHTML =
      '<div class="wrap">' +
      '<a class="brand" href="index.html" aria-label="ルミナシネマズ港灯 トップページ">' + L.logo() +
      '<span class="brand-text"><b>LUMINA</b><span>シネマズ港灯</span></span></a>' +
      '<nav class="global-nav" id="global-nav" aria-label="メインメニュー">' +
      '<form class="mobile-search" action="movies.html" role="search"><label class="sr-only" for="m-q">作品を検索</label><input id="m-q" name="q" type="search" placeholder="作品名・監督・出演者で検索"></form>' +
      "<ul>" + NAV.map(function (n) {
        return '<li><a href="' + n.href + '"' + (cur === n.href ? ' aria-current="page"' : "") + ">" + n.label + "</a></li>";
      }).join("") + "</ul></nav>" +
      '<div class="header-tools">' +
      '<form class="header-search" action="movies.html" role="search">' + ICON.search +
      '<label class="sr-only" for="h-q">作品を検索</label><input id="h-q" name="q" type="search" placeholder="作品を検索"></form>' +
      '<a class="icon-btn" href="movies.html?status=fav" aria-label="お気に入り">' + ICON.heart + '<span class="badge" id="fav-count" hidden></span></a>' +
      '<a class="icon-btn" href="food.html" aria-label="フードのカート">' + ICON.bag + '<span class="badge" id="cart-count" hidden></span></a>' +
      '<button class="icon-btn nav-toggle" type="button" aria-controls="global-nav" aria-expanded="false" aria-label="メニューを開く">' + ICON.menu + "</button>" +
      "</div></div>";
    var btn = $(".nav-toggle", host), nav = $("#global-nav");
    btn.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
      btn.innerHTML = open ? ICON.close : ICON.menu;
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) btn.click(); });
    updateBadges();
  }

  function updateBadges() {
    var f = $("#fav-count"), c = $("#cart-count");
    if (f) { var n = L.fav.list().length; f.textContent = n; f.hidden = !n; }
    if (c) { var q = L.store.get("cart", []).reduce(function (a, i) { return a + i.qty; }, 0); c.textContent = q; c.hidden = !q; }
  }
  document.addEventListener("lumina:store", updateBadges);

  function renderFooter() {
    var host = $("#site-footer"); if (!host) return;
    var s = L.site;
    host.className = "site-footer";
    host.innerHTML =
      '<div class="wrap"><div class="footer-grid">' +
      '<div><a class="brand" href="index.html">' + L.logo(44) + '<span class="brand-text"><b>LUMINA</b><span>シネマズ港灯</span></span></a>' +
      '<p class="muted" style="margin-top:14px">' + esc(s.address) + "<br>営業時間 8:30〜最終回終映まで</p></div>" +
      '<div><h2>作品・チケット</h2><ul><li><a href="movies.html">上映作品一覧</a></li><li><a href="movies.html?status=soon">公開予定</a></li><li><a href="schedule.html">上映スケジュール</a></li><li><a href="ticket.html">チケット購入</a></li><li><a href="theater.html#price">料金案内</a></li></ul></div>' +
      '<div><h2>劇場・サービス</h2><ul><li><a href="food.html">フード・ドリンク</a></li><li><a href="membership.html">LUMINA CLUB</a></li><li><a href="theater.html">劇場案内</a></li><li><a href="theater.html#access">アクセス・駐車場</a></li><li><a href="news.html">お知らせ</a></li></ul></div>' +
      '<div><h2>サポート</h2><ul><li><a href="theater.html#faq">よくある質問</a></li><li><a href="theater.html#contact">お問い合わせ</a></li></ul></div>' +
      "</div>" +
      '<p class="copyright">© 2026 LUMINA CINEMAS MINATOAKARI<br>© 2026 Kawagoe Kenshin</p></div>';
  }

  /* トースト通知 */
  var toastTimer;
  L.toast = function (msg) {
    var t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("is-show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("is-show"); }, 2400);
  };

  /* 作品カード */
  L.movieCard = function (m, opts) {
    opts = opts || {};
    var fav = L.fav.has(m.id);
    var sd = m.status === "soon" ? parseYmd(m.theaterStart) : null;
    var rel = m.status === "now" ? "上映中" : m.status === "soon" ? (sd.getMonth() + 1) + "/" + sd.getDate() + "〜上映" : "上映終了";
    return '<article class="movie-card">' +
      '<a class="cover" href="movie.html?id=' + m.id + '">' +
      '<div class="poster">' + L.posterImg(m, 'loading="lazy" width="600" height="900"') +
      '<span class="status-chip ' + m.status + '">' + rel + "</span></div>" +
      "<h3>" + esc(m.title) + (m.ageLimit && m.ageLimit !== "G" ? '<span class="age-chip">' + m.ageLimit + "</span>" : "") + "</h3></a>" +
      '<div class="meta">' + m.runtime + "分｜日本公開 " + fmtDot(m.release) + "</div>" +
      (opts.genres !== false ? '<div class="genre-tags">' + m.genres.map(function (g) { return "<span>" + esc(g) + "</span>"; }).join("") + "</div>" : "") +
      '<button class="fav-btn" type="button" data-fav="' + m.id + '" aria-pressed="' + fav + '" aria-label="' + esc(m.title) + 'をお気に入り' + (fav ? "から外す" : "に追加") + '">' + ICON.heart + "</button>" +
      "</article>";
  };
  // お気に入りボタン（イベント委譲）
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-fav]"); if (!b) return;
    e.preventDefault();
    var id = b.getAttribute("data-fav"), m = L.getMovie(id), on = L.fav.toggle(id);
    $$('[data-fav="' + id + '"]').forEach(function (x) {
      x.setAttribute("aria-pressed", String(on));
      if (x.classList.contains("fav-btn")) x.setAttribute("aria-label", m.title + "をお気に入り" + (on ? "から外す" : "に追加"));
      var lbl = x.querySelector("[data-fav-label]"); if (lbl) lbl.textContent = on ? "お気に入り登録済み" : "お気に入りに追加";
    });
    L.toast(on ? "「" + m.title + "」をお気に入りに追加しました" : "お気に入りから外しました");
  });

  /* 上映回ボタン（スケジュール・作品詳細で共通） */
  L.showLink = function (sh) {
    var m = L.getMovie(sh.movieId), past = L.isPast(sh), a = L.availability(sh);
    var cls = "show" + (past ? " is-past" : "") + (a.level === "full" && !past ? " is-full" : "");
    var fmtCls = sh.format === "LUMINA MAX" ? " max" : sh.format === "3D" ? " d3" : "";
    var label = U.hm(sh.start) + "開映 " + m.title + " SCREEN " + sh.screen + " " + sh.format + " " + sh.audio + " " + (past ? "販売終了" : a.label);
    return '<a class="' + cls + '" href="ticket.html?show=' + sh.id + '" aria-label="' + esc(label) + '"' + (past || a.level === "full" ? ' aria-disabled="true" tabindex="-1"' : "") + ">" +
      '<span class="t">' + U.hm(sh.start) + " <small>〜" + U.hm(sh.end) + "</small></span>" +
      '<span class="s">SCREEN ' + sh.screen + "</span>" +
      '<span class="fmt"><span class="fmt-tag' + fmtCls + '">' + sh.format + '</span><span class="fmt-tag">' + sh.audio + "</span>" + (sh.family ? '<span class="fmt-tag">ファミリー上映</span>' : "") + (sh.start >= 1200 ? '<span class="fmt-tag">レイト</span>' : "") + "</span>" +
      '<span class="avail ' + (past ? "" : a.level) + '">' + (past ? "販売終了" : a.label) + "</span></a>";
  };

  /* フォームの簡易バリデーション */
  L.validate = function (form, rules) {
    var ok = true, first = null;
    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name]; if (!el) return;
      var msg = rules[name](el.type === "checkbox" ? el.checked : el.value.trim(), form);
      var err = form.querySelector('[data-error-for="' + name + '"]');
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg || "";
      if (msg) { ok = false; if (!first) first = el; }
    });
    if (first) first.focus();
    return ok;
  };
  L.rules = {
    required: function (label) { return function (v) { return v ? "" : label + "を入力してください。"; }; },
    email: function (v) { return !v ? "メールアドレスを入力してください。" : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "メールアドレスの形式で入力してください（例：name@example.com）。"; },
    tel: function (v) { return !v ? "電話番号を入力してください。" : /^0\d{1,4}-?\d{1,4}-?\d{3,4}$/.test(v) ? "" : "電話番号は半角数字で入力してください（例：090-1234-5678）。"; }
  };

  document.addEventListener("DOMContentLoaded", function () {
    renderHeader();
    renderFooter();
  });
})();
