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
  var NOW, TODAY, HM;
  function clock() { NOW = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" })); TODAY = iso(NOW); HM = pad(NOW.getHours()) + ":" + pad(NOW.getMinutes()); }
  clock(); document.documentElement.classList.add("js");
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
    else t = HM < s.open ? "本日の営業は" + s.open + "からです" : open ? "本日は" + s.close + "まで営業" : "本日の営業は終了しました";
    $$("[data-bar]").forEach(function (e) { e.textContent = t; });
    $$("[data-dot]").forEach(function (e) { e.classList.toggle("is-off", !open); });
    /* 季節 */
    var sea = $("[data-sea]");
    if (sea) {
      if (K.view) se = D.seasons.filter(function (s) { return s.id === K.view; })[0];
      sea.style.setProperty("--bg", se.bg); sea.style.setProperty("--fg", se.fg);
      $$("[data-s]", sea).forEach(function (e) { e.textContent = se[e.dataset.s]; });
      $$("[data-sea-go]", sea).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.seaGo === se.id); });
      var im = $("[data-sea-pic] img"), src = "assets/img/" + se.pic + ".webp";
      if (im.getAttribute("src").split("?")[0] !== src) { im.src = src; im.className = ""; void im.offsetWidth; im.className = (se.cut ? "is-cut" : "") + (K.view ? " is-in" : ""); }
      $("[data-sea-list]").innerHTML = se.items.map(function (id) { var c = item(id); return '<li data-item="' + id + '"><a href="' + (c.prices ? "decoration" : "menu") + ".html#" + id + '"><b>' + c.name + '</b><span class="yen" data-price></span></a></li>'; }).join("");
    }
    /* カフェ：いま注文できるセット */
    $$("[data-sets]").forEach(function (u) {
      var on = null, last = "";
      $$("li", u).forEach(function (l) { var y = !i.closed && HM >= l.dataset.from && HM < l.dataset.to; l.classList.toggle("is-now", y); if (y) on = l; last = l.dataset.to; });
      var m = $("[data-sets-now]", u.parentNode); m.textContent = i.closed ? "本日は休業日のため、セットの提供はありません。" : on ? "ただいま「" + $("h3", on).textContent + "」をご注文いただけます。" : HM >= last ? "本日のセット提供は終了しました。" : "セットは10:00からご注文いただけます。";
    });
    /* これから7日間の営業 */
    var wk = $("[data-week]");
    if (wk) { var wh = ""; for (var w = 0; w < 7; w++) { var wd = add(TODAY, w), wi = dayInfo(wd); wh += '<li class="' + (wi.closed ? "is-off" : "") + '"><small>' + (w ? WD[parse(wd).getDay()] + "曜日" : "今日") + "</small><b>" + parse(wd).getDate() + "</b><span>" + (wi.closed ? wi.why : s.open + "〜" + s.close) + "</span></li>"; } wk.innerHTML = wh; }
    /* 価格・売り切れ・販売する月 */
    $$("[data-item]").forEach(function (e) {
      var c = item(e.dataset.item); if (!c) return;
      $$("[data-price]", e).forEach(function (p) { p.textContent = price(c); });
      $$("[data-pr]", e).forEach(function (p) { p.textContent = yen(c.prices ? c.prices[p.dataset.pr] : c.price[p.dataset.pr][1]); });
      var off = c.state !== "販売中" ? c.state : inMonth(c, NOW.getMonth() + 1) ? "" : monthsText(c) + "に販売", b = $("[data-off]", e), g = $("[data-go]", e), l = $("[data-lead]", e);
      if (b) { b.hidden = !off; b.textContent = off; e.classList.toggle("is-off", !!off); }
      if (l) l.textContent = c.web ? "受け取り日の" + c.lead + "日前まで" : "不可（電話・店頭のみ）";
      if (g) { var no = c.state !== "販売中" ? c.state : !c.web ? "電話・店頭のみ" : firstPickup(c) ? "" : monthsText(c) + "に販売"; g.textContent = no || "このケーキを予約する"; if (no) { g.removeAttribute("href"); g.setAttribute("aria-disabled", "true"); } else { g.href = "reservation.html?cake=" + c.id; g.removeAttribute("aria-disabled"); } }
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

  /* ---------- ヘッダー：下へ進むと隠れ、上へ戻ると出る ---------- */
  var hd = $("[data-head]"), ly = 0;
  function head() { var y = scrollY, up = y < ly || y < 80; if (Math.abs(y - ly) > 4 || y < 80) { hd.classList.toggle("is-hide", !up && !hd.classList.contains("is-open")); hd.classList.toggle("is-on", y > 80); document.body.classList.toggle("is-up", up && y > 80); ly = y; } }
  if (hd) { addEventListener("scroll", head, { passive: true }); head(); }

  /* ---------- スマートフォンのメニュー ---------- */
  var bg = $("[data-burger]");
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
    var upd = function () { tick = false; var y = 230, n = 0; secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= y) n = i; });
      if (n === cur) return; cur = n; ls.forEach(function (a, i) { if (i === n) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      var u = ls[n].closest("ul"); u.scrollTo({ left: ls[n].offsetLeft - u.offsetLeft - 60 }); };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }

  /* ---------- 動き ---------- */
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  $$("[data-sea-go]").forEach(function (b) { b.addEventListener("click", function () { K.view = b.dataset.seaGo; render(); }); });
  /* 店名の字は、押すと1回転する。スクロールすると右へ転がっていく */
  var hero = $("[data-hero]"), ks = hero ? $$(".hero__k span", hero) : [];
  if (!still) ks.forEach(function (k) {
    k.addEventListener("animationend", function (e) { if (e.animationName === "korori" || e.animationName === "one") { k.style.animation = "none"; k.classList.remove("is-roll"); } });
    k.addEventListener("pointerdown", function () { if (scrollY < 40) { k.style.animation = ""; k.classList.add("is-roll"); } });
  });
  function letters() { if (!ks.length || still || scrollY > hero.offsetHeight) return; var y = scrollY, r = ks[0].offsetHeight / 2; ks.forEach(function (k, i) { var d = y * (.25 + i * .22); if (y > 2) k.style.animation = "none"; k.style.transform = y > 2 ? "translateX(" + d + "px) rotate(" + d / r + "rad)" : ""; }); }
  /* ホールケーキ：進んだ距離 ÷ 半径 だけ回す */
  var R = $("[data-roll]"), wide = matchMedia("(min-width:900px) and (min-height:600px)"), li = R ? $$(".roll__l>li", R) : [], im = li.map(function (l) { return $(".roll__c", l); }), tb2 = R ? $$("[data-roll-tabs] button", R) : [], list = R && $("[data-roll-list]"), st = R && $(".roll__s", R), at = -1;
  function now(n) { if (n === at) return; at = n; li.forEach(function (l, i) { l.classList.toggle("is-now", i === n); }); tb2.forEach(function (b, i) { if (i === n) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); st.style.setProperty("--bg", li[n].style.getPropertyValue("--bg")); st.style.setProperty("--fg", li[n].style.getPropertyValue("--fg")); }
  function pinned() { return R.classList.contains("is-pin"); }
  function setup() { var p = wide.matches && !still; R.classList.toggle("is-pin", p); R.style.height = p ? 100 + (li.length - 1) * 75 + "vh" : ""; im.forEach(function (m) { m.style.transform = ""; }); at = -1; roll(); }
  function roll() {
    if (!R) return; var n = li.length;
    if (pinned()) {
      var b = R.getBoundingClientRect(); if (b.bottom < -200 || b.top > innerHeight + 200) { if (at < 0) now(0); return; }
      var p = Math.min(1, Math.max(0, -b.top / (R.offsetHeight - innerHeight))) * (n - 1), f = Math.floor(p), e = Math.min(1, Math.max(0, (p - f - .22) / .56)); p = f + e * e * (3 - 2 * e);
      var w = st.clientWidth, r = im[0].offsetWidth / 2, gap = w * .5 + r * 2.4;
      im.forEach(function (m, i) { var x = (i - p) * gap; m.style.visibility = Math.abs(x) > w ? "hidden" : ""; m.style.transform = "translateX(" + x + "px) rotate(" + x / r + "rad)"; }); now(Math.round(p));
    } else {
      var sl = list.scrollLeft, cw = list.clientWidth; if (!still) im.forEach(function (m, i) { m.style.transform = "rotate(" + (i * cw - sl) / (m.offsetWidth / 2 || 1) + "rad)"; }); now(Math.min(n - 1, Math.round(sl / cw)));
    }
  }
  if (R) {
    setup(); wide.addEventListener("change", setup); addEventListener("resize", roll); list.addEventListener("scroll", roll, { passive: true });
    tb2.forEach(function (b, i) { b.addEventListener("click", function () { if (pinned()) scrollTo({ top: R.getBoundingClientRect().top + scrollY + (R.offsetHeight - innerHeight) * i / (li.length - 1) }); else list.scrollTo({ left: i * list.clientWidth, behavior: still ? "auto" : "smooth" }); }); });
  }
  var t2 = false; addEventListener("scroll", function () { if (!t2) { t2 = true; requestAnimationFrame(function () { t2 = false; letters(); if (R && pinned()) roll(); }); } }, { passive: true });
  /* 何人で食べますか */
  var M = $("[data-many]");
  if (M) {
    var mi = $("[data-m-in]", M), many = function () { var v = +mi.value, z = D.sizes.filter(function (x) { return v <= +x.p.match(/(\d+)人/)[1]; })[0], c = item("fraise");
      $("[data-m-n]", M).textContent = v; $("[data-m-go]", M).textContent = z.go + "号・" + z.cm + "cm"; $("[data-m-yen]", M).textContent = yen(c.prices[z.go]); $("[data-m-cm]", M).textContent = z.cm + "cm"; $("[data-m-v]", M).style.setProperty("--cm", z.cm); mi.setAttribute("aria-valuetext", v + "人、" + z.go + "号、" + yen(c.prices[z.go]));
      $$("[data-m-s]", M).forEach(function (l) { l.classList.toggle("is-now", l.dataset.mS === String(z.go)); }); };
    mi.addEventListener("input", many); many(); document.addEventListener("k:update", many);
  }
  /* 目次の写真は、少し遅れてカーソルについてくる */
  var X = $("[data-idx]");
  if (X && !still && matchMedia("(hover:hover)").matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false, step = function () { cx += (tx - cx) * .12; cy += (ty - cy) * .12; X.style.setProperty("--x", cx.toFixed(1) + "px"); X.style.setProperty("--y", cy.toFixed(1) + "px"); if (Math.abs(tx - cx) + Math.abs(ty - cy) > .5) requestAnimationFrame(step); else run = false; };
    X.addEventListener("pointermove", function (e) { var b = X.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - .5) * 48; ty = ((e.clientY - b.top) / b.height - .5) * 48; if (!run) { run = true; requestAnimationFrame(step); } });
  }
  /* 大きな写真は、画面に入ったときに一度だけ開く */
  if (!still && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { $$(".rv", e.target).forEach(function (x) { x.classList.add("is-in"); }); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -12% 0px" });
    $$(".cafe__p,.case__p,.order__p,.gtb thead img,.spec__p,.card__ph:not(.is-cut),.it__ph").forEach(function (e) { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add("rv"); io.observe(e.parentElement); } });
  }
  /* 1分ごとに、営業とカフェの表示を今の時刻に合わせる */
  setInterval(function () { clock(); render(); }, 60000);
})();
