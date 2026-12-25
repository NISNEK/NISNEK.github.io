/* まるとひときれ：全ページ共通
   ・データは data.js（data/shop.json から作成）。管理画面での変更は、このブラウザの中だけに保存して上書きする
   ・営業日の計算、季節の切り替え、切り分かれるケーキ、営業カレンダー */
(function () {
  "use strict";
  var KEY = "marutohitokire-admin", RKEY = "marutohitokire-reservations";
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

  /* ---------- 切り分かれるケーキ ----------
     同じ写真を人数ぶん重ね、扇形に切り抜いて外へ少しずらす。pull を指定した1切れだけ大きく引き出せる */
  function wedge(a0, a1) {
    var p = ["50% 50%"], steps = Math.max(1, Math.ceil((a1 - a0) / 12));
    for (var i = 0; i <= steps; i++) { var a = (a0 + (a1 - a0) * i / steps) * Math.PI / 180; p.push((50 + 72 * Math.cos(a)).toFixed(2) + "% " + (50 + 72 * Math.sin(a)).toFixed(2) + "%"); }
    return "polygon(" + p.join(",") + ")";
  }
  function cut(el, src, n, opt) {
    opt = opt || {};
    var gap = opt.gap == null ? 2.2 : opt.gap, from = opt.from == null ? -90 : opt.from, html = "";
    /* 1切れだけ引き出すときは「1切れ」と「残り」の2枚で作る（細かく分けると継ぎ目が見える） */
    var ang = opt.pull == null ? null : [[from, from + 360 / n], [from + 360 / n, from + 360]];
    for (var i = 0; i < (ang ? 2 : n); i++) {
      var a0 = ang ? ang[i][0] : from + 360 / n * i, a1 = ang ? ang[i][1] : a0 + 360 / n, m = (a0 + a1) / 2 * Math.PI / 180, g = ang && !i ? gap + (opt.far || 9) : gap;
      html += '<img alt="" src="' + src + '" style="clip-path:' + wedge(a0, a1) + ";--x:" + (g * Math.cos(m)).toFixed(2) + "%;--y:" + (g * Math.sin(m)).toFixed(2) + '%"' + (ang && !i ? ' class="is-pull"' : "") + ">";
    }
    el.innerHTML = html;
    if (reduce) el.classList.add("is-cut");
    else { el.classList.remove("is-cut"); el.getBoundingClientRect(); requestAnimationFrame(function () { el.classList.add("is-cut"); }); setTimeout(function () { el.classList.add("is-cut"); }, 80); }
  }

  var MH = window.MH = { D: D, A: A, KEY: KEY, RKEY: RKEY, load: load, save: save, apply: apply, iso: iso, parse: parse, add: add, yen: yen, esc: esc, day: day, WD: WD,
    TODAY: TODAY, dayInfo: dayInfo, pickup: pickup, firstPickup: firstPickup, bookedOn: bookedOn, reservations: reservations, onSale: onSale, sizeFor: sizeFor, season: season, cut: cut, pad: pad };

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
    document.documentElement.dataset.season = se.id;
    /* 今日の営業 */
    var next = TODAY, t; do { next = add(next, 1); } while (dayInfo(next).closed);
    if (info.closed) t = "今日はお休みです。次は" + day(next, true) + "に開きます。";
    else if (hm < s.open) t = "今日は" + s.open + "に開きます。";
    else if (hm < s.close) t = "営業中です。" + s.close + "まで。" + (hm < s.cafe[1] ? "" : "カフェは終わりました。");
    else t = "今日の営業は終わりました。次は" + day(next, true) + "です。";
    $$("[data-today]").forEach(function (e) { e.textContent = t; });
    var firsts = D.cakes.map(function (c) { return firstPickup(c); }).filter(Boolean).sort();
    $$("[data-first]").forEach(function (e) { e.textContent = firsts[0] ? day(firsts[0], true) : "お電話で"; });
    /* お知らせ：管理画面の文、なければ年末年始の前後に自動で出す */
    var n = $("[data-notice]"), md = TODAY.slice(5), txt = A.notice && A.notice.on ? A.notice.text : (md >= "12-10" || md <= s.newYear[1]) ? "12月31日から1月4日まで、お休みします。" : "";
    if (n) { n.hidden = !txt; n.textContent = txt; }
    /* 商品の状態と価格 */
    $$("[data-item]").forEach(function (e) {
      var c = [].concat(D.cakes, D.cuts, D.baked).filter(function (x) { return x.id === e.dataset.item; })[0];
      if (!c) return;
      $$("[data-price]", e).forEach(function (p) { p.textContent = yen(c.prices ? c.prices[p.dataset.price] || Math.min.apply(null, Object.keys(c.prices).map(function (k) { return c.prices[k]; })) : c.price); });
      var st = $("[data-state]", e), off = c.soldout ? (c.prices ? "受付をお休みしています" : "売り切れました") : !onSale(c) ? monthsText(c.months) + "に販売します" : "";
      e.classList.toggle("is-off", !!off);
      if (st) { if (off) st.textContent = off; else if (c.prices) { var f = firstPickup(c); st.textContent = f ? "いちばん早い受け取りは " + day(f, true) : ""; } else st.textContent = ""; }
      $$("[data-go]", e).forEach(function (a) { a.hidden = !!c.soldout; });
    });
    /* 季節のケーキ */
    var sb = $("[data-season-block]");
    if (sb) {
      var c = D.cakes.filter(function (x) { return x.id === se.cake; })[0];
      $("[data-s-title]", sb).textContent = se.title; $("[data-s-text]", sb).textContent = se.text;
      $("[data-s-name]", sb).textContent = c.name; $("[data-s-price]", sb).textContent = Object.keys(c.prices)[0] + "号 " + yen(c.prices[Object.keys(c.prices)[0]]) + "から";
      $("[data-s-link]", sb).href = "reserve.html?cake=" + c.id;
      sb.style.setProperty("--tint", c.tint);
      cut($("[data-s-cake]", sb), "assets/img/w-" + c.id + ".webp", 8, { gap: 0, pull: true, far: 13, from: -90 });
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

  /* 一覧のケーキ：乗せる・選ぶと1切れ引き出される */
  $$("[data-pull]").forEach(function (el) {
    var im = $("img", el); cut(el, im.getAttribute("src"), 8, { gap: 0, pull: true, far: 12, from: -80 });
  });

  /* ---------- トップ：人数でケーキを切る ---------- */
  var hero = $("[data-hero]");
  if (hero) {
    var st = { n: 6, id: "berry" }, stage = $("[data-stage]", hero), num = $("[data-n]", hero), last = "";
    var draw = function () {
      var c = MH.D.cakes.filter(function (x) { return x.id === st.id; })[0], want = sizeFor(st.n), size = want, note = "";
      if (!c.prices[want.go]) {
        /* その大きさがないケーキは、作っている中でいちばん近い大きさを案内する */
        var gos = Object.keys(c.prices).map(Number).sort(function (a, b) { return Math.abs(a - want.go) - Math.abs(b - want.go); });
        size = D.sizes.filter(function (s) { return s.go === gos[0]; })[0];
        note = size.go > want.go ? "このケーキは" + size.go + "号からです。" : "このケーキは" + size.go + "号までです。人数より小さめになります。";
      }
      num.textContent = st.n;
      $("[data-minus]", hero).disabled = st.n <= 2; $("[data-plus]", hero).disabled = st.n >= 12;
      $("[data-r-size]", hero).textContent = size.go + "号"; $("[data-r-cm]", hero).textContent = "直径" + size.cm + "cm";
      $("[data-r-price]", hero).textContent = yen(c.prices[size.go]);
      $("[data-r-name]", hero).textContent = c.name;
      var f = firstPickup(c);
      $("[data-r-note]", hero).textContent = c.soldout ? "いまは受付をお休みしています。" : note + (f ? (onSale(c) ? "いちばん早い受け取りは" : monthsText(c.months) + "の販売です。受け取りは") + day(f, true) + (onSale(c) ? "です。" : "から。") : "");
      var go = $("[data-r-go]", hero); go.href = "reserve.html?cake=" + c.id + "&size=" + size.go; go.hidden = !!c.soldout;
      stage.style.setProperty("--scale", size.cm / 21);
      $("[data-cm]", hero).textContent = size.cm + "cm";
      $$("[data-pick]", hero).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.pick === st.id); });
      var key = st.id + st.n; if (key !== last) cut($("[data-cake]", hero), "assets/img/w-" + st.id + ".webp", st.n, { gap: 2.2 }); last = key;
    };
    $("[data-minus]", hero).addEventListener("click", function () { st.n--; draw(); });
    $("[data-plus]", hero).addEventListener("click", function () { st.n++; draw(); });
    $$("[data-pick]", hero).forEach(function (b) { b.addEventListener("click", function () { st.id = b.dataset.pick; draw(); }); });
    document.addEventListener("mh:update", function () { draw(); });
    draw();
  }
})();
