/* 上映作品一覧：状況タブ・ジャンル絞り込み・キーワード検索・並び替え（条件はURLに保持） */
(function () {
  "use strict";
  var L = window.LUMINA, U = L.util, esc = U.esc;
  var GENRES = ["アクション", "SF", "アニメーション", "ドラマ", "コメディ", "ホラー", "サスペンス", "ファンタジー", "恋愛", "ドキュメンタリー", "ミュージカル", "音楽"];
  var STATUS = [{ id: "all", label: "すべて" }, { id: "now", label: "上映中" }, { id: "soon", label: "公開予定" }, { id: "ended", label: "上映終了" }, { id: "fav", label: "お気に入り" }];
  var state = { status: U.qs("status") || "now", genres: (U.qs("genre") || "").split(",").filter(Boolean), q: U.qs("q") || "", sort: U.qs("sort") || "release-desc" };
  if (state.q && !U.qs("status")) state.status = "all"; // ヘッダー検索からは全作品を対象に

  function norm(s) { return String(s).toLowerCase().replace(/[\s　・:：!！／\/\-－「」『』]/g, "").replace(/[ァ-ン]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }

  function filtered(statusOverride) {
    var st = statusOverride || state.status, q = norm(state.q), favs = L.fav.list();
    return L.movies.filter(function (m) {
      if (st === "fav" && favs.indexOf(m.id) < 0) return false;
      if (st !== "all" && st !== "fav" && m.status !== st) return false;
      if (state.genres.length && !state.genres.every(function (g) { return m.genres.indexOf(g) >= 0; })) return false;
      if (q) {
        var hay = norm([m.title, m.originalTitle, m.director, m.cast.join(" "), m.genres.join(" ")].join(" "));
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function sortList(list) {
    var s = state.sort;
    return list.sort(function (a, b) {
      if (s === "release-desc") return a.release < b.release ? 1 : -1;
      if (s === "release-asc") return a.release > b.release ? 1 : -1;
      if (s === "start") return a.theaterStart > b.theaterStart ? 1 : -1;
      if (s === "title") return a.title.localeCompare(b.title, "ja");
      if (s === "runtime-asc") return a.runtime - b.runtime;
      if (s === "runtime-desc") return b.runtime - a.runtime;
      return 0;
    });
  }

  function syncUrl() {
    var p = new URLSearchParams();
    if (state.status !== "now") p.set("status", state.status);
    if (state.genres.length) p.set("genre", state.genres.join(","));
    if (state.q) p.set("q", state.q);
    if (state.sort !== "release-desc") p.set("sort", state.sort);
    var url = location.pathname + (p.toString() ? "?" + p.toString() : "");
    try { history.replaceState(null, "", url); } catch (e) { /* file:// で使えない環境は無視 */ }
  }

  function renderTabs() {
    U.$("#status-tabs").innerHTML = STATUS.map(function (s) {
      return '<button type="button" role="tab" data-status="' + s.id + '" aria-selected="' + (s.id === state.status) + '">' + s.label + '<span class="count">' + filtered(s.id).length + "</span></button>";
    }).join("");
  }
  function renderChips() {
    U.$("#genre-chips").innerHTML = '<button type="button" class="chip" data-genre="" aria-pressed="' + !state.genres.length + '">すべてのジャンル</button>' +
      GENRES.map(function (g) { return '<button type="button" class="chip" data-genre="' + g + '" aria-pressed="' + (state.genres.indexOf(g) >= 0) + '">' + g + "</button>"; }).join("");
  }

  function render() {
    renderTabs(); renderChips();
    var list = sortList(filtered());
    var grid = U.$("#movie-grid");
    var label = STATUS.filter(function (s) { return s.id === state.status; })[0].label;
    U.$("#result-count").textContent = label + "：" + list.length + "作品" + (state.q ? "（「" + state.q + "」の検索結果）" : "") + (state.genres.length ? "／ジャンル：" + state.genres.join("・") : "");
    if (!list.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' + (state.status === "fav" && !L.fav.list().length
        ? "<h3>お気に入りはまだありません</h3><p>作品のハートを押すと、ここにまとめて表示されます。</p><button class=\"btn btn-quiet\" type=\"button\" data-status-go=\"now\">上映中の作品を見る</button>"
        : "<h3>条件に合う作品が見つかりません</h3><p>キーワードを短くするか、ジャンルの選択を外してください。</p><button class=\"btn btn-quiet\" type=\"button\" id=\"reset\">条件をクリア</button>") + "</div>";
    } else {
      grid.innerHTML = list.map(function (m) { return L.movieCard(m); }).join("");
    }
    syncUrl();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var q = U.$("#q"), sort = U.$("#sort");
    q.value = state.q; sort.value = state.sort;
    var t;
    q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { state.q = q.value.trim(); render(); }, 180); });
    sort.addEventListener("change", function () { state.sort = sort.value; render(); });
    document.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-status]");
      if (tab) { state.status = tab.getAttribute("data-status"); render(); return; }
      var go = e.target.closest("[data-status-go]");
      if (go) { state.status = go.getAttribute("data-status-go"); render(); return; }
      var chip = e.target.closest("[data-genre]");
      if (chip) {
        var g = chip.getAttribute("data-genre");
        if (!g) state.genres = [];
        else { var i = state.genres.indexOf(g); if (i >= 0) state.genres.splice(i, 1); else state.genres.push(g); }
        render(); return;
      }
      if (e.target.id === "reset") { state.genres = []; state.q = ""; q.value = ""; render(); }
    });
    // お気に入りタブ表示中に外したら一覧を更新
    document.addEventListener("lumina:store", function (e) { if (e.detail.key === "favorites") { if (state.status === "fav") render(); else renderTabs(); } });
    // ← → キーでタブ移動
    U.$("#status-tabs").addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var ids = STATUS.map(function (s) { return s.id; }), i = ids.indexOf(state.status);
      state.status = ids[(i + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length]; render();
      U.$('[data-status="' + state.status + '"]').focus();
    });
    render();
  });
})();
