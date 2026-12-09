// 管理画面：園内イラストマップをクリックして施設の位置を設定
(function () {
  "use strict";
  var el = document.getElementById("picker-map");
  if (!el || !window.ParkMap) return;
  var fx = document.getElementById("f_map_x");
  var fy = document.getElementById("f_map_y");
  var W = +el.dataset.width, H = +el.dataset.height;
  var pin = null;
  var pm = new ParkMap(el, {
    image: el.dataset.image, width: W, height: H, label: "位置を選ぶ地図",
    onClick: function (p) {
      set(p.x, p.y);
      place(p.x, p.y);
    },
  });
  function set(x, y) {
    fx.value = Math.round(Math.min(W, Math.max(0, x)));
    fy.value = Math.round(Math.min(H, Math.max(0, y)));
    fx.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function place(x, y) {
    if (!pin) pin = pm.addPin(x, y, '<span class="map-pin" style="--c:#c0392b"><span>●</span></span>', "選択した位置");
    pin.style.left = x + "px";
    pin.style.top = y + "px";
  }
  function fromInputs() {
    var x = parseFloat(fx.value), y = parseFloat(fy.value);
    if (isFinite(x) && isFinite(y)) {
      place(x, y);
      return true;
    }
    return false;
  }
  if (fromInputs()) pm.centerOn(+fx.value, +fy.value, pm.fitScale() * 1.6, false);
  fx.addEventListener("change", fromInputs);
  fy.addEventListener("change", fromInputs);
  document.getElementById("clear-pos").addEventListener("click", function () {
    fx.value = "";
    fy.value = "";
    if (pin) {
      pin.remove();
      pin = null;
    }
    fx.dispatchEvent(new Event("input", { bubbles: true }));
  });
})();
