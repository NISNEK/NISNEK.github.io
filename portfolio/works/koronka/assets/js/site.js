/* ケーキ屋 ころん菓：全ページ共通
   商品やお知らせは data.js（data/shop.json から作成）。管理画面での変更は、このブラウザの中だけに保存して上に重ねる */
(function () {
  "use strict";
  var KEY = "koronka-admin", RKEY = "koronka-reservations", WD = ["日", "月", "火", "水", "木", "金", "土"];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(k) { var a = k.split("-"); return new Date(+a[0], a[1] - 1, +a[2]); }
  function add(k, n) { var d = parse(k); d.setDate(d.getDate() + n); return iso(d); }
  function yen(n) { return Number(n).toLocaleString("ja-JP") + "円"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function day(k) { var d = parse(k); return (d.getMonth() + 1) + "月" + d.getDate() + "日（" + WD[d.getDay()] + "）"; }
  /* どこから見ても、日本時間で判定する */
  var NOW = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" })), TODAY = iso(NOW), HM = pad(NOW.getHours()) + ":" + pad(NOW.getMinutes());
  var A, D, K = window.K = {};

  /* ---------- 管理画面の変更を重ねる ---------- */
  function apply() {
    A = load(KEY, {}); D = JSON.parse(JSON.stringify(window.KD));
    ["cakes", "cuts", "baked"].forEach(function (g) { D[g].forEach(function (c) {
      var o = (A.items || {})[c.id] || {};
      c.state = o.state || "販売中"; if (g === "cakes") { c.web = o.web !== false; c.lead = o.lead || c.lead; }
      Object.keys(o.prices || {}).forEach(function (k) { if (c.prices) c.prices[k] = o.prices[k]; else c.price[k][1] = o.prices[k]; });
    }); });
    D.sets.forEach(function (s) { s.state = "販売中"; });
    if (A.news) D.news = A.news;
    D.seasons.forEach(function (s) { var o = (A.seasons || {})[s.id]; if (o) for (var k in o) s[k] = o[k]; });
    if (A.shop) for (var k in A.shop) D.shop[k] = A.shop[k];
    K.D = D; K.A = A;
  }
  function item(id) { return [].concat(D.cakes, D.cuts, D.baked, D.sets).filter(function (c) { return c.id === id; })[0]; }
  function dayInfo(k) {
    var s = D.shop, md = k.slice(5), o = (A.days || {})[k];
    if (o === "closed") return { closed: true, why: "臨時休業", c: "c-cl" };
    if (md >= s.newYear[0] || md <= s.newYear[1]) return { closed: true, why: "休業", c: "c-ny" };
    if (s.closedWeekdays.indexOf(parse(k).getDay()) >= 0 && o !== "open") return { closed: true, why: "定休日", c: "c-hol" };
    return { closed: false };
  }
  function reservations() { return load(RKEY, []); }
  function bookedOn(k) { return reservations().filter(function (r) { return r.date === k && r.status !== "キャンセル"; }).length; }
  function inMonth(c, m) { return !c.months || c.months.indexOf(m) >= 0; }
  /* そのケーキをその日に受け取れるか。受け取れないときは、色分けの名前と理由を返す */
  function pickup(c, k) {
    var i = dayInfo(k);
    if (i.closed) return { c: "c-hol", why: i.why };
    if (k < add(TODAY, c.lead) || !inMonth(c, +k.slice(5, 7))) return { c: "c-no", why: "選択不可" };
    if (bookedOn(k) >= D.shop.dailyLimit) return { c: "c-full", why: "受付終了" };
    return null;
  }
  /* 予約は60日先まで */
  function firstPickup(c) { for (var i = 1; i <= 60; i++) { var k = add(TODAY, i); if (!pickup(c, k)) return k; } return null; }
  function monthsText(c) { return c.months ? c.months[0] + "〜" + c.months[c.months.length - 1] + "月" : "通年"; }
  function price(c) { return typeof c.price === "string" ? c.price : c.prices ? yen(Math.min.apply(null, Object.keys(c.prices).map(function (k) { return c.prices[k]; }))) + "〜" : yen(c.price[0][1]) + "／" + c.price[0][0]; }
  function season() {
    var m = NOW.getMonth() + 1, q = new URLSearchParams(location.search).get("season");
    return D.seasons.filter(function (s) { return s.id === (q || A.season); })[0] || D.seasons.filter(function (s) { return s.months.indexOf(m) >= 0; })[0];
  }
  function calendar(y, m, cell) {
    var n = new Date(y, m + 1, 0).getDate(), h = "<tr>" + new Array(new Date(y, m, 1).getDay() + 1).join("<td></td>");
    for (var d = 1; d <= n; d++) { var k = y + "-" + pad(m + 1) + "-" + pad(d); h += "<td>" + cell(k, d) + "</td>"; if (parse(k).getDay() === 6 && d < n) h += "</tr><tr>"; }
    return '<table class="cal"><caption>' + y + "年" + (m + 1) + "月</caption><thead><tr>" + WD.map(function (w) { return '<th scope="col">' + w + "</th>"; }).join("") + "</tr></thead><tbody>" + h + "</tr></tbody></table>";
  }
  function months(n, cell) { var b = parse(TODAY), h = ""; for (var i = 0; i < n; i++) { var f = new Date(b.getFullYear(), b.getMonth() + i, 1); h += calendar(f.getFullYear(), f.getMonth(), cell); } return h; }
  K.KEY = KEY; K.RKEY = RKEY; K.TODAY = TODAY; K.load = load; K.save = save; K.apply = apply; K.item = item; K.dayInfo = dayInfo; K.reservations = reservations; K.bookedOn = bookedOn; K.pickup = pickup; K.firstPickup = firstPickup; K.monthsText = monthsText; K.price = price; K.months = months; K.add = add; K.parse = parse; K.yen = yen; K.esc = esc; K.day = day; K.pad = pad; K.inMonth = inMonth; K.season = season;

  /* ---------- 表示 ---------- */
  function render() {
    apply();
    var s = D.shop, i = dayInfo(TODAY), open = !i.closed && HM >= s.open && HM < s.close, t, se = season();
    if (i.closed) t = i.why === "休業" ? "12月31日〜1月4日は年末年始休業です" : i.why === "定休日" ? "本日は定休日です" : "本日は臨時休業です";
    else t = HM < s.open ? "本日の営業は" + s.open + "からです" : open ? "ただいま営業中です " + s.close + "まで" : "本日の営業は終了しました";
    $$("[data-bar]").forEach(function (e) { e.textContent = t; });
    $$("[data-now]").forEach(function (e) { e.textContent = open ? "ただいま営業中　" + s.close + "まで" : t; });
    $$("[data-dot]").forEach(function (e) { e.classList.toggle("is-off", !open); });
    /* 季節 */
    document.documentElement.dataset.season = se.id;
    $$("[data-s]").forEach(function (e) { e.textContent = se[e.dataset.s]; });
    var hr = $(".hero__r img"), top = item(se.items[0]);
    if (hr && hr.getAttribute("src").indexOf("/" + top.id + ".") < 0) { hr.removeAttribute("srcset"); hr.src = "assets/img/" + top.id + "-400.webp"; }
    var sl = $("[data-sea-list]"), now = sl && $$("li", sl).map(function (e) { return e.dataset.item; }).join();
    if (sl && now !== se.items.join()) sl.innerHTML = se.items.map(function (id) { var c = item(id); return '<li data-item="' + id + '"><a class="ring" href="' + (c.prices ? "decoration" : "menu") + ".html#" + id + '"><span class="ring__ph"><img src="assets/img/' + id + '-400.webp" width="400" height="400" alt=""></span><b class="ring__n">' + c.name.replace(/(の|と|チョコレート|フルーツ|ブルーベリー)(?=.)/g, "$1<wbr>") + '</b><span class="yen" data-price></span></a></li>'; }).join("");
    /* 価格・売り切れ・販売する月 */
    $$("[data-item]").forEach(function (e) {
      var c = item(e.dataset.item); if (!c) return;
      $$("[data-price]", e).forEach(function (p) { p.textContent = price(c); });
      $$("[data-pr]", e).forEach(function (p) { p.textContent = yen(c.prices ? c.prices[p.dataset.pr] : c.price[p.dataset.pr][1]); });
      var off = c.state !== "販売中" ? c.state : inMonth(c, NOW.getMonth() + 1) ? "" : monthsText(c) + "に販売", b = $("[data-off]", e), g = $("[data-go]", e), l = $("[data-lead]", e);
      if (b) { b.hidden = !off; b.textContent = off; e.classList.toggle("is-off", !!off); }
      if (l) l.textContent = c.web ? "受け取り日の" + c.lead + "日前まで" : "不可（電話・店頭のみ）";
      if (g) { var no = c.state !== "販売中" ? c.state : !c.web ? "電話・店頭のみ" : firstPickup(c) ? "" : monthsText(c) + "に販売"; g.textContent = no || "WEB予約"; if (no) { g.removeAttribute("href"); g.setAttribute("aria-disabled", "true"); } else { g.href = "reservation.html?cake=" + c.id; g.removeAttribute("aria-disabled"); } }
    });
    /* いま買えるものを先に並べる */
    $$("[data-sort]").forEach(function (u) { $$(".is-off", u).forEach(function (e) { u.appendChild(e); }); });
    /* お知らせ */
    var news = D.news.filter(function (n) { return n.state === "公開" && n.date <= TODAY; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    var nh = function (n) { return '<p><time datetime="' + n.date + '">' + n.date.replace(/-/g, ".") + '</time><span class="pill">' + esc(n.cat) + "</span></p>"; };
    var nl = $("[data-news]"); if (nl) nl.innerHTML = news.slice(0, 3).map(function (n) { return '<li><a href="news.html#' + n.id + '">' + nh(n) + "<b>" + esc(n.title) + "</b></a></li>"; }).join("");
    var ar = $("[data-arts]");
    if (ar) {
      var one = news.filter(function (n) { return "#" + n.id === location.hash; })[0];
      ar.innerHTML = (one ? [one] : news).map(function (n) { var short = !one && n.body.length > 46; return "<article>" + nh(n) + "<h2>" + esc(n.title) + "</h2><p>" + esc(short ? n.body.slice(0, 46) + "…" : n.body) + "</p>" + (one ? '<a class="btn btn--line" href="news.html">一覧に戻る</a>' : '<a class="btn btn--line btn--s" href="#' + n.id + '" aria-label="' + esc(n.title) + 'を詳しく見る">詳しく見る</a>') + "</article>"; }).join("");
    }
    var cal = $("[data-cal]");
    if (cal) cal.innerHTML = months(2, function (k, d) { var x = dayInfo(k); return '<span class="' + (x.c || "") + (k === TODAY ? " is-today" : "") + '">' + d + "<small>" + (x.closed ? x.why : "営業") + "</small></span>"; });
  }
  K.render = render; render();
  addEventListener("storage", function (e) { if (e.key === KEY || e.key === RKEY) { render(); document.dispatchEvent(new Event("k:update")); } });
  addEventListener("hashchange", function () { if ($("[data-arts]")) { render(); scrollTo(0, 0); } });
  if ($("[data-arts]")) $("[data-arts]").addEventListener("click", function (e) { var a = e.target.closest('a[href="news.html"]'); if (a) { e.preventDefault(); location.hash = ""; } });

  /* ---------- スマートフォンのメニュー ---------- */
  var bg = $("[data-burger]"), hd = $("[data-head]");
  if (bg) {
    var tg = function (on) { bg.setAttribute("aria-expanded", on); bg.setAttribute("aria-label", on ? "メニューを閉じる" : "メニュー"); hd.classList.toggle("is-open", on); };
    bg.addEventListener("click", function () { tg(bg.getAttribute("aria-expanded") !== "true"); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && hd.classList.contains("is-open")) { tg(false); bg.focus(); } });
    hd.addEventListener("click", function (e) { if (e.target.closest(".nav a")) tg(false); });
  }
  /* ---------- 分類の切り替え：いま見ている分類に色を付ける ---------- */
  var tb = $("[data-tabs]");
  if (tb) {
    var ls = $$("a", tb), secs = ls.map(function (a) { return $(a.getAttribute("href")); }), cur = -1, tick = false;
    var upd = function () { tick = false; var y = 190, n = 0; secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= y) n = i; });
      if (n === cur) return; cur = n; ls.forEach(function (a, i) { if (i === n) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      var u = ls[n].closest("ul"); u.scrollTo({ left: ls[n].offsetLeft - u.offsetLeft - 60 }); };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }
})();
