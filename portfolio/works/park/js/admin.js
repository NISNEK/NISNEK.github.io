// 管理画面の補助（メニュー開閉・画像プレビュー・未保存の警告）
(function () {
  "use strict";
  var btn = document.querySelector(".adm-menu-btn");
  var nav = document.getElementById("adm-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var file = document.getElementById("f_image_file");
  var preview = document.getElementById("img-preview");
  if (file && preview) {
    file.addEventListener("change", function () {
      var f = file.files && file.files[0];
      if (!f) {
        preview.hidden = true;
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        alert("画像のサイズは5MB以下にしてください。");
        file.value = "";
        preview.hidden = true;
        return;
      }
      preview.src = URL.createObjectURL(f);
      preview.hidden = false;
    });
  }

  // 編集中にページを離れようとしたら確認
  var form = document.querySelector(".edit-form");
  if (form) {
    var dirty = false;
    form.addEventListener("input", function () { dirty = true; });
    form.addEventListener("change", function () { dirty = true; });
    form.addEventListener("submit", function () { dirty = false; });
    window.addEventListener("beforeunload", function (e) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
  }

  var summary = document.getElementById("error-summary");
  if (summary) summary.focus();
})();
