// 公式サイト化に伴う追加の動作（ヘッダー・共有ボタン）
(function () {
  "use strict";
  // jQuery（CDN）が読み込めた場合のみアニメーション前提の表示に切り替える
  if (window.jQuery) document.documentElement.classList.remove("no-js");

  // ヘッダーバー：スクロールしたら背景を付ける
  var bar = document.querySelector(".site-bar");
  if (bar) {
    var onScroll = function () {
      bar.classList.toggle("scrolled", window.scrollY > 60);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 共有ボタン
  document.querySelectorAll(".share").forEach(function (box) {
    var status = box.querySelector(".share-status");
    var say = function (msg) {
      if (status) status.textContent = msg;
    };
    var copy = box.querySelector(".share-copy");
    if (copy) {
      copy.addEventListener("click", function () {
        var url = copy.getAttribute("data-url");
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(url).then(
            function () { say("リンクをコピーしました"); },
            function () { window.prompt("このURLをコピーしてください", url); }
          );
        } else {
          window.prompt("このURLをコピーしてください", url);
        }
      });
    }
    var native = box.querySelector(".share-native");
    if (native && navigator.share) {
      native.hidden = false;
      native.addEventListener("click", function () {
        navigator.share({ title: native.getAttribute("data-title"), url: native.getAttribute("data-url") }).catch(function () {});
      });
    }
  });

  // フォーム：エラーがあれば一覧へフォーカス
  var summary = document.getElementById("error-summary");
  if (summary) summary.focus();
})();
