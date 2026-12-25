/* ホールケーキの予約。受け取れる日は、ケーキごとの期限・販売期間・定休日・臨時休業・1日の数から決まる。送信はしない */
(function () {
  "use strict";
  var M = window.MH, root = document.querySelector("[data-rsv]");
  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var q = new URLSearchParams(location.search), st = { step: 1, id: null, go: null, date: null, time: "" };
  function cake() { return M.D.cakes.filter(function (c) { return c.id === st.id; })[0]; }
  function size(g) { return M.D.sizes.filter(function (s) { return s.go === +g; })[0]; }
  function setCake(id) {
    var c = M.D.cakes.filter(function (x) { return x.id === id; })[0];
    if (!c || c.soldout) return;
    st.id = id; if (!c.prices[st.go]) st.go = null;
    if (st.date && M.pickup(c, st.date)) { st.date = null; st.time = ""; }
  }
  setCake(q.get("cake"));
  if (st.id && cake().prices[q.get("size")]) st.go = q.get("size");

  function drawCakes() {
    $("[data-cakes]").innerHTML = M.D.cakes.map(function (c) {
      var f = M.firstPickup(c), low = Math.min.apply(null, Object.keys(c.prices).map(function (k) { return c.prices[k]; }));
      return '<button type="button" data-id="' + c.id + '" aria-pressed="' + (st.id === c.id) + '"' + (c.soldout || !f ? " disabled" : "") + '><img src="assets/img/w-' + c.id + '-420.webp" alt="" width="420" height="420"><b>' + M.esc(c.name) + "</b><span>" + M.yen(low) + "から</span><small>" + (c.soldout ? "受付をお休みしています" : f ? M.day(f) + "から受け取れます" : "受付していません") + "</small></button>";
    }).join("");
  }
  function drawSizes() {
    $("[data-opt]").hidden = !st.id; if (!st.id) return;
    var c = cake();
    $("[data-sizes]").innerHTML = Object.keys(c.prices).map(function (g) { var s = size(g);
      return '<label><input type="radio" name="size" value="' + g + '"' + (st.go === g ? " checked" : "") + "><span><b>" + g + "号</b><small>" + s.cm + "cm・" + s.min + "〜" + s.max + "人</small><em>" + M.yen(c.prices[g]) + "</em></span></label>"; }).join("");
  }
  function drawDays() {
    var c = cake(), f = M.firstPickup(c), b = M.parse(f), out = "";
    $("[data-lead]").textContent = "「" + c.name + "」は" + c.lead + "日前までのご予約です。いちばん早い日は、" + M.day(f, true) + "。";
    for (var i = 0; i < 2; i++) { var d1 = new Date(b.getFullYear(), b.getMonth() + i, 1);
      out += M.calendar(d1.getFullYear(), d1.getMonth(), function (k, d) { var w = M.pickup(c, k); return '<button type="button" data-d="' + k + '" aria-pressed="' + (st.date === k) + '"' + (w ? ' disabled title="' + w + '"' : "") + ' aria-label="' + M.day(k, true) + (w ? "、" + w : "") + '">' + d + "</button>"; }); }
    $("[data-days]").innerHTML = out; drawTimes();
  }
  function drawTimes() {
    var s = $("#time"), o = ['<option value="">時間を選んでください</option>'];
    s.disabled = !st.date; if (!st.date) { s.innerHTML = '<option value="">先に日を選んでください</option>'; return; }
    var a = M.D.shop.pickup.map(function (t) { return t.split(":")[0] * 60 + +t.split(":")[1]; });
    for (var m = a[0]; m <= a[1]; m += 30) { var v = Math.floor(m / 60) + ":" + M.pad(m % 60); o.push("<option" + (st.time === v ? " selected" : "") + ">" + v + "</option>"); }
    s.innerHTML = o.join("");
  }
  function total() { return st.id && st.go ? cake().prices[st.go] : 0; }
  function rows() {
    var f = $("[data-form]").elements, c = $("#cnd").value;
    var r = [["ケーキ", cake().name], ["大きさ", st.go + "号（" + size(st.go).cm + "cm）"], ["プレート", $("#msg").value.trim() || "なし"], ["ろうそく", c === "0" ? "なし" : c + "本"], ["受け取り", M.day(st.date, true) + " " + st.time], ["お名前", f.name.value.trim()], ["電話番号", f.tel.value.trim()]];
    if (f.note.value.trim()) r.push(["伝えたいこと", f.note.value.trim()]);
    r.push(["お支払い", M.yen(total()) + "（店頭で）"]); return r;
  }
  function dl(r) { return r.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + M.esc(x[1]) + "</dd></div>"; }).join(""); }
  function sum() {
    var p = []; if (st.id) p.push(cake().name); if (st.go) p.push(st.go + "号"); if (st.date) p.push(M.day(st.date, true) + (st.time ? " " + st.time : ""));
    $("[data-sum]").innerHTML = p.map(function (x) { return "<span>" + M.esc(x) + "</span>"; }).join("／") || "まだ選ばれていません";
    $("[data-total]").textContent = M.yen(total());
    var ph = $("[data-sum-ph]"), key = st.id;
    if (st.id && ph.dataset.key !== key) { ph.dataset.key = key; ph.innerHTML = '<img src="assets/img/w-' + st.id + '-420.webp" alt="" width="420" height="420">'; }
  }
  function check() {
    var bad = null, f = $("[data-form]").elements;
    [["name", function (v) { return v ? "" : "お名前を入力してください。"; }], ["tel", function (v) { return !v ? "電話番号を入力してください。" : /^0\d{9,10}$/.test(v.replace(/[-ー－\s]/g, "")) ? "" : "0から始まる10桁か11桁の数字で入力してください。"; }]].forEach(function (x) {
      var e = f[x[0]], m = x[1](e.value.trim()); document.getElementById("e-" + x[0]).textContent = m; e.setAttribute("aria-invalid", !!m); if (m && !bad) bad = e; });
    return bad;
  }
  function error(n) {
    if (n === 1) return !st.id ? "ケーキを選んでください。" : !st.go ? "大きさを選んでください。" : "";
    if (n === 2) return !st.date ? "受け取り日を選んでください。" : !st.time ? "受け取り時間を選んでください。" : "";
    if (n === 3) return check() ? "入力を確かめてください。" : "";
    return "";
  }
  var LABEL = { 1: "受け取り日へ", 2: "お名前へ", 3: "内容の確認へ", 4: "予約する" };
  function go(n, quiet) {
    st.step = n;
    $$("[data-step]").forEach(function (s) { s.hidden = +s.dataset.step !== n; });
    $$("[data-ind]").forEach(function (l) { var k = +l.dataset.ind; l.classList.toggle("is-done", k < n); if (k === n) l.setAttribute("aria-current", "step"); else l.removeAttribute("aria-current"); });
    if (n === 1) { drawCakes(); drawSizes(); } if (n === 2) drawDays(); if (n === 4) $("[data-confirm]").innerHTML = dl(rows());
    $("[data-err]").textContent = ""; $("[data-back]").hidden = n === 1; $("[data-next]").textContent = LABEL[n] || "";
    $(".rsum").hidden = n === 5; root.classList.toggle("is-end", n === 5); sum();
    if (!quiet) { scrollTo(0, 0); $('[data-step="' + n + '"] h2').focus({ preventScroll: true }); }
  }
  root.addEventListener("click", function (e) {
    var b = e.target.closest("[data-id]"), d = e.target.closest("[data-d]");
    if (b) { setCake(b.dataset.id); $$("[data-id]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); drawSizes(); sum(); $("[data-err]").textContent = ""; }
    if (d) { st.date = d.dataset.d; $$("[data-d]").forEach(function (x) { x.setAttribute("aria-pressed", x === d); }); drawTimes(); sum(); $("[data-err]").textContent = ""; }
  });
  root.addEventListener("change", function (e) { if (e.target.name === "size") st.go = e.target.value; if (e.target.id === "time") st.time = e.target.value; $("[data-err]").textContent = ""; sum(); });
  $("[data-form]").addEventListener("submit", function (e) { e.preventDefault(); $("[data-next]").click(); });
  $("[data-form]").addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid") === "true") check(); });
  $("[data-back]").addEventListener("click", function () { go(st.step - 1); });
  $("[data-next]").addEventListener("click", function () {
    var m = error(st.step);
    if (m) { $("[data-err]").textContent = m; if (st.step === 3) check().focus(); return; }
    if (st.step < 4) return go(st.step + 1);
    /* 確認しているあいだに、管理画面で休みや売り切れになった場合 */
    var w = M.pickup(cake(), st.date);
    if (w) { go(2); $("[data-err]").textContent = "選んだ日は受け取れなくなりました（" + w + "）。別の日を選んでください。"; return; }
    var f = $("[data-form]").elements, list = M.reservations(), no = st.date.slice(5).replace("-", "") + "-" + (Math.floor(Math.random() * 900) + 100);
    var r = rows();
    list.push({ no: no, id: st.id, go: st.go, qty: 1, date: st.date, time: st.time, msg: $("#msg").value.trim(), candle: $("#cnd").value, name: f.name.value.trim(), tel: f.tel.value.trim(), note: f.note.value.trim(), total: total(), status: "受付" });
    M.save(M.RKEY, list); $("[data-no]").textContent = no; $("[data-done]").innerHTML = dl(r); go(5);
  });
  document.addEventListener("mh:update", function () { if (st.id && cake().soldout) { st.id = null; st.go = null; } if (st.step < 3) go(st.step === 2 && !st.id ? 1 : st.step, true); });
  go(1, true);
})();
