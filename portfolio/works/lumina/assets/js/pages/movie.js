/* 作品詳細：movie.html?id=作品ID で内容が切り替わる */
(function () {
  "use strict";
  var L = window.LUMINA, U = L.util, esc = U.esc;

  function notFound(root) {
    document.title = "作品が見つかりません｜ルミナシネマズ港灯";
    root.innerHTML = '<div class="wrap" style="padding-block:80px"><div class="empty"><h3>作品が見つかりません</h3><p>URLが正しいか確認するか、上映作品一覧から選び直してください。</p><a class="btn btn-primary" href="movies.html">上映作品一覧へ</a></div></div>';
  }

  function renderSchedule(m, date) {
    var box = U.$("#detail-sched"), days = L.scheduleDays();
    var withShows = days.filter(function (d) { return L.getShowings(d).some(function (s) { return s.movieId === m.id; }); });
    if (m.status === "ended") { box.innerHTML = '<p class="muted">この作品の当館での上映は終了しました。</p>'; return; }
    if (!withShows.length) {
      box.innerHTML = '<p class="muted">' + (m.status === "soon" ? U.fmtDate(m.theaterStart, true) + "から上映予定です。スケジュールは上映日の7日前に公開します。" : "表示できる上映回がありません。") + "</p>";
      return;
    }
    date = date && withShows.indexOf(date) >= 0 ? date : withShows[0];
    var tabs = '<div class="date-tabs" role="tablist" aria-label="上映日">' + days.map(function (d) {
      var dt = U.parseYmd(d), w = dt.getDay(), has = withShows.indexOf(d) >= 0;
      return '<button type="button" role="tab" class="date-tab' + (w === 6 ? " sat" : w === 0 ? " sun" : "") + '" data-date="' + d + '" aria-selected="' + (d === date) + '"' + (has ? "" : " disabled") + ">" +
        '<span class="w">' + (dt.getMonth() + 1) + '月</span><span class="d">' + dt.getDate() + '</span><span class="w">' + U.WEEK[w] + '</span><span class="tag">' + (has ? L.dayTag(d) : "上映なし") + "</span></button>";
    }).join("") + "</div>";
    var shows = L.getShowings(date).filter(function (s) { return s.movieId === m.id; });
    box.innerHTML = tabs + '<div class="show-grid">' + shows.map(L.showLink).join("") + "</div>";
    U.$$("[data-date]", box).forEach(function (b) { b.addEventListener("click", function () { renderSchedule(m, b.getAttribute("data-date")); U.$('[data-date="' + b.getAttribute("data-date") + '"]', box).focus(); }); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = U.$("#detail-root"), m = L.getMovie(U.qs("id"));
    if (!m) return notFound(root);
    document.title = m.title + "｜上映スケジュール・作品情報｜ルミナシネマズ港灯";
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", m.title + "（" + m.originalTitle + "）の作品情報と上映スケジュール。" + m.synopsis.slice(0, 60) + "…");
    var fav = L.fav.has(m.id);
    var related = L.movies.filter(function (x) { return x.id !== m.id && x.status !== "ended" && x.genres.some(function (g) { return m.genres.indexOf(g) >= 0; }); }).slice(0, 6);
    var yt = "https://www.youtube.com/results?search_query=" + encodeURIComponent(m.title + " 予告編");
    var chip = m.status === "now" ? "上映中" : m.status === "soon" ? U.fmtDate(m.theaterStart) + "から上映" : "上映終了";

    root.innerHTML =
      '<section class="detail-hero"><div class="backdrop" style="background-image:url(\'' + L.still(m) + '\')"></div>' +
      '<div class="wrap"><nav class="breadcrumb" aria-label="パンくずリスト"><ol><li><a href="index.html">トップ</a></li><li><a href="movies.html">上映作品</a></li><li aria-current="page">' + esc(m.title) + "</li></ol></nav>" +
      '<div class="detail-grid"><div><div class="detail-poster">' + L.posterImg(m, 'width="600" height="900"') + '</div></div>' +
      '<div><span class="status-chip ' + m.status + '" style="position:static;display:inline-block;margin-bottom:14px">' + chip + "</span>" +
      '<h1 class="detail-title">' + esc(m.title) + "</h1>" +
      '<p class="detail-orig">' + esc(m.originalTitle) + "（" + m.year + "）</p>" +
      '<p class="detail-catch">' + esc(m.catch) + "</p>" +
      '<dl class="spec"><dt>日本公開日</dt><dd>' + U.fmtDate(m.release, true) + "</dd>" +
      "<dt>上映時間</dt><dd>" + m.runtime + "分</dd>" +
      "<dt>ジャンル</dt><dd>" + m.genres.join("・") + "</dd>" +
      (m.ageLimit ? "<dt>区分</dt><dd>" + m.ageLimit + "</dd>" : "") +
      "<dt>監督</dt><dd>" + esc(m.director) + "</dd>" +
      "<dt>上映形式</dt><dd>" + m.formats.join("／") + "（" + m.audio.join("・") + "）</dd>" +
      "<dt>当館上映開始</dt><dd>" + U.fmtDate(m.theaterStart, true) + "</dd></dl>" +
      '<div class="detail-actions">' +
      (m.status !== "ended" ? '<a class="btn btn-primary" href="ticket.html?movie=' + m.id + '">チケットを購入</a><a class="btn btn-ghost" href="#schedule">上映スケジュール</a>' : "") +
      '<button class="btn btn-quiet" type="button" data-fav="' + m.id + '" aria-pressed="' + fav + '"><span data-fav-label>' + (fav ? "お気に入り登録済み" : "お気に入りに追加") + "</span></button></div></div></div></div></section>" +

      '<div class="wrap" style="padding-bottom:80px"><div class="detail-body"><div>' +
      '<h2>あらすじ</h2><p>' + esc(m.synopsis) + "</p>" +
      '<h2>作品紹介</h2><p>' + esc(m.intro) + "</p>" +
      '<h2>キャスト</h2><ul class="cast-list">' + m.cast.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" +
      '<h2>メインビジュアル</h2><figure style="margin:0 0 28px"><img src="' + L.still(m) + '" alt="' + esc(m.title) + ' メインビジュアル" loading="lazy" style="width:100%;border-radius:10px" onerror="this.closest(\'figure\').remove()"></figure>' +
      '<h2>予告編</h2><div class="trailer-box"><img src="assets/images/experience/projector-modern.jpg" alt="" loading="lazy"><div class="trailer-inner"><div class="play-ring">' + L.icon.play + "</div>" +
      "<p>予告編は配給会社の公式チャンネルで公開されています。<br>外部サイト（YouTube）で検索結果を開きます。</p>" +
      '<a class="btn btn-ghost" href="' + yt + '" target="_blank" rel="noopener">YouTubeで予告編を探す</a></div></div>' +
      '<h2 id="schedule">上映スケジュール</h2><div id="detail-sched"></div>' +
      "</div><aside><div class=\"side-card\"><h2 style=\"font-size:var(--fs-lg)\">作品データ</h2><dl class=\"spec\" style=\"margin:0\">" +
      "<dt>原題</dt><dd>" + esc(m.originalTitle) + "</dd><dt>製作年</dt><dd>" + m.year + "年</dd>" +
      (m.official ? '<dt>公式サイト</dt><dd><a href="' + m.official + '" target="_blank" rel="noopener">公式サイトを開く</a></dd>' : "") +
      "</dl></div></aside></div>" +
      (related.length ? '<section style="margin-top:56px"><div class="section-head"><h2 style="font-size:var(--fs-xl)">同じジャンルの作品</h2></div><div class="shelf">' + related.map(function (x) { return L.movieCard(x, { genres: false }); }).join("") + "</div></section>" : "") +
      "</div>";
    renderSchedule(m, U.qs("date"));
  });
})();
