/* ホールケーキのWEB予約（操作確認用）。どこにも送信しない。入力した内容は、管理画面で見られるようにこのブラウザの中だけに保存する */
(function () {
  "use strict";
  var R = document.querySelector("[data-rsv]"), $ = function (s) { return R.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(R.querySelectorAll(s)); };
  var st = { step: 1, id: null, go: null, date: null, time: "" }, F = $("[data-form]").elements;
  function pic(c) { return '<img src="assets/img/' + (c.bg ? "cut-" : "") + c.id + '-400.webp" alt=""' + (c.bg ? ' class="is-c"' : "") + ' width="400" height="400">'; }
  function cake() { return K.item(st.id); }
  function size(g) { return K.D.sizes.filter(function (s) { return s.go === +g; })[0]; }
  function why(c) { return c.state !== "販売中" ? c.state : !c.web ? "電話・店頭のみ" : K.firstPickup(c) ? "" : K.monthsText(c) + "に販売"; }
  function setCake(id) { var c = K.D.cakes.filter(function (x) { return x.id === id; })[0]; if (!c || why(c)) return; st.id = id; if (!c.prices[st.go]) st.go = null; if (st.date && K.pickup(c, st.date)) { st.date = null; st.time = ""; } }
  setCake(new URLSearchParams(location.search).get("cake"));
  function drawCakes() {
    var l = K.D.cakes.slice().sort(function (a, b) { return !!why(a) - !!why(b); });
    $("[data-cakes]").innerHTML = l.map(function (c) { var w = why(c), g = Object.keys(c.prices), on = st.id === c.id;
      return '<li><button type="button" data-id="' + c.id + '" aria-pressed="' + on + '"' + (w ? " disabled" : "") + '>' + pic(c) + '<b>' + c.name + '</b><span class="red">' + c.red + "</span><small>" + g[0] + "号〜" + g[g.length - 1] + "号／" + c.lead + '日前まで</small><span class="yen">' + K.price(c) + "</span><em>" + (w || (on ? "選択中の商品" : "このケーキを選ぶ")) + "</em></button></li>"; }).join("");
  }
  function drawSizes() { var c = cake(); $("[data-sizes]").innerHTML = K.D.sizes.map(function (s) { var p = c.prices[s.go]; return '<label><input type="radio" name="size" value="' + s.go + '"' + (st.go === String(s.go) ? " checked" : "") + (p ? "" : " disabled") + "><span><b>" + s.go + "号</b><small>" + s.cm + "cm・" + s.p + "</small><em>" + (p ? K.yen(p) : "—") + "</em></span></label>"; }).join(""); }
  function drawDays() {
    var c = cake(), n = K.firstPickup(c); n = n && n.slice(0, 7) > K.TODAY.slice(0, 7) ? 3 : 2;
    $("[data-days]").innerHTML = K.months(n, function (k, d) { var w = K.pickup(c, k), over = k > K.add(K.TODAY, 60); if (!w && over) w = { c: "c-no", why: "選択不可" }; var b = K.bookedOn(k), few = !w && b >= K.D.shop.dailyLimit - 2;
      return '<button type="button" class="' + (w ? w.c : few ? "c-few" : "c-ok") + '" data-d="' + k + '" aria-pressed="' + (st.date === k) + '"' + (w ? " disabled" : "") + ' aria-label="' + K.day(k) + "、" + (w ? w.why : few ? "受付上限間近" : "予約可能") + '">' + d + "</button>"; });
    if (n === 3 && !$('[data-days] .cal:first-child button:not(:disabled)')) $("[data-days] .cal").remove();
    var a = K.D.shop.pickup.map(function (t) { return t.split(":")[0] * 60 + +t.split(":")[1]; }), o = '<option value="">—</option>';
    for (var m = a[0]; m <= a[1]; m += 30) { var v = Math.floor(m / 60) + ":" + K.pad(m % 60); o += "<option" + (st.time === v ? " selected" : "") + ">" + v + "</option>"; }
    $("#time").innerHTML = o;
  }
  function plate() { return $('[name=plate][value="1"]').checked; }
  function rows() {
    var c = cake(), y = K.yen(c.prices[st.go]);
    return [["商品名", c.name, 1], ["サイズ", st.go + "号・" + size(st.go).cm + "cm", 2], ["ケーキ価格", y], ["プレート", plate() ? "付ける" : "付けない", 2]].concat(plate() ? [["プレート文字", $("#msg").value.trim(), 2]] : [], [["ろうそく", $("#cnd").value, 2], ["受け取り日", K.day(st.date), 3], ["受け取り時間", st.time, 3], ["お名前", F.name.value.trim(), 4], ["フリガナ", F.kana.value.trim(), 4], ["電話番号", F.tel.value.trim(), 4], ["メールアドレス", F.mail.value.trim(), 4]], F.note.value.trim() ? [["ご要望", F.note.value.trim(), 4]] : []);
  }
  function dl(ed) { return rows().map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + K.esc(r[1]) + "</dd>" + (ed && r[2] ? '<button type="button" class="ed" data-ed="' + r[2] + '" aria-label="' + r[0] + 'を編集">編集</button>' : "") + "</div>"; }).join(""); }
  function sum() {
    var c = st.id && cake(); $("[data-sum]").hidden = !c; if (!c) return;
    var p = $("[data-sum-ph]"); if (p.dataset.k !== c.id) { p.dataset.k = c.id; p.innerHTML = '' + pic(c) + ''; }
    $("[data-sum-n]").textContent = c.name; $("[data-sum-d]").textContent = [st.go ? st.go + "号" : "", st.date ? K.day(st.date) : "", st.time].filter(Boolean).join("　"); $("[data-sum-y]").textContent = st.go ? K.yen(c.prices[st.go]) : K.price(c);
  }
  var RULE = {
    name: function (v) { return v ? "" : "お名前を入力してください。"; },
    kana: function (v) { return !v ? "フリガナを入力してください。" : /^[ァ-ヶー・\s　]+$/.test(v) ? "" : "フリガナは全角カタカナで入力してください。"; },
    tel: function (v) { return !v ? "電話番号を入力してください。" : /^0\d{9,10}$/.test(v.replace(/[-ー－\s]/g, "")) ? "" : "電話番号の形式をご確認ください。"; },
    mail: function (v) { return !v ? "メールアドレスを入力してください。" : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "メールアドレスの形式をご確認ください。"; }
  };
  function check(only) { var bad = null; Object.keys(RULE).forEach(function (n) { if (only && only !== n) return; var e = F[n], m = RULE[n](e.value.trim()); document.getElementById("e-" + n).textContent = m; e.setAttribute("aria-invalid", !!m); if (m && !bad) bad = e; }); return bad; }
  function error(n) {
    if (n === 1 && !st.id) return ["ケーキを選択してください。"];
    if (n === 2) { if (!st.go) return ["サイズを選択してください。", "[name=size]"]; if (plate() && !$("#msg").value.trim()) return ["プレートに記載する文字を入力してください。", "#msg"]; }
    if (n === 3) { if (!st.date) return ["受け取り日を選択してください。"]; if (!st.time) return ["受け取り時間を選択してください。", "#time"]; }
    if (n === 4) { var b = check(); if (b) return ["", "#" + b.id]; if (!F.ok.checked) return ["確認事項にチェックを入れてください。", "[name=ok]"]; }
    return null;
  }
  var NEXT = { 1: "次へ進む", 2: "次へ進む", 3: "次へ進む", 4: "入力内容を確認する", 5: "サンプル予約内容を表示する" };
  function go(n, quiet) {
    st.step = n; $$("[data-step]").forEach(function (s) { s.hidden = +s.dataset.step !== n; });
    $$("[data-ind]").forEach(function (l) { var k = +l.dataset.ind; l.classList.toggle("is-done", k < n); if (k === n) l.setAttribute("aria-current", "step"); else l.removeAttribute("aria-current"); });
    if (n === 1) drawCakes(); if (n === 2) drawSizes(); if (n === 3) drawDays(); if (n === 5) { $("[data-confirm]").innerHTML = dl(true); $("[data-due]").textContent = K.yen(cake().prices[st.go]); }
    $("[data-err]").textContent = ""; $("[data-back]").hidden = n === 1; $("[data-back]").textContent = n === 5 ? "入力内容を修正する" : "前へ戻る"; $("[data-next]").textContent = NEXT[n] || ""; $("[data-ctl]").hidden = n === 6; R.classList.toggle("is-end", n >= 5); sum(); if (n >= 5) $("[data-sum]").hidden = true;
    if (!quiet) { scrollTo({ top: R.getBoundingClientRect().top + scrollY - 90, behavior: "instant" }); $('[data-step="' + n + '"] h2').focus({ preventScroll: true }); }
  }
  R.addEventListener("click", function (e) {
    var b = e.target.closest("[data-id]"), d = e.target.closest("[data-d]"), ed = e.target.closest("[data-ed]");
    if (b) { setCake(b.dataset.id); drawCakes(); $('[data-id="' + b.dataset.id + '"]').focus(); }
    if (d) { st.date = d.dataset.d; $$("[data-d]").forEach(function (x) { x.setAttribute("aria-pressed", x === d); }); }
    if (ed) return go(+ed.dataset.ed);
    if (b || d) { sum(); $("[data-err]").textContent = ""; }
  });
  R.addEventListener("change", function (e) { var t = e.target; if (t.name === "size") st.go = t.value; if (t.name === "plate") $("[data-plate]").hidden = !plate(); if (t.id === "time") st.time = t.value; $("[data-err]").textContent = ""; sum(); });
  $("[data-form]").addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid") === "true") check(e.target.name); });
  $("[data-form]").addEventListener("submit", function (e) { e.preventDefault(); $("[data-next]").click(); });
  $("[data-back]").addEventListener("click", function () { go(st.step - 1); });
  $("[data-next]").addEventListener("click", function () {
    var m = error(st.step); if (m) { $("[data-err]").textContent = m[0]; if (m[1]) $(m[1]).focus(); return; }
    if (st.step < 5) return go(st.step + 1);
    var w = K.pickup(cake(), st.date); if (w) { st.date = null; go(3); $("[data-err]").textContent = "受け取り日を選択してください。"; return; }
    var l = K.reservations(); $("[data-done]").innerHTML = dl();
    l.push({ no: st.date.slice(5).replace("-", "") + "-" + (100 + Math.floor(Math.random() * 900)), id: st.id, go: st.go, date: st.date, time: st.time, plate: plate() ? $("#msg").value.trim() : "", candle: $("#cnd").value, name: F.name.value.trim(), kana: F.kana.value.trim(), tel: F.tel.value.trim(), mail: F.mail.value.trim(), note: F.note.value.trim(), total: cake().prices[st.go], status: "受付" });
    K.save(K.RKEY, l); go(6);
  });
  document.addEventListener("k:update", function () { if (st.id && why(cake())) { st.id = st.go = st.date = null; go(1, true); } else if (st.step === 1 || st.step === 3) go(st.step, true); });
  go(1, true);
})();
