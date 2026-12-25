/* お店の管理画面。変更は localStorage に保存し、サイト側（site.js）が読み込んで反映する */
(function () {
  "use strict";
  var M = window.MH, $ = function (s) { return document.querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var TABS = ["today", "list", "items", "days", "look"], cur = "today", filter = "next";
  var ALL = function () { return [].concat(M.D.cakes, M.D.cuts, M.D.baked); };
  function item(id) { return ALL().filter(function (c) { return c.id === id; })[0]; }
  function base(id) { return [].concat(MH_DATA.cakes, MH_DATA.cuts, MH_DATA.baked).filter(function (c) { return c.id === id; })[0]; }
  var timer;
  function saved(t) { $("[data-saved]").textContent = t; clearTimeout(timer); timer = setTimeout(function () { $("[data-saved]").textContent = ""; }, 3500); }
  function put(fn, msg) { var a = M.load(M.KEY, {}); fn(a); var ok = M.save(M.KEY, a); M.apply(); saved(ok ? msg : "保存できませんでした。ブラウザの設定を確かめてください。"); }
  function list() { return M.reservations().sort(function (a, b) { return (a.date + a.time.padStart(5, "0")).localeCompare(b.date + b.time.padStart(5, "0")); }); }

  function row(r) {
    var c = item(r.id);
    return '<li class="r' + (r.status === "取消" ? " is-off" : "") + '"><img src="../assets/img/w-' + r.id + '-420.webp" alt="" width="56" height="56"><div><p><b>' + r.time + "　" + M.esc(r.name) + "さん</b>" + (r.sample ? "<i>見本</i>" : "") + "</p><p>" + M.esc(c.name) + "　" + r.go + "号　" + M.yen(r.total) + "</p>" +
      (r.msg ? "<p>プレート「" + M.esc(r.msg) + "」</p>" : "") + (r.candle > 0 ? "<p>ろうそく " + r.candle + "本</p>" : "") + (r.note ? "<p>伝言：" + M.esc(r.note) + "</p>" : "") + "<p><small>" + M.esc(r.tel) + "　番号 " + r.no + '</small></p></div><label>状態<select data-st="' + r.no + '">' + ["受付", "準備ずみ", "お渡しずみ", "取消"].map(function (s) { return "<option" + (s === r.status ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></label></li>";
  }
  function byDay(rs) {
    var out = "", d = "";
    rs.forEach(function (r) { if (r.date !== d) { out += (d ? "</ul>" : "") + "<h2>" + M.day(r.date, true) + "<small>" + M.bookedOn(r.date) + " / " + M.D.shop.dailyLimit + "台</small></h2><ul>"; d = r.date; } out += row(r); });
    return out ? out + "</ul>" : "";
  }
  var EMPTY = '<p class="empty">予約はまだありません。サイトの予約ページで試すと、ここに届きます。</p><p><a class="b" href="../reserve.html">予約ページを試す</a><button type="button" class="b b--line" data-sample>見本の予約を入れる</button></p>';

  var draw = {
    today: function () {
      var rs = list().filter(function (r) { return r.status !== "取消"; }), n = M.TODAY; do { n = M.add(n, 1); } while (M.dayInfo(n).closed);
      var t = rs.filter(function (r) { return r.date === M.TODAY; }), nx = rs.filter(function (r) { return r.date === n; }), i = M.dayInfo(M.TODAY), make = {};
      nx.forEach(function (r) { var k = item(r.id).name + "　" + r.go + "号"; make[k] = (make[k] || 0) + 1; });
      return "<h1>" + M.day(M.TODAY, true) + "</h1><p>" + (i.closed ? "お休みです（" + i.why + "）。" : "営業日です。") + "</p>" +
        "<h2>今日のお渡し<small>" + t.length + "台</small></h2>" + (t.length ? "<ul>" + t.map(row).join("") + "</ul>" : "<p>今日お渡しするケーキはありません。</p>") +
        "<h2>次の営業日 " + M.day(n, true) + " に作るケーキ<small>" + nx.length + "台</small></h2>" + (nx.length ? '<ul class="make">' + Object.keys(make).map(function (k) { return "<li>" + M.esc(k) + "<b>" + make[k] + "台</b></li>"; }).join("") + "</ul>" : "<p>まだ予約はありません。</p>") + (rs.length ? "" : EMPTY);
    },
    list: function () {
      var rs = list(), f = rs.filter(function (r) { return filter === "all" || (filter === "next" ? r.date >= M.TODAY && r.status !== "取消" : r.status === filter); });
      return "<h1>予約一覧</h1>" + (rs.length ? '<div class="seg" role="group" aria-label="絞り込み">' + [["next", "これから"], ["準備ずみ", "準備ずみ"], ["取消", "取消"], ["all", "すべて"]].map(function (x) { return '<button type="button" data-f="' + x[0] + '" aria-pressed="' + (filter === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>" + (byDay(f) || "<p>あてはまる予約はありません。</p>") + (rs.some(function (r) { return r.sample; }) ? '<p><button type="button" class="b b--line" data-unsample>見本の予約を消す</button></p>' : "") : EMPTY);
    },
    items: function () {
      return "<h1>商品</h1><p>売り切れにすると、サイトの表示が変わり、予約も止まります。</p>" + [["オーダーケーキ", M.D.cakes], ["季節のケーキ", M.D.cuts], ["焼き菓子", M.D.baked]].map(function (g) {
        return "<h2>" + g[0] + '</h2><ul class="items">' + g[1].map(function (c) {
          var src = c.prices ? "w-" + c.id + "-420" : c.img, ps = c.prices ? Object.keys(c.prices).map(function (k) { return [k, k + "号", c.prices[k]]; }) : [["", "価格", c.price]];
          return '<li><img src="../assets/img/' + src + '.webp" alt="" width="56" height="56"><div><b>' + M.esc(c.name) + '</b><div class="ps">' + ps.map(function (p) { return "<label>" + p[1] + '<input type="number" inputmode="numeric" min="1" step="10" value="' + p[2] + '" data-pr="' + c.id + '" data-g="' + p[0] + '">円</label>'; }).join("") + '</div></div><label class="sw"><input type="checkbox" role="switch" data-so="' + c.id + '"' + (c.soldout ? "" : " checked") + "><span>" + (c.soldout ? (c.prices ? "受付休止" : "売り切れ") : "販売中") + "</span></label></li>";
        }).join("") + "</ul>";
      }).join("");
    },
    days: function () {
      var b = M.parse(M.TODAY), out = "";
      for (var i = 0; i < 3; i++) { var f = new Date(b.getFullYear(), b.getMonth() + i, 1);
        out += M.calendar(f.getFullYear(), f.getMonth(), function (k, d) { var x = M.dayInfo(k), n = M.bookedOn(k), ny = x.why === "年末年始のお休み"; return '<button type="button" data-day="' + k + '"' + (k < M.TODAY || ny ? " disabled" : "") + ' class="' + (x.closed ? "is-closed" : "") + '" aria-label="' + M.day(k, true) + "、" + (x.closed ? x.why : "営業") + (n ? "、予約" + n + "台" : "") + '">' + d + (x.closed ? "<small>" + (x.why === "臨時休業" ? "臨時" : "休") + "</small>" : n ? "<small>" + n + "台</small>" : "") + "</button>"; }); }
      return "<h1>営業日</h1><p>日を押すと、お休みと営業が切り替わります。お休みにした日は、予約のカレンダーでも選べなくなります。</p><div class=\"cals\">" + out + "</div>";
    },
    look: function () {
      var n = M.A.notice || { on: false, text: "" }, s = M.A.season || "";
      return '<h1>お知らせと季節</h1><h2>いちばん上のお知らせ</h2><p><label for="nt">文（40文字まで）</label><input id="nt" maxlength="40" value="' + M.esc(n.text) + '" placeholder="例）明日は、生地がなくなりしだい閉めます。"></p><p><button type="button" class="b" data-non>この文を出す</button>' + (n.on ? '<button type="button" class="b b--line" data-noff>お知らせを消す</button>' : "") + "</p><p><small>何も出していないとき、12月10日から1月4日は、年末年始のお休みが自動で出ます。</small></p>" +
        '<h2>季節</h2><p>トップページで紹介する、季節のケーキが変わります。</p><div class="seg" role="group" aria-label="季節">' + [["", "日付で自動"]].concat(M.D.seasons.map(function (x) { return [x.id, x.name]; })).map(function (x) { return '<button type="button" data-se="' + x[0] + '" aria-pressed="' + (s === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>" +
        '<h2>最初の状態に戻す</h2><p>価格・売り切れ・営業日・お知らせ・季節の変更を取り消します。予約は残ります。</p><p><button type="button" class="b b--line" data-reset>変更をすべて取り消す</button></p>';
    }
  };
  function show(t, focus) {
    cur = TABS.indexOf(t) >= 0 ? t : "today";
    TABS.forEach(function (x) { var on = x === cur, b = $("#t-" + x), p = $("#p-" + x); b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; p.hidden = !on; if (on) p.innerHTML = draw[x](); });
    if (focus) $("#t-" + cur).focus();
  }
  /* 書き直しても、操作していた場所にフォーカスを戻す */
  function redraw(sel) { show(cur); var e = sel && $(sel); if (e) e.focus(); }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
    if (b.getAttribute("role") === "tab") { show(b.id.slice(2)); history.replaceState(null, "", "#" + cur); }
    else if (d.f) { filter = d.f; redraw('[data-f="' + d.f + '"]'); }
    else if (d.day) {
      var x = M.dayInfo(d.day), wd = M.D.shop.closedWeekdays.indexOf(M.parse(d.day).getDay()) >= 0, n = M.bookedOn(d.day);
      put(function (a) { a.days = a.days || {}; if (x.closed) { if (wd) a.days[d.day] = "open"; else delete a.days[d.day]; } else if (wd) delete a.days[d.day]; else a.days[d.day] = "closed"; }, M.day(d.day, true) + "を" + (x.closed ? "営業" : "お休み") + "にしました。" + (!x.closed && n ? "この日には予約が" + n + "台あります。お客さまへ連絡してください。" : ""));
      redraw('[data-day="' + d.day + '"]');
    }
    else if ("non" in d) { var t = $("#nt").value.trim(); if (!t) { saved("お知らせの文を入力してください。"); $("#nt").focus(); return; } put(function (a) { a.notice = { on: true, text: t }; }, "お知らせを出しました。"); redraw("[data-non]"); }
    else if ("noff" in d) { put(function (a) { a.notice = { on: false, text: a.notice.text }; }, "お知らせを消しました。"); redraw("[data-non]"); }
    else if ("se" in d) { put(function (a) { if (d.se) a.season = d.se; else delete a.season; }, "季節を変えました。"); redraw('[data-se="' + d.se + '"]'); }
    else if ("reset" in d) { localStorage.removeItem(M.KEY); M.apply(); saved("最初の状態に戻しました。"); redraw("[data-reset]"); }
    else if ("sample" in d) { sample(); saved("見本の予約を入れました。"); redraw("#t-" + cur); }
    else if ("unsample" in d) { M.save(M.RKEY, M.reservations().filter(function (r) { return !r.sample; })); saved("見本の予約を消しました。"); redraw("#t-" + cur); }
    preview(d);
  });
  document.addEventListener("change", function (e) {
    var t = e.target, d = t.dataset;
    if (d.st) { var l = M.reservations(); l.forEach(function (r) { if (r.no === d.st) r.status = t.value; }); M.save(M.RKEY, l); saved("状態を「" + t.value + "」にしました。"); redraw('[data-st="' + d.st + '"]'); }
    if (d.so) { put(function (a) { a.items = a.items || {}; var o = a.items[d.so] = a.items[d.so] || {}; o.soldout = !t.checked; }, item(d.so).name + "を" + (t.checked ? "販売中" : "売り切れ") + "にしました。"); redraw('[data-so="' + d.so + '"]'); }
    if (d.pr) { var v = Math.round(+t.value); if (!(v > 0 && v < 100000)) { t.value = d.g ? item(d.pr).prices[d.g] : item(d.pr).price; saved("価格は1円から99,999円までで入力してください。"); return; }
      put(function (a) { a.items = a.items || {}; var o = a.items[d.pr] = a.items[d.pr] || {}; if (d.g) { o.prices = o.prices || {}; o.prices[d.g] = v; } else o.price = v; }, item(d.pr).name + "の価格を" + M.yen(v) + "にしました。"); }
    if (t.id === "pre-page") $(".pre iframe").src = "../" + t.value;
    preview(d);
  });
  $("nav").addEventListener("keydown", function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); show(TABS[(TABS.indexOf(cur) + k + 5) % 5], true); });
  addEventListener("storage", function () { M.apply(); if (cur === "today" || cur === "list") show(cur); });
  addEventListener("hashchange", function () { show(location.hash.slice(1)); });

  /* 同じ画面の中のプレビューには storage イベントが届くが、file:// で届かない場合に備えて読み直す */
  function preview(d) { if (location.protocol === "file:" && Object.keys(d).length) { var f = $(".pre iframe"); f.src = f.src; } }

  function sample() {
    var names = ["見本 はな", "見本 そうた", "見本 みどり", "見本 けい", "見本 ゆき"], msgs = ["はなちゃん 5さいおめでとう", "", "お父さん ありがとう", "", "20周年"], l = M.reservations(), k = M.TODAY, i = 0;
    while (i < 5) { k = M.add(k, 1); if (M.dayInfo(k).closed) continue;
      for (var j = 0; j < (i === 0 ? 2 : 1) && i < 5; j++) { var c = MH_DATA.cakes[i % 6], g = Object.keys(c.prices)[1] || Object.keys(c.prices)[0]; l.push({ no: k.slice(5).replace("-", "") + "-9" + pad2(i), id: c.id, go: g, qty: 1, date: k, time: ["11:30", "15:00", "13:00", "16:30", "12:00"][i], msg: msgs[i], candle: i === 0 ? "5" : "0", name: names[i], tel: "000-0000-0000", note: "", total: c.prices[g], status: "受付", sample: true }); i++; } }
    M.save(M.RKEY, l);
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  show(location.hash.slice(1) || "today");
})();
