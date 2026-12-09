/* 会員サービス：おトク額シミュレーター、入会フォームのバリデーション（デモ） */
(function () {
  "use strict";
  var L = window.LUMINA, U = L.util, yen = U.yen, esc = U.esc;

  function simulate() {
    var v = +U.$("#sim-visits").value, max = U.$("#sim-max").checked;
    U.$("#sim-visits-out").textContent = v;
    var maxN = max ? Math.floor(v / 2) : 0;
    var normal = v * 2000 + maxN * 500;
    // 会員：1,500円＋MAX追加料金（GOLD以上は半額）、ポイントで無料鑑賞
    var points = (v - maxN) + maxN * 2;
    var per = v >= 30 ? 4 : v >= 12 ? 5 : 6;
    var free = Math.floor(points / (per + 1)); // 無料鑑賞にもポイントは付かない前提で控えめに計算
    var maxSur = v >= 12 ? 250 : 500;
    var member = (v - free) * 1500 + maxN * maxSur + 1000 + 500;
    var diff = normal - member;
    U.$("#sim-out").textContent = (diff >= 0 ? "" : "−") + yen(Math.abs(diff));
    U.$("#sim-detail").textContent = "一般料金の合計 " + yen(normal) + " ／ 会員の場合 " + yen(member) + "（年会費・入会金1,500円、無料鑑賞" + free + "回を含む）" + (diff < 0 ? "。年に数回の鑑賞なら、会員料金の差額で年会費を上回らない場合があります。" : "");
  }

  document.addEventListener("DOMContentLoaded", function () {
    U.$("#sim-visits").addEventListener("input", simulate);
    U.$("#sim-max").addEventListener("change", simulate);
    simulate();

    var form = U.$("#join-form");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = L.validate(form, {
        name: L.rules.required("お名前"),
        kana: function (v) { return !v ? "フリガナを入力してください。" : /^[ァ-ヶー\s　]+$/.test(v) ? "" : "フリガナは全角カタカナで入力してください。"; },
        email: L.rules.email,
        tel: L.rules.tel,
        birth: function (v) { if (!v) return "生年月日を入力してください。"; var d = new Date(v); return d > new Date() ? "生年月日に未来の日付は指定できません。" : ""; },
        agree: function (v) { return v ? "" : "会員規約への同意が必要です。"; }
      });
      if (!ok) return;
      var f = form.elements;
      U.$("#join-result").innerHTML = '<div class="notice" style="margin-top:24px"><b>入力内容を確認しました（デモ）</b><br>' + esc(f.name.value) + " 様、ありがとうございます。実際の入会手続きは行われていません。本番環境では、ここで確認メールを送信し、初回ご来場時に会員証をお渡しします。</div>";
      U.$("#join-result").scrollIntoView({ block: "center" });
      form.reset();
    });
  });
})();
