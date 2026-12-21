// 園内イラストマップの表示部品（外部ライブラリ不要）
// 拡大縮小（ボタン・ホイール・ピンチ）、ドラッグでの移動、ピン、吹き出しに対応します。
(function () {
  "use strict";

  function ParkMap(container, opts) {
    var self = this;
    this.W = opts.width;
    this.H = opts.height;
    this.s = 1;
    this.tx = 0;
    this.ty = 0;
    this.minS = 0.2;
    this.maxS = 3;
    this.active = false;
    this.onClick = opts.onClick || null;

    container.innerHTML = "";
    container.classList.add("pm");
    var vp = (this.vp = document.createElement("div"));
    vp.className = "pm-viewport";
    vp.tabIndex = 0;
    vp.setAttribute("aria-label", opts.label || "地図");
    var stage = (this.stage = document.createElement("div"));
    stage.className = "pm-stage";
    stage.style.width = this.W + "px";
    stage.style.height = this.H + "px";
    var img = document.createElement("img");
    img.src = opts.image;
    img.alt = opts.alt || "";
    img.className = "pm-img";
    img.draggable = false;
    stage.appendChild(img);
    vp.appendChild(stage);

    this.popup = document.createElement("div");
    this.popup.className = "pm-popup";
    this.popup.hidden = true;
    this.popup.setAttribute("role", "dialog");
    vp.appendChild(this.popup);

    var ctr = document.createElement("div");
    ctr.className = "pm-controls";
    ctr.innerHTML =
      '<button type="button" data-z="in" aria-label="拡大">＋</button>' +
      '<button type="button" data-z="out" aria-label="縮小">－</button>' +
      '<button type="button" data-z="fit" aria-label="全体を表示">全体</button>';
    container.appendChild(vp);
    container.appendChild(ctr);
    this.hint = document.createElement("div");
    this.hint.className = "pm-hint";
    this.hint.textContent = "Ctrlキー＋ホイールで拡大・縮小";
    this.hint.hidden = true;
    vp.appendChild(this.hint);

    ctr.addEventListener("click", function (e) {
      var z = e.target.getAttribute("data-z");
      var r = vp.getBoundingClientRect();
      if (z === "in") self.zoomAt(r.width / 2, r.height / 2, self.s * 1.5, true);
      if (z === "out") self.zoomAt(r.width / 2, r.height / 2, self.s / 1.5, true);
      if (z === "fit") self.fit(true);
    });

    // --- ドラッグ・ピンチ ---
    var pointers = {};
    var start = null;
    var moved = false;
    vp.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".pm-popup") || e.target.closest(".pm-pin")) return;
      vp.setPointerCapture(e.pointerId);
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      start = self.snapshot(pointers);
      moved = false;
    });
    vp.addEventListener("pointermove", function (e) {
      if (!pointers[e.pointerId]) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var cur = self.snapshot(pointers);
      if (!start || cur.n !== start.n) {
        start = cur;
        return;
      }
      if (Math.abs(cur.cx - start.cx) + Math.abs(cur.cy - start.cy) > 4) moved = true;
      var r = vp.getBoundingClientRect();
      if (cur.n >= 2 && start.d > 0) {
        var ns = Math.min(self.maxS, Math.max(self.minS, start.s * (cur.d / start.d)));
        // ピンチ中心を基準に拡大
        var px = start.cx - r.left, py = start.cy - r.top;
        var mx = (px - start.tx) / start.s, my = (py - start.ty) / start.s;
        self.s = ns;
        self.tx = cur.cx - r.left - mx * ns;
        self.ty = cur.cy - r.top - my * ns;
        moved = true;
      } else {
        self.tx = start.tx + (cur.cx - start.cx);
        self.ty = start.ty + (cur.cy - start.cy);
      }
      self.apply(false);
    });
    function end(e) {
      if (!pointers[e.pointerId]) return;
      delete pointers[e.pointerId];
      var wasClick = !moved && Object.keys(pointers).length === 0;
      start = self.snapshot(pointers);
      if (wasClick) {
        self.closePopup();
        self.activate();
        if (self.onClick && e.type === "pointerup") {
          var p = self.toMap(e.clientX, e.clientY);
          if (p.x >= 0 && p.y >= 0 && p.x <= self.W && p.y <= self.H) self.onClick(p);
        }
      }
    }
    vp.addEventListener("pointerup", end);
    vp.addEventListener("pointercancel", end);

    vp.addEventListener(
      "wheel",
      function (e) {
        if (!self.active && !e.ctrlKey) {
          self.hint.hidden = false;
          clearTimeout(self._ht);
          self._ht = setTimeout(function () { self.hint.hidden = true; }, 1200);
          return;
        }
        e.preventDefault();
        var r = vp.getBoundingClientRect();
        var f = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0018));
        self.zoomAt(e.clientX - r.left, e.clientY - r.top, self.s * f, false);
      },
      { passive: false }
    );
    vp.addEventListener("keydown", function (e) {
      var step = 60, r = vp.getBoundingClientRect();
      if (e.key === "+" || e.key === "=") self.zoomAt(r.width / 2, r.height / 2, self.s * 1.3, true);
      else if (e.key === "-") self.zoomAt(r.width / 2, r.height / 2, self.s / 1.3, true);
      else if (e.key === "ArrowLeft") (self.tx += step), self.apply(true);
      else if (e.key === "ArrowRight") (self.tx -= step), self.apply(true);
      else if (e.key === "ArrowUp") (self.ty += step), self.apply(true);
      else if (e.key === "ArrowDown") (self.ty -= step), self.apply(true);
      else if (e.key === "Escape") self.closePopup();
      else return;
      e.preventDefault();
    });
    document.addEventListener("pointerdown", function (e) {
      if (!container.contains(e.target)) self.active = false;
    });

    var ro = window.ResizeObserver ? new ResizeObserver(function () { self.fit(false); }) : null;
    if (ro) ro.observe(vp);
    else window.addEventListener("resize", function () { self.fit(false); });
    if (img.complete) this.fit(false);
    else img.addEventListener("load", function () { self.fit(false); });
    this.fit(false);
  }

  ParkMap.prototype.activate = function () {
    this.active = true;
  };
  ParkMap.prototype.snapshot = function (pointers) {
    var ids = Object.keys(pointers);
    var cx = 0, cy = 0;
    ids.forEach(function (k) { cx += pointers[k].x; cy += pointers[k].y; });
    var n = ids.length || 1;
    cx /= n;
    cy /= n;
    var d = 0;
    if (ids.length >= 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      d = Math.hypot(a.x - b.x, a.y - b.y);
    }
    return { n: ids.length, cx: cx, cy: cy, d: d, s: this.s, tx: this.tx, ty: this.ty };
  };
  ParkMap.prototype.fitScale = function () {
    var r = this.vp.getBoundingClientRect();
    return Math.min(r.width / this.W, r.height / this.H) || 0.5;
  };
  ParkMap.prototype.fit = function (animate) {
    var r = this.vp.getBoundingClientRect();
    var s = this.fitScale();
    this.minS = s * 0.8;
    this.maxS = Math.max(2.5, s * 6);
    this.s = s;
    this.tx = (r.width - this.W * s) / 2;
    this.ty = (r.height - this.H * s) / 2;
    this.apply(animate);
  };
  ParkMap.prototype.zoomAt = function (px, py, ns, animate) {
    ns = Math.min(this.maxS, Math.max(this.minS, ns));
    var mx = (px - this.tx) / this.s, my = (py - this.ty) / this.s;
    this.s = ns;
    this.tx = px - mx * ns;
    this.ty = py - my * ns;
    this.apply(animate);
  };
  ParkMap.prototype.centerOn = function (x, y, scale, animate) {
    var r = this.vp.getBoundingClientRect();
    if (scale) this.s = Math.min(this.maxS, Math.max(this.minS, scale));
    this.tx = r.width / 2 - x * this.s;
    this.ty = r.height / 2 - y * this.s;
    this.apply(animate);
  };
  ParkMap.prototype.fitPoints = function (pts, animate) {
    if (!pts.length) return this.fit(animate);
    var r = this.vp.getBoundingClientRect();
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    pts.forEach(function (p) {
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    });
    var pad = 60;
    var s = Math.min((r.width - pad * 2) / Math.max(80, maxX - minX), (r.height - pad * 2) / Math.max(80, maxY - minY));
    s = Math.min(Math.max(s, this.fitScale()), this.fitScale() * 3);
    this.centerOn((minX + maxX) / 2, (minY + maxY) / 2, s, animate);
  };
  ParkMap.prototype.clamp = function () {
    var r = this.vp.getBoundingClientRect();
    var w = this.W * this.s, h = this.H * this.s, m = 80;
    if (w <= r.width) this.tx = Math.min(Math.max(this.tx, -m), r.width - w + m);
    else this.tx = Math.min(m, Math.max(r.width - w - m, this.tx));
    if (h <= r.height) this.ty = Math.min(Math.max(this.ty, -m), r.height - h + m);
    else this.ty = Math.min(m, Math.max(r.height - h - m, this.ty));
  };
  ParkMap.prototype.apply = function (animate) {
    this.clamp();
    this.stage.classList.toggle("pm-anim", !!animate);
    this.stage.style.transform = "translate(" + this.tx + "px," + this.ty + "px) scale(" + this.s + ")";
    this.stage.style.setProperty("--inv", 1 / this.s);
    this.placePopup();
  };
  ParkMap.prototype.toMap = function (clientX, clientY) {
    var r = this.vp.getBoundingClientRect();
    return { x: (clientX - r.left - this.tx) / this.s, y: (clientY - r.top - this.ty) / this.s };
  };
  ParkMap.prototype.addPin = function (x, y, html, label, cls) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pm-pin " + (cls || "");
    b.style.left = x + "px";
    b.style.top = y + "px";
    b.innerHTML = html;
    if (label) {
      b.setAttribute("aria-label", label);
      b.title = label;
    }
    b.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    this.stage.appendChild(b);
    return b;
  };
  ParkMap.prototype.openPopup = function (x, y, html) {
    this.popup.innerHTML = '<button type="button" class="pm-close" aria-label="閉じる">×</button>' + html;
    this.popup.hidden = false;
    this._pp = { x: x, y: y };
    var self = this;
    this.popup.querySelector(".pm-close").addEventListener("click", function () { self.closePopup(); });
    this.placePopup();
  };
  ParkMap.prototype.closePopup = function () {
    this.popup.hidden = true;
    this._pp = null;
  };
  ParkMap.prototype.placePopup = function () {
    if (!this._pp || this.popup.hidden) return;
    var self = this;
    var place = function () {
      var r = self.vp.getBoundingClientRect();
      var px = self.tx + self._pp.x * self.s, py = self.ty + self._pp.y * self.s;
      var w = self.popup.offsetWidth, h = self.popup.offsetHeight;
      var left = Math.min(Math.max(8, px - w / 2), r.width - w - 8);
      var top = py - h - 38;
      if (top < 8) top = py + 12;
      self.popup.style.left = left + "px";
      self.popup.style.top = Math.min(top, r.height - h - 8) + "px";
    };
    // 拡大縮小のアニメーション後に位置を確定
    place();
    clearTimeout(this._pt);
    this._pt = setTimeout(place, 320);
  };

  window.ParkMap = ParkMap;
})();
