/* まるとひときれ：全ページ共通
   ・データは data.js（data/shop.json から作成）。管理画面での変更は、このブラウザの中だけに保存して上書きする
   ・営業日の計算、季節のケーキ、営業カレンダー、横に動く一覧、現れる動き */
(function () {
  "use strict";
  var KEY = "marutohitokire2-admin", RKEY = "marutohitokire2-reservations";
  var D = JSON.parse(JSON.stringify(window.MH_DATA));
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WD = ["日", "月", "火", "水", "木", "金", "土"];
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(k) { var a = k.split("-"); return new Date(+a[0], a[1] - 1, +a[2]); }
  function add(k, n) { var d = parse(k); d.setDate(d.getDate() + n); return iso(d); }
  function yen(n) { return Number(n).toLocaleString("ja-JP") + "円"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function day(k, long) { var d = parse(k); return (d.getMonth() + 1) + (long ? "月" : "/") + d.getDate() + (long ? "日" : "") + "（" + WD[d.getDay()] + "）"; }

  /* ---------- 管理画面の変更を重ねる ---------- */
  var A = load(KEY, {});
  function apply() {
    A = load(KEY, {});
    D = JSON.parse(JSON.stringify(window.MH_DATA));
    ["cakes", "cuts", "baked"].forEach(function (g) {
      D[g].forEach(function (c) {
        var o = (A.items || {})[c.id];
        if (!o) return;
        if (o.soldout) c.soldout = true;
        if (o.price) c.price = o.price;
        if (o.prices) Object.keys(o.prices).forEach(function (s) { c.prices[s] = o.prices[s]; });
      });
    });
    MH.D = D; MH.A = A;
  }

  var NOW = new Date(), TODAY = iso(NOW);
  /* 1日の営業。臨時の休み・臨時の営業は管理画面で登録したもの */
  function dayInfo(k) {
    var s = D.shop, md = k.slice(5), wd = parse(k).getDay(), o = (A.days || {})[k];
    if (o === "closed") return { closed: true, why: "臨時休業" };
    if (md >= s.newYear[0] || md <= s.newYear[1]) return { closed: true, why: "年末年始のお休み" };
    if (s.closedWeekdays.indexOf(wd) >= 0 && o !== "open") return { closed: true, why: "定休日" };
    return { closed: false };
  }
  function reservations() { return load(RKEY, []); }
  function bookedOn(k) {
    return reservations().filter(function (r) { return r.date === k && r.status !== "取消"; }).reduce(function (n, r) { return n + r.qty; }, 0);
  }
  /* そのケーキを、その日に受け取れるか。受け取れないときは理由を返す */
  function pickup(cake, k, qty) {
    var i = dayInfo(k);
    if (k <= TODAY) return "受付期間外";
    if (i.closed) return i.why;
    if (cake.soldout) return "受付休止中";
    if (cake.months && cake.months.indexOf(+k.slice(5, 7)) < 0) return "販売期間外";
    if (k < add(TODAY, cake.lead)) return "準備が間に合いません";
    if (bookedOn(k) + (qty || 1) > D.shop.dailyLimit) return "予約がいっぱいです";
    return "";
  }
  function firstPickup(cake) {
    for (var i = 1, k = TODAY; i < 200; i++) { k = add(TODAY, i); if (!pickup(cake, k)) return k; }
    return null;
  }
  function onSale(c) { return !c.months || c.months.indexOf(NOW.getMonth() + 1) >= 0; }
  function monthsText(m) { return m[0] + "月〜" + m[m.length - 1] + "月"; }
  function sizeFor(n) { return D.sizes.filter(function (s) { return n >= s.min && n <= s.max; })[0]; }

  /* ---------- 季節 ---------- */
  function season() {
    if (A.season) return D.seasons.filter(function (s) { return s.id === A.season; })[0];
    var md = TODAY.slice(5);
    return D.seasons.filter(function (s) { return s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to; })[0];
  }

  var MH = window.MH = { D: D, A: A, KEY: KEY, RKEY: RKEY, load: load, save: save, apply: apply, iso: iso, parse: parse, add: add, yen: yen, esc: esc, day: day, WD: WD,
    TODAY: TODAY, dayInfo: dayInfo, pickup: pickup, firstPickup: firstPickup, bookedOn: bookedOn, reservations: reservations, onSale: onSale, sizeFor: sizeFor, season: season, pad: pad };

  /* ---------- 営業カレンダー ---------- */
  MH.calendar = function (y, m, cell) {
    var first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), h = "<tr>" + new Array(first.getDay() + 1).join("<td></td>");
    for (var d = 1; d <= days; d++) {
      var k = y + "-" + pad(m + 1) + "-" + pad(d);
      h += "<td>" + cell(k, d) + "</td>";
      if (parse(k).getDay() === 6 && d < days) h += "</tr><tr>";
    }
    return '<table class="cal"><caption>' + y + "年" + (m + 1) + "月</caption><thead><tr>" + WD.map(function (w) { return '<th scope="col">' + w + "</th>"; }).join("") + "</tr></thead><tbody>" + h + "</tr></tbody></table>";
  };

  function render() {
    apply();
    var s = D.shop, info = dayInfo(TODAY), hm = pad(NOW.getHours()) + ":" + pad(NOW.getMinutes()), se = season();
    /* 今日の営業 */
    var next = TODAY, t; do { next = add(next, 1); } while (dayInfo(next).closed);
    if (info.closed) t = "今日はお休みです。次は" + day(next, true) + "に開きます。";
    else if (hm < s.open) t = "今日は" + s.open + "に開きます。";
    else if (hm < s.close) t = "今日は" + s.close + "まで開いています。";
    else t = "今日の営業は終わりました。次は" + day(next, true) + "です。";
    $$("[data-today]").forEach(function (e) { e.textContent = t; });
    /* お知らせ：管理画面の文、なければ年末年始の前後に自動で出す */
    var n = $("[data-notice]"), md = TODAY.slice(5), txt = A.notice && A.notice.on ? A.notice.text : (md >= "12-10" || md <= s.newYear[1]) ? "12月31日から1月4日まで、お休みします。" : "";
    if (n) { n.hidden = !txt; n.textContent = txt; }
    /* 商品の状態と価格 */
    $$("[data-item]").forEach(function (e) {
      var c = [].concat(D.cakes, D.cuts, D.baked).filter(function (x) { return x.id === e.dataset.item; })[0];
      if (!c) return;
      $$("[data-price]", e).forEach(function (p) { p.textContent = yen(c.prices ? c.prices[p.dataset.price] || Math.min.apply(null, Object.keys(c.prices).map(function (k) { return c.prices[k]; })) : c.price); });
      var st = $("[data-state]", e), off = c.soldout ? (c.prices ? "受付をお休みしています" : "売り切れました") : !onSale(c) ? c.months[0] + "月から販売します" : "";
      e.classList.toggle("is-off", !!off);
      if (st) { if (off) st.textContent = off; else if (c.prices) { var f = firstPickup(c); st.textContent = f ? "いちばん早い受け取りは " + day(f, true) : ""; } else st.textContent = ""; }
      $$("[data-go]", e).forEach(function (a) { a.hidden = !!c.soldout; });
    });
    /* いま買えるケーキを先に並べる */
    $$("[data-rail-list], [data-sort]").forEach(function (ul) {
      var li = $$("li", ul), sale = li.filter(function (e) { return !e.classList.contains("is-off"); });
      sale.concat(li.filter(function (e) { return e.classList.contains("is-off"); })).forEach(function (e) { ul.appendChild(e); });
    });
    /* 季節のケーキ */
    var sb = $("[data-season-block]");
    if (sb) {
      var c = D.cakes.filter(function (x) { return x.id === se.cake; })[0];
      $("[data-s-title]", sb).textContent = se.title; $("[data-s-text]", sb).textContent = se.text;
      $("[data-s-name]", sb).textContent = c.name; $("[data-s-price]", sb).textContent = Object.keys(c.prices)[0] + "号 " + yen(c.prices[Object.keys(c.prices)[0]]) + "から";
      $("[data-s-link]", sb).href = "reserve.html?cake=" + c.id;
      var im = $("[data-s-ph] img", sb), src = "assets/img/w-" + c.id + ".webp";
      if (im.getAttribute("src").split("?")[0] !== src) { im.src = src; im.alt = c.name; }
    }
    /* 営業カレンダー */
    var cal = $("[data-cal]");
    if (cal) {
      var b = parse(TODAY), out = "";
      for (var i = 0; i < 2; i++) {
        var f1 = new Date(b.getFullYear(), b.getMonth() + i, 1);
        out += MH.calendar(f1.getFullYear(), f1.getMonth(), function (k, d) { var x = dayInfo(k); return '<span class="' + (x.closed ? "is-closed" : "") + (k === TODAY ? " is-today" : "") + '">' + d + (x.closed ? '<i class="sr">（' + x.why + "）</i>" : "") + (k === TODAY ? '<i class="sr">（今日）</i>' : "") + "</span>"; });
      }
      cal.innerHTML = out;
    }
  }
  MH.render = render;
  render();
  /* 管理画面で変更したら、開いているページにもすぐ反映する */
  addEventListener("storage", function (e) { if (e.key === KEY || e.key === RKEY) { render(); document.dispatchEvent(new Event("mh:update")); } });

  /* ---------- メニュー（スマートフォン） ---------- */
  var menu = $("[data-menu]"), head = $("[data-head]");
  if (menu) {
    var toggle = function (on) { menu.setAttribute("aria-expanded", on); menu.textContent = on ? "閉じる" : "メニュー"; head.classList.toggle("is-open", on); };
    menu.addEventListener("click", function () { toggle(menu.getAttribute("aria-expanded") !== "true"); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && head.classList.contains("is-open")) { toggle(false); menu.focus(); } });
    head.addEventListener("focusout", function (e) { if (e.relatedTarget && !head.contains(e.relatedTarget)) toggle(false); });
  }

  /* ---------- 横に動く一覧：マウスではつかんで動かせる。指とキーボードは標準のスクロール ---------- */
  $$("[data-rail]").forEach(function (v) {
    var x0 = null, l0 = 0;
    v.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button || e.offsetY > v.clientHeight) return; x0 = e.clientX; l0 = v.scrollLeft; });
    addEventListener("pointermove", function (e) { if (x0 === null) return; if (Math.abs(e.clientX - x0) > 4) v.classList.add("is-drag"); v.scrollLeft = l0 - (e.clientX - x0); });
    ["pointerup", "pointercancel", "blur"].forEach(function (t) { addEventListener(t, function () { x0 = null; v.classList.remove("is-drag"); }); });
    v.addEventListener("dragstart", function (e) { e.preventDefault(); });
  });

  /* ---------- スクロールに合わせて、写真と文章が現れる ---------- */
  var rv = $$(".rv");
  if (reduce || !("IntersectionObserver" in window)) rv.forEach(function (e) { e.classList.add("is-in"); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -12% 0px" });
    rv.forEach(function (e) { io.observe(e); });
  }
})();
