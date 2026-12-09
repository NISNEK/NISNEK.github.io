/* お知らせ一覧：カテゴリ絞り込み・本文の開閉（URLの #id で該当記事を開く） */
(function () {
  "use strict";
  var L = window.LUMINA, U = L.util, esc = U.esc, cat = "";

  function render() {
    var cats = [];
    L.news.forEach(function (n) { if (cats.indexOf(n.cat) < 0) cats.push(n.cat); });
    U.$("#news-cats").innerHTML = ['<button type="button" class="chip" data-ncat="" aria-pressed="' + !cat + '">すべて</button>'].concat(cats.map(function (c) {
      return '<button type="button" class="chip" data-ncat="' + c + '" aria-pressed="' + (cat === c) + '">' + c + "</button>";
    })).join("");
    var open = (location.hash || "").slice(1);
    var list = L.news.filter(function (n) { return !cat || n.cat === cat; });
    U.$("#news-list").innerHTML = list.length ? list.map(function (n) {
      return '<li id="' + n.id + '"><details class="news-detail"' + (open === n.id ? " open" : "") + '><summary class="news-row"><time datetime="' + n.date + '">' + U.fmtDot(n.date) + '</time><span class="news-cat" data-cat="' + n.cat + '">' + n.cat + '</span><span class="news-title">' + esc(n.title) + "</span></summary>" +
        '<div class="news-body"><p>' + esc(n.body) + "</p>" + (n.link ? '<a class="link-more" href="' + n.link + '">詳しく見る</a>' : "") + "</div></details></li>";
    }).join("") : '<li class="empty">このカテゴリのお知らせはありません。</li>';
    if (open) { var el = document.getElementById(open); if (el) el.scrollIntoView({ block: "start" }); }
  }

  document.addEventListener("DOMContentLoaded", function () {
    render();
    document.addEventListener("click", function (e) {
      var c = e.target.closest("[data-ncat]"); if (!c) return;
      cat = c.getAttribute("data-ncat"); render();
    });
  });
})();
