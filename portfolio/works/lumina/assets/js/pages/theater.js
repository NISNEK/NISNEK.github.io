/* 劇場案内：シアター一覧、料金表、アクセス、駐車場、FAQアコーディオン（検索・カテゴリ）、お問い合わせフォーム */
(function () {
  "use strict";
  var L = window.LUMINA, U = L.util, esc = U.esc, yen = U.yen, S;
  var faqCat = "", faqQ = "";

  function screens() {
    U.$("#screen-table tbody").innerHTML = S.screens.map(function (s) {
      return "<tr><td>" + s.name + "</td><td>" + esc(s.label) + "</td><td>" + (s.rows * s.cols) + "席</td><td>" + s.wheelchair + "台</td><td>" + esc(s.feature) + "</td></tr>";
    }).join("");
  }
  function prices() {
    U.$("#price-table").innerHTML += "<thead><tr><th scope=\"col\">券種</th><th scope=\"col\" style=\"text-align:right\">料金</th></tr></thead><tbody>" + S.ticketTypes.map(function (t) {
      return '<tr><th scope="row" style="font-weight:400">' + esc(t.label) + (t.note ? '<br><span class="muted small">' + esc(t.note) + "</span>" : "") + '</th><td class="num">' + yen(t.price) + "</td></tr>";
    }).join("") + "</tbody>";
    U.$("#price-extra").innerHTML = "<tbody>" + S.discountDays.map(function (d) { return '<tr><th scope="row" style="font-weight:400">' + esc(d.label) + '</th><td class="num">' + yen(d.price) + "</td></tr>"; }).join("") +
      Object.keys(S.surcharges).map(function (k) { var s = S.surcharges[k]; return '<tr><th scope="row" style="font-weight:400">' + esc(s.label) + "（追加料金）" + (s.note ? '<br><span class="muted small">' + esc(s.note) + "</span>" : "") + '</th><td class="num">+' + yen(s.price) + "</td></tr>"; }).join("") + "</tbody>";
  }
  function access() {
    U.$("#theater-map").innerHTML = L.mapSvg();
    U.$("#access-table").innerHTML = '<tbody><tr><th scope="row">所在地</th><td>' + esc(S.address) + "</td></tr>" +
      S.access.map(function (a) { return '<tr><th scope="row">' + esc(a.line) + "</th><td>" + esc(a.detail) + "</td></tr>"; }).join("") +
      '<tr><th scope="row">電話番号</th><td>' + esc(S.tel) + "</td></tr></tbody>";
    U.$("#hours-table").innerHTML = "<tbody>" + S.hours.map(function (h) { return '<tr><th scope="row">' + esc(h.label) + "</th><td>" + esc(h.value) + "</td></tr>"; }).join("") + "</tbody>";
    var p = S.parking;
    U.$("#parking-info").insertAdjacentHTML("beforeend", "<p>" + esc(p.name) + "をご利用いただけます。</p>" +
      '<table class="info-table"><tbody><tr><th scope="row">営業時間</th><td>' + esc(p.hours) + '</td></tr><tr><th scope="row">料金</th><td>' + esc(p.rate) + "</td></tr>" +
      p.validation.map(function (v) { return '<tr><th scope="row">' + esc(v.cond) + "</th><td>" + esc(v.benefit) + "</td></tr>"; }).join("") + "</tbody></table>" +
      '<p class="muted small" style="margin-top:12px">' + esc(p.note) + "</p>");
  }

  function faq() {
    var cats = [];
    S.faq.forEach(function (f) { if (cats.indexOf(f.cat) < 0) cats.push(f.cat); });
    U.$("#faq-cats").innerHTML = ['<button type="button" class="chip" data-fcat="" aria-pressed="' + !faqCat + '">すべて</button>'].concat(cats.map(function (c) {
      return '<button type="button" class="chip" data-fcat="' + c + '" aria-pressed="' + (faqCat === c) + '">' + c + "</button>";
    })).join("");
    var q = faqQ.toLowerCase();
    var list = S.faq.map(function (f, i) { f._i = i; return f; }).filter(function (f) {
      return (!faqCat || f.cat === faqCat) && (!q || (f.q + f.a).toLowerCase().indexOf(q) >= 0);
    });
    U.$("#faq-list").innerHTML = list.length ? list.map(function (f) {
      return '<div class="faq-item"><h3><button type="button" aria-expanded="false" aria-controls="faq-a' + f._i + '" id="faq-q' + f._i + '"><span class="q">Q</span><span>' + esc(f.q) + '</span><span class="pm" aria-hidden="true">＋</span></button></h3>' +
        '<div class="faq-answer" id="faq-a' + f._i + '" role="region" aria-labelledby="faq-q' + f._i + '" hidden><p style="margin:0">' + esc(f.a) + "</p></div></div>";
    }).join("") : '<div class="empty"><h3>該当する質問が見つかりません</h3><p>別のキーワードで探すか、下のフォームからお問い合わせください。</p></div>';
  }

  function contact() {
    var form = U.$("#contact-form"), body = form.elements.body;
    body.addEventListener("input", function () { U.$("#c-len").textContent = body.value.length; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = L.validate(form, {
        name: L.rules.required("お名前"), email: L.rules.email,
        type: function (v) { return v ? "" : "お問い合わせの種類を選んでください。"; },
        body: function (v) { return !v ? "お問い合わせ内容を入力してください。" : v.length < 10 ? "内容は10文字以上で入力してください。" : ""; }
      });
      if (!ok) return;
      U.$("#contact-result").innerHTML = '<div class="notice" style="margin-top:24px"><b>入力内容を確認しました（デモ）</b><br>「' + esc(form.elements.type.value) + "」について承りました。デモのため送信は行われていません。本番環境では、ここでサーバーに送信し受付メールを返信します。</div>";
      form.reset(); U.$("#c-len").textContent = "0";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    S = L.site;
    screens(); prices(); access(); faq(); contact();
    document.addEventListener("click", function (e) {
      var b = e.target.closest(".faq-item button");
      if (b) { var open = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(open)); U.$("#" + b.getAttribute("aria-controls")).hidden = !open; return; }
      var c = e.target.closest("[data-fcat]");
      if (c) { faqCat = c.getAttribute("data-fcat"); faq(); }
    });
    var t; U.$("#faq-q").addEventListener("input", function (e) { clearTimeout(t); t = setTimeout(function () { faqQ = e.target.value.trim(); faq(); }, 150); });
  });
})();
