/* お店の管理画面。変更は localStorage に保存し、サイト側（site.js）が読み込んで反映する */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var TABS = ["rsv", "item", "news", "day", "sea"], cur = "rsv", flt = {}, open = null, edit = null, sea = null, tm, esc = K.esc;
  var RST = ["受付", "準備中", "受け渡し済み", "キャンセル"], IST = ["販売中", "売り切れ", "販売休止"];
  function say(t) { $("[data-saved]").textContent = t; clearTimeout(tm); tm = setTimeout(function () { $("[data-saved]").textContent = ""; }, 7000); }
  function put(fn, t) { var a = K.load(K.KEY, {}); fn(a); say(K.save(K.KEY, a) ? t + "管理画面の変更内容はこのブラウザ内にのみ保存され、別の端末やブラウザには反映されません。" : "保存できませんでした。ブラウザの設定をご確認ください。"); K.apply(); }
  function opt(l, v) { return l.map(function (x) { var a = Array.isArray(x) ? x : [x, x]; return '<option value="' + a[0] + '"' + (a[0] === v ? " selected" : "") + ">" + a[1] + "</option>"; }).join(""); }
  function st(s) { return '<span class="st st--' + s + '">' + s + "</span>"; }
  function b(k, v, t, c) { return '<button type="button" class="b ' + (c || "") + '" data-' + k + '="' + v + '">' + t + "</button>"; }

  /* はじめて開いたときは、見本の予約を入れておく */
  if (localStorage.getItem(K.RKEY) === null) (function () {
    var k = K.TODAY, l = [], n = [["見本 花子", "ミホン ハナコ", "はなちゃん 5さい", "5本", "受付"], ["見本 太郎", "ミホン タロウ", "", "0本", "準備中"], ["見本 みどり", "ミホン ミドリ", "お父さん ありがとう", "0本", "受付"], ["見本 けい", "ミホン ケイ", "", "3本", "受付"], ["見本 ゆき", "ミホン ユキ", "20周年", "2本", "受付"]], c = KD.cakes.filter(function (x) { return !x.months || x.months.indexOf(+K.TODAY.slice(5, 7)) >= 0; });
    for (var i = 0; i < 5; i++) { if (i !== 1) do { k = K.add(k, 1); } while (K.dayInfo(k).closed); var x = c[i % c.length], g = ["5", "4", "6", "5", "4"][i]; l.push({ no: k.slice(5).replace("-", "") + "-" + (101 + i), id: x.id, go: g, date: k, time: ["11:30", "15:00", "13:00", "16:30", "12:00"][i], plate: n[i][2], candle: n[i][3], name: n[i][0], kana: n[i][1], tel: "000-0000-0000", mail: "sample@example.com", note: "", total: x.prices[g], status: n[i][4] }); }
    K.save(K.RKEY, l);
  })();
  function list() { return K.reservations().filter(function (r) { return (!flt.date || r.date === flt.date) && (!flt.id || r.id === flt.id) && (!flt.status || r.status === flt.status) && (!flt.name || r.name.indexOf(flt.name) >= 0); }).sort(function (a, c) { return (a.date + a.time).localeCompare(c.date + c.time); }); }
  function H(t, d) { return "<h1>" + t + "</h1><p>" + d + "</p>"; }

  var draw = {
    rsv: function () {
      var l = list(), o = open && l.filter(function (r) { return r.no === open; })[0];
      return H("予約一覧", "ホールケーキの予約情報を日付ごとに確認できます。受け取り日や商品名から絞り込み、予約内容を確認してください。") +
        '<form class="box flt" data-flt><label>受け取り日<input type="date" name="date" value="' + (flt.date || "") + '"></label><label>商品名<select name="id"><option value="">すべて</option>' + opt(K.D.cakes.map(function (c) { return [c.id, c.name]; }), flt.id) + '</select></label><label>予約状態<select name="status"><option value="">すべて</option>' + opt(RST, flt.status) + '</select></label><label>お名前<input name="name" value="' + esc(flt.name || "") + '"></label><button class="b">検索する</button>' + b("clr", 1, "条件をリセット", "b--l") + "</form>" +
        (o ? '<div class="box"><h2 style="margin-top:0" tabindex="-1" id="dt">予約詳細　' + o.no + '</h2><dl class="d">' + [["受け取り", K.day(o.date) + " " + o.time], ["商品名", K.item(o.id).name], ["サイズ", o.go + "号"], ["金額", K.yen(o.total)], ["プレート", o.plate || "付けない"], ["ろうそく", o.candle], ["お名前", o.name + "（" + o.kana + "）"], ["電話番号", o.tel], ["メールアドレス", o.mail], ["ご要望", o.note || "—"]].map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + '</dl><div class="bs"><label>状態<select data-st="' + o.no + '">' + opt(RST, o.status) + "</select></label></div><div class=\"bs\">" + b("done", o.no, "受け渡し済みにする") + b("can", o.no, "キャンセルにする", "b--r") + "</div></div>" : "") +
        (l.length ? '<table class="l"><thead><tr>' + ["予約番号", "受け取り日", "時間", "商品名", "サイズ", "お名前", "電話番号", "金額", "状態", ""].map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>" + l.map(function (r) { return "<tr>" + [["予約番号", r.no], ["受け取り日", K.day(r.date)], ["時間", r.time], ["商品名", K.item(r.id).name], ["サイズ", r.go + "号"], ["お名前", esc(r.name)], ["電話番号", esc(r.tel)], ["金額", K.yen(r.total)], ["状態", st(r.status)]].map(function (x) { return '<td data-l="' + x[0] + '"' + (x[0] === "商品名" ? "" : ' class="n"') + ">" + x[1] + "</td>"; }).join("") + "<td>" + b("dtl", r.no, "予約詳細を見る", "b--l") + "</td></tr>"; }).join("") + '</tbody></table><div class="bs">' + b("csv", 1, "一覧をCSV出力", "b--l") + "</div>" : '<p class="box">条件に合う予約はありません。</p>');
    },
    item: function () {
      return H("商品と売り切れ", "ホールケーキやカットケーキ、焼き菓子の商品情報を管理できます。販売状態や価格、予約の受付状況を商品ごとに変更できます。") + '<form data-items>' + [["ホールケーキ", K.D.cakes], ["カットケーキ・タルト", K.D.cuts], ["焼き菓子", K.D.baked]].map(function (g) {
        return "<h2>" + g[0] + "</h2>" + g[1].map(function (c) {
          var ps = c.prices ? Object.keys(c.prices).map(function (k) { return [k, k + "号", c.prices[k]]; }) : c.price.map(function (p, i) { return [i, p[0], p[1]]; });
          return '<div class="it" data-c="' + c.id + '"><img src="../assets/img/' + c.id + '-400.webp" alt="" width="64" height="64"><div><b>' + c.name + "</b><small>" + c.id + "</small> " + st(c.state) + '<div class="row"><label>販売状態<select name="state">' + opt(IST, c.state) + "</select></label>" + ps.map(function (p) { return "<label>" + p[1] + '（円）<input type="number" min="1" max="99999" required name="p' + p[0] + '" value="' + p[2] + '"></label>'; }).join("") + (c.prices ? '<label>WEB予約<select name="web">' + opt(["可", "不可"], c.web ? "可" : "不可") + '</select></label><label>予約締切<select name="lead">' + opt([[3, "3日前"], [4, "4日前"]], c.lead) + "</select></label>" : "") + "</div></div></div>"; }).join(""); }).join("") + '<div class="bs"><button class="b">変更を保存する</button></div></form>';
    },
    news: function () {
      var l = K.D.news.slice().sort(function (a, c) { return c.date.localeCompare(a.date); }), n = edit;
      return H("お知らせ管理", "トップページや新着情報ページに掲載するお知らせを作成できます。公開する日付や掲載状態を確認して管理してください。") + '<div class="bs">' + b("new", 1, "新しいお知らせを作成") + "</div>" +
        (n ? '<form class="box f" data-nf><label>タイトル<input name="title" required maxlength="40" style="width:100%" value="' + esc(n.title) + '"></label><label>カテゴリー<select name="cat">' + opt(["営業案内", "商品案内", "カフェ"], n.cat) + '</select></label><label>公開日<input type="date" required name="date" value="' + n.date + '"></label><label>本文<textarea name="body" rows="5" required>' + esc(n.body) + '</textarea></label><div class="bs"><button class="b" value="公開">公開する</button><button class="b b--l" value="下書き">下書き保存</button></div></form>' : "") +
        l.map(function (x) { return '<div class="box"><p>' + x.date.replace(/-/g, ".") + "　" + esc(x.cat) + "　" + st(x.state) + "</p><b>" + esc(x.title) + "</b><p>" + esc(x.body) + '</p><div class="bs">' + b("ne", x.id, "編集する", "b--l") + (x.state === "公開" ? b("ns", x.id, "公開を停止する", "b--l") : b("np", x.id, "公開する")) + b("nd", x.id, "削除する", "b--r") + "</div></div>"; }).join("");
    },
    day: function () {
      var s = K.D.shop;
      return H("営業日管理", "営業日と休業日をカレンダーで管理できます。定休日や年末年始、臨時休業などを設定してください。") + '<div class="cals">' + K.months(4, function (k, d) { var x = K.dayInfo(k), n = K.bookedOn(k); return '<button type="button" class="' + (x.c || "") + '" data-day="' + k + '"' + (k < K.TODAY || x.why === "休業" ? " disabled" : "") + ' aria-label="' + K.day(k) + "、" + (x.why || "営業") + (n ? "、予約" + n + "台" : "") + '">' + d + "<small>" + (x.why || (n ? n + "台" : "営業")) + "</small></button>"; }) + "</div><p>日付を押すと、臨時休業の登録と、通常営業への切り替えができます。</p>" +
        '<form class="box flt" data-sf><label>開店<input type="time" name="open" required value="' + s.open + '"></label><label>閉店<input type="time" name="close" required value="' + s.close + '"></label><label>1日のホールケーキ受付（台）<input type="number" name="dailyLimit" min="1" max="50" required value="' + s.dailyLimit + '"></label><button class="b">変更を保存する</button></form>';
    },
    sea: function () {
      var now = K.season(), m = K.A.season, all = [["ホールケーキ", K.D.cakes], ["カットケーキ・タルト", K.D.cuts], ["焼き菓子", K.D.baked]], e = sea && K.D.seasons.filter(function (s) { return s.id === sea; })[0];
      return H("季節の切り替え", "トップページの季節特集やおすすめ商品、季節カラーを管理できます。冬・春・夏・秋から表示する季節を選択してください。") + '<p class="box"><b>' + (m ? "「" + now.name + "」を指定して表示しています。" : "日付に合わせて自動で切り替えています（いまは「" + now.name + "」）。") + "</b></p>" + (m ? '<div class="bs">' + b("auto", 1, "自動切り替えに戻す", "b--l") + "</div>" : "") +
        '<div class="seas">' + K.D.seasons.map(function (s) { return '<div class="box' + (s.id === now.id ? " on" : "") + '"><b>' + s.name + "</b><p>" + s.months[0] + "月〜" + s.months[2] + '月</p><img src="../assets/img/' + s.items[0] + '-400.webp" alt=""><div class="bs" style="justify-content:center">' + b("se", s.id, s.name + "の設定を編集", "b--l") + '<a class="b b--l" target="_blank" href="../index.html?season=' + s.id + '">プレビュー</a>' + b("sp", s.id, "この季節を公開") + "</div></div>"; }).join("") + "</div>" +
        (e ? '<form class="box f" data-ef><h2 style="margin:0" tabindex="-1" id="et">' + e.name + 'の設定</h2><label>季節の特集見出し<input name="title" required maxlength="30" style="width:100%" value="' + esc(e.title) + '"></label><label>季節の説明文<textarea name="text" rows="3" required>' + esc(e.text) + "</textarea></label>" + e.items.map(function (id, i) { return "<label>特集商品" + (i + 1) + '<select name="i' + i + '">' + all.map(function (g) { return '<optgroup label="' + g[0] + '">' + opt(g[1].map(function (c) { return [c.id, c.name]; }), id) + "</optgroup>"; }).join("") + "</select></label>"; }).join("") + '<div class="bs"><button class="b">変更を保存する</button></div></form>' : "");
    }
  };
  function show(t, f) { cur = TABS.indexOf(t) >= 0 ? t : "rsv"; TABS.forEach(function (x) { var on = x === cur, t1 = $("#t-" + x), p = $("#p-" + x); t1.setAttribute("aria-selected", on); t1.tabIndex = on ? 0 : -1; p.hidden = !on; p.innerHTML = on ? draw[x]() : ""; }); if (f) { var e = $(f); if (e) e.focus(); } }
  function setR(no, s) { var l = K.reservations(); l.forEach(function (r) { if (r.no === no) r.status = s; }); K.save(K.RKEY, l); say("予約の状態を「" + s + "」にしました。"); show(cur, "#dt"); }
  function news(fn, t) { put(function (a) { a.news = fn(K.D.news.slice()); }, t); show("news"); }
  function find(id) { return K.D.news.filter(function (n) { return n.id === id; })[0]; }

  document.addEventListener("click", function (e) {
    var x = e.target.closest("button"); if (!x) return; var d = x.dataset;
    if (x.getAttribute("role") === "tab") { open = edit = sea = null; show(x.id.slice(2), "#" + x.id); history.replaceState(null, "", "#" + cur); }
    else if (d.clr) { flt = {}; open = null; show(cur, "[data-clr]"); }
    else if (d.dtl) { open = d.dtl; show(cur, "#dt"); $("#dt").scrollIntoView({ block: "center" }); }
    else if (d.done) setR(d.done, "受け渡し済み");
    else if (d.can) { if (confirm("この予約をキャンセルにしますか？")) setR(d.can, "キャンセル"); }
    else if (d.csv) {
      var q = function (s) { return '"' + String(s).replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"'; }, rows = [["予約番号", "受け取り日", "受け取り時間", "商品名", "サイズ", "お名前", "電話番号", "金額", "状態"]].concat(list().map(function (r) { return [r.no, r.date, r.time, K.item(r.id).name, r.go + "号", r.name, r.tel, r.total, r.status]; }));
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(function (r) { return r.map(q).join(","); }).join("\r\n")], { type: "text/csv" })); a.download = "予約一覧_" + K.TODAY + ".csv"; a.click(); URL.revokeObjectURL(a.href); say("予約一覧をCSVで出力しました。");
    }
    else if (d.new) { edit = { id: "", title: "", cat: "営業案内", date: K.TODAY, body: "" }; show(cur, "[data-nf] input"); }
    else if (d.ne) { edit = find(d.ne); show(cur, "[data-nf] input"); }
    else if (d.ns || d.np) news(function (l) { return l.map(function (n) { if (n.id === (d.ns || d.np)) n.state = d.ns ? "下書き" : "公開"; return n; }); }, d.ns ? "公開を停止しました。" : "お知らせを公開しました。");
    else if (d.nd) { if (confirm("「" + find(d.nd).title + "」を削除しますか？")) { edit = null; news(function (l) { return l.filter(function (n) { return n.id !== d.nd; }); }, "お知らせを削除しました。"); } }
    else if (d.day) { var i = K.dayInfo(d.day), wd = K.D.shop.closedWeekdays.indexOf(K.parse(d.day).getDay()) >= 0, n = K.bookedOn(d.day);
      put(function (a) { a.days = a.days || {}; if (i.closed === wd) delete a.days[d.day]; if (i.closed && wd) a.days[d.day] = "open"; if (!i.closed && !wd) a.days[d.day] = "closed"; if (i.why === "臨時休業") delete a.days[d.day]; }, K.day(d.day) + "を" + (i.closed ? "営業日" : "休業日") + "にしました。" + (!i.closed && n ? "この日の予約が" + n + "台あります。" : "")); show(cur, '[data-day="' + d.day + '"]'); }
    else if (d.se) { sea = d.se; show(cur, "#et"); }
    else if (d.sp) { put(function (a) { a.season = d.sp; }, "トップページの季節を切り替えました。"); show(cur, '[data-sp="' + d.sp + '"]'); }
    else if (d.auto) { put(function (a) { delete a.season; }, "自動切り替えに戻しました。"); show(cur, "#t-sea"); }
  });
  document.addEventListener("change", function (e) { if (e.target.dataset.st) setR(e.target.dataset.st, e.target.value); });
  document.addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target, v = f.elements, d = f.dataset;
    if ("flt" in d) { flt = { date: v.date.value, id: v.id.value, status: v.status.value, name: v.name.value.trim() }; open = null; show(cur, "[data-flt] .b"); }
    if ("items" in d) { put(function (a) { a.items = {}; $$("[data-c]").forEach(function (c) { var o = a.items[c.dataset.c] = { prices: {} }; Array.prototype.forEach.call(c.querySelectorAll("input,select"), function (x) { if (x.name === "state") o.state = x.value; else if (x.name === "web") o.web = x.value === "可"; else if (x.name === "lead") o.lead = +x.value; else o.prices[x.name.slice(1)] = +x.value; }); }); }, "商品の変更を保存しました。"); show(cur, "[data-items] .bs .b"); }
    if ("nf" in d) { var n = { id: edit.id || "n" + Date.now(), title: v.title.value.trim(), cat: v.cat.value, date: v.date.value, body: v.body.value.trim(), state: e.submitter ? e.submitter.value : "下書き" }; edit = null; news(function (l) { return l.filter(function (x) { return x.id !== n.id; }).concat(n); }, n.state === "公開" ? "お知らせを公開しました。" : "下書きを保存しました。"); }
    if ("sf" in d) { if (v.open.value >= v.close.value) { say("閉店は、開店より後の時刻にしてください。"); return; } put(function (a) { a.shop = { open: v.open.value, close: v.close.value, dailyLimit: +v.dailyLimit.value }; }, "営業時間と受付台数を保存しました。"); show(cur, "[data-sf] .b"); }
    if ("ef" in d) { put(function (a) { a.seasons = a.seasons || {}; a.seasons[sea] = { title: v.title.value.trim(), text: v.text.value.trim(), items: [0, 1, 2, 3].map(function (i) { return v["i" + i].value; }) }; }, "季節の設定を保存しました。"); show(cur, "#et"); }
  });
  $("nav").addEventListener("keydown", function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); $("#t-" + TABS[(TABS.indexOf(cur) + k + 5) % 5]).click(); });
  addEventListener("storage", function (e) { if (e.key === K.RKEY && cur === "rsv") show(cur); });
  show(location.hash.slice(1));
})();
