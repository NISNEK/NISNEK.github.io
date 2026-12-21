/* トップページ */
(function () {
  "use strict";
  var L = window.LUMINA, U = L.util, esc = U.esc;

  // 手前の客席シルエット（座席の背もたれと観客の頭）
  function seatsSvg() {
    var r = U.rng("seats"), W = 1600, out = "";
    [[46, 38, 60, "#0f0b14"], [70, 52, 0, "#09070c"]].forEach(function (row, ri) {
      var w = row[0], h = row[1], y = 140 - h - (ri === 0 ? 34 : 0), x = (ri === 0 ? 12 : -10);
      for (; x < W; x += w + 6) {
        if (r() < (ri === 0 ? 0.55 : 0.35)) {
          var hr = ri === 0 ? 13 : 19, hx = x + w / 2 + (r() - 0.5) * 8;
          out += '<ellipse cx="' + hx.toFixed(1) + '" cy="' + (y - hr * 0.55).toFixed(1) + '" rx="' + (hr * 0.82).toFixed(1) + '" ry="' + hr + '" fill="' + row[3] + '"/>';
        }
        out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h + 40) + '" rx="' + (w * 0.32).toFixed(1) + '" fill="' + row[3] + '"/>';
      }
    });
    return '<svg viewBox="0 0 ' + W + ' 140" preserveAspectRatio="xMidYMax slice">' + out + "</svg>";
  }

  function renderHero() {
    var feats = L.movies.filter(function (m) { return m.featured; });
    var idx = 0, timer = null, DUR = 9000;
    var img = U.$("#hero-img"), credit = U.$("#hero-credit"), copy = U.$("#hero-copy"), reel = U.$("#hero-reel");
    U.$(".mh-seats").innerHTML = seatsSvg();
    reel.style.setProperty("--dur", DUR / 1000 + "s");
    reel.innerHTML = feats.map(function (f, j) {
      return '<button type="button" data-i="' + j + '" aria-pressed="false" aria-label="' + esc(f.title) + '">' + L.posterImg(f).replace(/ alt="[^"]*"/, ' alt=""') + "</button>";
    }).join("");
    function show(i, instant) {
      idx = i; var m = feats[i];
      var label = m.status === "soon" ? U.fmtDate(m.theaterStart) + "から上映" : "上映中";
      var swap = function () {
        img.src = L.still(m); img.alt = m.title + " メインビジュアル";
        img.onerror = function () { img.onerror = null; img.src = "assets/images/hero/hero-auditorium.jpg"; };
        var t = m.title, longT = t.length > 11;
        credit.className = "mh-credit" + (longT ? " is-h" : "");
        credit.style.setProperty("--vfs", t.length > 6 ? "clamp(1.8rem, 3.4vw, 3.2rem)" : "");
        credit.innerHTML = '<h1 class="v-title">' + esc(t) + '</h1><p class="v-orig">' + esc(m.originalTitle !== t ? m.originalTitle : m.year + "") + "</p>";
        img.classList.remove("is-fading");
      };
      if (instant) swap(); else { img.classList.add("is-fading"); setTimeout(swap, 350); }
      copy.innerHTML = '<p class="label">' + label + (m.formats.indexOf("LUMINA MAX") >= 0 ? "｜LUMINA MAX 上映" : "") + "</p>" +
        '<p class="catch">' + esc(m.catch) + "</p>" +
        '<p class="meta">' + m.year + "年｜" + m.runtime + "分｜監督 " + esc(m.director) + "｜" + esc(m.cast.slice(0, 3).join("、")) + "</p>" +
        '<div class="hero-actions">' + (m.status !== "ended" ? '<a class="btn btn-primary" href="ticket.html?movie=' + m.id + '">チケットを購入</a>' : "") +
        '<a class="btn btn-ghost" href="movie.html?id=' + m.id + '">作品の詳細</a></div>';
      U.$$("button", reel).forEach(function (b, j) {
        b.setAttribute("aria-pressed", "false");
        if (j === i) { void b.offsetWidth; b.setAttribute("aria-pressed", "true"); }
      });
    }
    function stop() { clearInterval(timer); timer = null; reel.classList.add("is-paused"); }
    reel.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; stop(); show(+b.getAttribute("data-i")); });
    show(0, true);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setInterval(function () { show((idx + 1) % feats.length); }, DUR);
      U.$("#hero").addEventListener("focusin", stop);
    } else reel.classList.add("is-paused");
  }

  function renderNext() {
    var days = L.scheduleDays(), now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    var list = L.getShowings(days[0]).filter(function (s) { return s.start - 20 > nowMin; });
    var label = "本日 " + U.fmtDate(days[0]);
    if (!list.length) { list = L.getShowings(days[1]); label = "明日 " + U.fmtDate(days[1]); }
    U.$("#next-date").textContent = label;
    U.$("#next-list").innerHTML = list.slice(0, 8).map(function (s) {
      var m = L.getMovie(s.movieId), a = L.availability(s);
      return '<li><a href="ticket.html?show=' + s.id + '"><span class="next-time">' + U.hm(s.start) + "</span>" +
        '<span class="next-title">' + esc(m.title) + '</span><span class="next-sub">SCREEN ' + s.screen + "｜" + s.format + "｜" + s.audio + "</span>" +
        '<span class="avail ' + a.level + '">' + a.label + "</span></a></li>";
    }).join("");
  }

  function renderShelves() {
    var now = L.movies.filter(function (m) { return m.status === "now"; }).sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    U.$("#now-shelf").innerHTML = now.slice(0, 10).map(function (m) { return L.movieCard(m, { genres: false }); }).join("");
    var soon = L.movies.filter(function (m) { return m.status === "soon"; }).sort(function (a, b) { return a.theaterStart < b.theaterStart ? -1 : 1; });
    U.$("#soon-shelf").innerHTML = soon.map(function (m) { return L.movieCard(m, { genres: false }); }).join("");
    var weekly = L.movies.filter(function (m) { return m.weekly; });
    var t = U.today();
    U.$("#weekly-range").textContent = U.fmtDate(t) + "〜" + U.fmtDate(U.addDays(t, 6)) + "に劇場スタッフが選んだ作品";
    U.$("#weekly-list").innerHTML = weekly.map(function (m) {
      return '<article class="feature-item"><a class="poster" href="movie.html?id=' + m.id + '">' + L.posterImg(m) + "</a>" +
        "<div><h3>" + esc(m.title) + '</h3><p class="catch">' + esc(m.catch) + "</p><p>" + esc(m.intro) + '</p><p class="muted small">' + m.genres.join("・") + "｜" + m.runtime + "分</p>" +
        '<a class="link-more" href="movie.html?id=' + m.id + '">上映時間を見る</a></div></article>';
    }).join("");
  }

  function renderDates() {
    var d0 = L.scheduleDays()[0], shows = L.getShowings(d0), films = {};
    shows.forEach(function (s) { films[s.movieId] = 1; });
    var tag = L.dayTag(d0), last = shows.length ? shows[shows.length - 1] : null;
    U.$("#home-sched-info").innerHTML = esc("本日 " + U.fmtDate(d0) + "は" + Object.keys(films).length + "作品・" + shows.length + "回上映。" +
      (tag ? tag + "のため一般1,300円。" : "")) + (last ? "<br>最終回は" + U.hm(last.start) + "開映です。" : "");
    U.$("#home-dates").innerHTML = L.scheduleDays().map(function (d, i) {
      var dt = U.parseYmd(d), w = dt.getDay();
      return '<a role="listitem" class="date-tab' + (w === 6 ? " sat" : w === 0 ? " sun" : "") + '" href="schedule.html?date=' + d + '" style="text-decoration:none">' +
        '<span class="w">' + (i === 0 ? "今日" : i === 1 ? "明日" : (dt.getMonth() + 1) + "月") + '</span><span class="d">' + dt.getDate() + '</span><span class="w">' + U.WEEK[w] + '</span><span class="tag">' + L.dayTag(d) + "</span></a>";
    }).join("");
  }

  function renderNews() {
    U.$("#home-news").innerHTML = L.news.slice(0, 4).map(function (n) {
      return '<li><a class="news-row" href="news.html#' + n.id + '"><time datetime="' + n.date + '">' + U.fmtDot(n.date) + '</time><span class="news-cat" data-cat="' + n.cat + '">' + n.cat + '</span><span class="news-title">' + esc(n.title) + "</span></a></li>";
    }).join("");
  }

  function renderCampaigns() {
    U.$("#home-campaigns").innerHTML = L.site.campaigns.map(function (c) {
      return '<a class="campaign" href="' + c.link + '"><img src="' + c.image + '" alt="" loading="lazy"><div class="campaign-body"><span class="period">' + esc(c.period) + "</span><h3>" + esc(c.title) + "</h3><p>" + esc(c.text) + "</p></div></a>";
    }).join("");
  }

  function renderAccess() {
    U.$("#home-map").innerHTML = L.mapSvg();
    var s = L.site;
    U.$("#home-access").innerHTML = "<tbody>" +
      '<tr><th scope="row">所在地</th><td>' + esc(s.address) + "</td></tr>" +
      s.access.map(function (a) { return '<tr><th scope="row">' + esc(a.line) + "</th><td>" + esc(a.detail) + "</td></tr>"; }).join("") +
      '<tr><th scope="row">営業時間</th><td>' + esc(s.hours[0].value) + "</td></tr>" +
      '<tr><th scope="row">駐車場</th><td>' + esc(s.parking.name) + "<br>映画鑑賞で4時間無料</td></tr></tbody>";
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderHero(); renderNext(); renderShelves(); renderDates(); renderNews(); renderCampaigns(); renderAccess();
  });
})();
