// 園内マップのページ：施設のピン・絞り込み・一覧・現在地表示
(function () {
  "use strict";
  var el = document.getElementById("park-map");
  if (!el || !window.ParkMap) return;
  var listEl = document.getElementById("map-list");
  var statusEl = document.getElementById("locate-status");
  var W = +el.dataset.width, H = +el.dataset.height;
  var geo = { n: +el.dataset.north, s: +el.dataset.south, w: +el.dataset.west, e: +el.dataset.east };
  var pm = new ParkMap(el, { image: el.dataset.image, width: W, height: H, label: "大高緑地 園内マップ", alt: "大高緑地 園内マップ" });

  // 緯度経度 ⇔ マップ座標（イラストマップの四隅の緯度経度から換算）
  function geoToXY(lat, lng) {
    return { x: (lng - geo.w) / (geo.e - geo.w) * W, y: (geo.n - lat) / (geo.n - geo.s) * H };
  }
  var mPerX = (geo.e - geo.w) * 111320 * Math.cos(((geo.n + geo.s) / 2) * Math.PI / 180) / W;
  var mPerY = (geo.n - geo.s) * 110570 / H;
  function meters(a, b) {
    var dx = (a.x - b.x) * mPerX, dy = (a.y - b.y) * mPerY;
    return Math.sqrt(dx * dx + dy * dy);
  }
  function fmtDist(m) {
    return m < 1000 ? "約" + Math.max(10, Math.round(m / 10) * 10) + "m" : "約" + (m / 1000).toFixed(1) + "km";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var types = {};
  var items = [];
  var me = null, meEl = null;
  var filterBoxes = Array.prototype.slice.call(document.querySelectorAll(".map-filters input"));
  if (el.dataset.type) filterBoxes.forEach(function (b) { b.checked = b.value === el.dataset.type; });
  function enabled() {
    var on = {};
    filterBoxes.forEach(function (b) { if (b.checked) on[b.value] = true; });
    return on;
  }
  function pos(f) { return { x: f.map_x, y: f.map_y }; }

  function open(it) {
    var f = it.f, t = types[f.type] || types.other;
    items.forEach(function (o) { o.pin.classList.toggle("is-active", o === it); });
    pm.openPopup(f.map_x, f.map_y,
      '<div class="map-popup">' +
        (f.image ? '<img src="' + esc(f.image) + '" alt="' + esc(f.image_alt) + '">' : "") +
        '<span class="badge badge-type" style="--c:' + esc(t.color) + '">' + esc(t.label) + "</span>" +
        "<h3>" + esc(f.name) + "</h3>" +
        (f.summary ? "<p>" + esc(f.summary) + "</p>" : "") +
        (f.hours ? '<p class="map-popup-hours">' + esc(f.hours.split("\n")[0]) + "</p>" : "") +
        (me && me.inPark ? '<p class="map-popup-dist">現在地から ' + fmtDist(meters(me, pos(f))) + "</p>" : "") +
        '<p><a href="' + esc(f.url) + '">詳しく見る →</a></p></div>');
  }

  function render() {
    var on = enabled();
    var shown = items.filter(function (it) { return on[it.f.type]; });
    items.forEach(function (it) { it.pin.hidden = !on[it.f.type]; });
    if (me && me.inPark) shown.sort(function (a, b) { return meters(me, pos(a.f)) - meters(me, pos(b.f)); });
    listEl.innerHTML = "";
    if (!shown.length) listEl.innerHTML = '<li class="small" style="padding:10px 0">表示する施設の種類を選んでください。</li>';
    shown.forEach(function (it) {
      var t = types[it.f.type] || types.other;
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML = '<span class="map-pin small" style="--c:' + esc(t.color) + '"><span>' + esc(t.icon) + "</span></span>" +
        "<span>" + esc(it.f.name) + "</span>" +
        (me && me.inPark ? '<span class="dist">' + fmtDist(meters(me, pos(it.f))) + "</span>" : "");
      btn.addEventListener("click", function () {
        pm.centerOn(it.f.map_x, it.f.map_y, Math.max(pm.s, pm.fitScale() * 2), true);
        open(it);
        if (window.matchMedia("(max-width: 900px)").matches) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      li.appendChild(btn);
      listEl.appendChild(li);
    });
    document.getElementById("map-sort-note").textContent = me && me.inPark ? "現在地から近い順に表示しています（直線距離の目安）。" : "施設名を選ぶとマップ上の位置を表示します。";
  }

  function load(data) {
    types = data.types;
    data.facilities.forEach(function (f) {
      if (f.map_x === null || f.map_y === null) return;
      var t = types[f.type] || types.other;
      var it = { f: f };
      it.pin = pm.addPin(f.map_x, f.map_y, '<span class="map-pin" style="--c:' + esc(t.color) + '"><span>' + esc(t.icon) + "</span></span>", f.name);
      it.pin.addEventListener("click", function () { open(it); });
      items.push(it);
    });
    render();
    var focusId = parseInt(el.dataset.focus, 10);
    var target = items.filter(function (it) { return it.f.id === focusId; })[0];
    if (target) {
      pm.centerOn(target.f.map_x, target.f.map_y, pm.fitScale() * 2.2, false);
      open(target);
    } else if (el.dataset.type) {
      pm.fitPoints(items.filter(function (it) { return !it.pin.hidden; }).map(function (it) { return pos(it.f); }), false);
    }
  }

  // 静的版（index.htmlで開く版）ではページに埋め込まれたデータを使う
  (window.__FACILITIES__
    ? Promise.resolve(window.__FACILITIES__)
    : fetch("/api/facilities", { headers: { Accept: "application/json" } }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }))
    .then(load)
    .catch(function () {
      listEl.innerHTML = '<li class="small">施設情報を読み込めませんでした。時間をおいて再度お試しください。</li>';
    });

  filterBoxes.forEach(function (b) {
    b.addEventListener("change", function () {
      pm.closePopup();
      render();
    });
  });
  document.getElementById("btn-all").addEventListener("click", function () {
    filterBoxes.forEach(function (b) { b.checked = true; });
    pm.closePopup();
    render();
    pm.fit(true);
  });

  document.getElementById("btn-locate").addEventListener("click", function () {
    if (!navigator.geolocation) {
      statusEl.textContent = "お使いのブラウザは位置情報に対応していません。";
      return;
    }
    statusEl.textContent = "現在地を取得しています…";
    navigator.geolocation.getCurrentPosition(
      function (p) {
        var xy = geoToXY(p.coords.latitude, p.coords.longitude);
        var inPark = xy.x >= -60 && xy.x <= W + 60 && xy.y >= -60 && xy.y <= H + 60;
        me = { x: xy.x, y: xy.y, inPark: inPark };
        if (inPark) {
          if (!meEl) meEl = pm.addPin(xy.x, xy.y, '<span class="map-me"></span>', "現在地", "pm-me");
          meEl.style.left = xy.x + "px";
          meEl.style.top = xy.y + "px";
          pm.centerOn(xy.x, xy.y, Math.max(pm.s, pm.fitScale() * 1.6), true);
          statusEl.textContent = "現在地を表示しました（青い点）。近い施設から順に並べています。";
        } else {
          statusEl.textContent = "現在地は園外です（公園の中心まで直線" + fmtDist(meters(xy, { x: W / 2, y: H / 2 })) + "）。行き方は「アクセス」ページをご覧ください。";
        }
        render();
      },
      function (err) {
        statusEl.textContent = err.code === 1 ? "位置情報の利用が許可されていません。ブラウザの設定をご確認ください。" : "現在地を取得できませんでした。";
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
})();
