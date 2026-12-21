/* 上映スケジュール：日付切り替え・形式／字幕吹替／時間帯／お気に入りで絞り込み */
(function () {
  "use strict";
  var L = window.LUMINA, U = L.util, esc = U.esc;
  var days, state = { date: null, q: "", format: "", audio: "", time: "", fav: false };

  function inTime(s) {
    var t = state.time;
    if (!t) return true;
    if (t === "morning") return s.start < 12 * 60;
    if (t === "day") return s.start >= 12 * 60 && s.start < 17 * 60;
    if (t === "evening") return s.start >= 17 * 60 && s.start < 20 * 60;
    return s.start >= 20 * 60;
  }

  function renderTabs() {
    U.$("#date-tabs").innerHTML = days.map(function (d, i) {
      var dt = U.parseYmd(d), w = dt.getDay();
      return '<button type="button" role="tab" class="date-tab' + (w === 6 ? " sat" : w === 0 ? " sun" : "") + '" data-date="' + d + '" aria-selected="' + (d === state.date) + '" tabindex="' + (d === state.date ? 0 : -1) + '">' +
        '<span class="w">' + (i === 0 ? "今日" : i === 1 ? "明日" : (dt.getMonth() + 1) + "月") + '</span><span class="d">' + dt.getDate() + '</span><span class="w">' + U.WEEK[w] + '</span><span class="tag">' + L.dayTag(d) + "</span></button>";
    }).join("");
  }

  function render() {
    renderTabs();
    var favs = L.fav.list(), q = state.q.toLowerCase();
    var shows = L.getShowings(state.date).filter(function (s) {
      var m = L.getMovie(s.movieId);
      if (state.format && s.format !== state.format) return false;
      if (state.audio && s.audio !== state.audio) return false;
      if (!inTime(s)) return false;
      if (state.fav && favs.indexOf(m.id) < 0) return false;
      if (q && (m.title + m.originalTitle).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    // 作品ごとにまとめる（最初の上映時刻順）
    var groups = [], map = {};
    shows.forEach(function (s) { if (!map[s.movieId]) { map[s.movieId] = []; groups.push(s.movieId); } map[s.movieId].push(s); });
    var tag = L.dayTag(state.date);
    U.$("#sched-count").textContent = U.fmtDate(state.date, true) + "：" + groups.length + "作品・" + shows.length + "回" + (tag ? "（" + tag + "：一般1,300円）" : "");
    var list = U.$("#sched-list");
    if (!groups.length) {
      list.innerHTML = '<div class="empty"><h3>条件に合う上映回がありません</h3><p>絞り込み条件を変えるか、別の日付を選んでください。</p><button class="btn btn-quiet" type="button" id="clear">絞り込みをクリア</button></div>';
      return;
    }
    list.innerHTML = groups.map(function (id) {
      var m = L.getMovie(id);
      return '<article class="sched-movie"><a class="poster" href="movie.html?id=' + m.id + '" tabindex="-1" aria-hidden="true"><img src="' + L.poster(m) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + L.posterFallback(m) + '\'"></a><div>' +
        '<h3><a href="movie.html?id=' + m.id + '">' + esc(m.title) + "</a>" + (m.ageLimit && m.ageLimit !== "G" ? '<span class="age-chip">' + m.ageLimit + "</span>" : "") + "</h3>" +
        '<p class="meta">' + m.runtime + "分｜" + m.genres.join("・") + "｜監督 " + esc(m.director) + "</p>" +
        '<div class="show-grid">' + map[id].map(L.showLink).join("") + "</div></div></article>";
    }).join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    days = L.scheduleDays();
    var qd = U.qs("date");
    state.date = qd && days.indexOf(qd) >= 0 ? qd : days[0];
    var ids = { sq: "q", "f-format": "format", "f-audio": "audio", "f-time": "time" };
    Object.keys(ids).forEach(function (id) {
      U.$("#" + id).addEventListener(id === "sq" ? "input" : "change", function (e) { state[ids[id]] = e.target.value.trim(); render(); });
    });
    U.$("#f-fav").addEventListener("change", function (e) { state.fav = e.target.checked; render(); });
    U.$("#date-tabs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-date]"); if (!b) return;
      state.date = b.getAttribute("data-date"); render(); U.$('[data-date="' + state.date + '"]').focus();
      try { history.replaceState(null, "", "?date=" + state.date); } catch (err) { /* noop */ }
    });
    U.$("#date-tabs").addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var i = days.indexOf(state.date) + (e.key === "ArrowRight" ? 1 : -1);
      if (i < 0 || i >= days.length) return;
      state.date = days[i]; render(); U.$('[data-date="' + state.date + '"]').focus();
    });
    document.addEventListener("click", function (e) {
      if (e.target.id !== "clear") return;
      state.q = state.format = state.audio = state.time = ""; state.fav = false;
      U.$("#sched-filter").reset(); render();
    });
    render();
  });
})();
