// 既存サイトのアニメーション・メニュー処理（全ページで動作するよう安全対策を追加）
(function ($) {
  "use strict";
  if (!$) return; // jQuery を読み込めなかった場合は演出なしで表示（site.css の .no-js）
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- メニュー（ハンバーガー） ----
  function closeNav() {
    $(".openbtn").removeClass("active").attr({ "aria-expanded": "false", "aria-label": "メニューを開く" });
    $("#g-nav").removeClass("panelactive").attr("hidden", true);
    $("#header,#container,#footer,.page-hero").removeClass("mainblur");
    $("body").removeClass("nav-open");
  }
  $(".openbtn").on("click", function () {
    var open = !$(this).hasClass("active");
    if (!open) return closeNav();
    $(this).addClass("active").attr({ "aria-expanded": "true", "aria-label": "メニューを閉じる" });
    $("#g-nav").removeAttr("hidden");
    // hidden解除の直後にクラスを付けてトランジションを有効にする
    window.requestAnimationFrame(function () {
      $("#g-nav").addClass("panelactive");
      BlurTextAnimeControl();
      $("#g-nav a").first().trigger("focus");
    });
    $("#header,#container,#footer,.page-hero").addClass("mainblur");
    $("body").addClass("nav-open");
  });
  $("#g-nav a").on("click", closeNav);
  $(document).on("keydown", function (e) {
    if (e.key === "Escape" && $(".openbtn").hasClass("active")) {
      closeNav();
      $(".openbtn").trigger("focus");
    }
  });

  // ---- ページトップボタン ----
  function setFadeElement() {
    var $pt = $("#page-top");
    if (!$pt.length) return;
    if ($(window).scrollTop() > 400) {
      $pt.removeClass("hide-btn DownMove").addClass("UpMove");
    } else if (!$pt.hasClass("hide-btn")) {
      $pt.removeClass("UpMove").addClass("DownMove");
    }
  }
  $("#page-top a").on("click", function () {
    $("body,html").animate({ scrollTop: 0 }, reduceMotion ? 0 : 500);
    $("#top").attr("tabindex", "-1").trigger("focus");
    return false;
  });

  // ---- 施設スライダー ----
  if ($.fn.slick && $(".slider").length) {
    $(".slider").slick({
      autoplay: !reduceMotion,
      autoplaySpeed: 4000,
      infinite: true,
      slidesToShow: 4,
      slidesToScroll: 4,
      prevArrow: '<button type="button" class="slick-prev" aria-label="前へ"></button>',
      nextArrow: '<button type="button" class="slick-next" aria-label="次へ"></button>',
      dots: true,
      responsive: [
        { breakpoint: 1200, settings: { slidesToShow: 3, slidesToScroll: 3 } },
        { breakpoint: 769, settings: { slidesToShow: 2, slidesToScroll: 2 } },
        { breakpoint: 426, settings: { slidesToShow: 1, slidesToScroll: 1 } },
      ],
    });
    // フォーカスやホバー中は自動再生を止める
    $(".slider").on("focusin mouseenter", function () { $(this).slick("slickPause"); });
  }

  function inView($el, offset) {
    return $(window).scrollTop() >= $el.offset().top - (offset || 0) - $(window).height();
  }

  function fadeAnime() {
    $(".fadeInTrigger").each(function () {
      if (inView($(this), 50)) $(this).addClass("fadeIn");
    });
    $(".zoomOutTrigger").each(function () {
      if (inView($(this), 0)) $(this).addClass("zoomOut");
    });
  }

  function slideAnime() {
    $(".leftAnime").each(function () {
      if (inView($(this), 50)) {
        $(this).addClass("slideAnimeLeftRight");
        $(this).children(".leftAnimeInner").addClass("slideAnimeRightLeft");
      }
    });
  }

  function GlowAnimeControl() {
    $(".glowAnime").each(function () {
      if (inView($(this), 50)) $(this).addClass("glow");
    });
  }

  function BlurTextAnimeControl() {
    $(".blurTrigger").each(function () {
      if (inView($(this), 50)) $(this).addClass("blur");
    });
  }

  function glowSplit() {
    $(".glowAnime").each(function () {
      var text = $(this).text();
      var $el = $(this).empty();
      text.split("").forEach(function (t, i) {
        if (t === " ") return $el.append(document.createTextNode(" "));
        $("<span>").text(t).css("animation-delay", i / 10 + "s").appendTo($el);
      });
    });
  }

  function runAll() {
    setFadeElement();
    fadeAnime();
    slideAnime();
    GlowAnimeControl();
    BlurTextAnimeControl();
  }

  $(window).on("scroll", function () {
    var scroll = $(window).scrollTop();
    if (!reduceMotion) {
      $("#header-img").css({
        transform: "scale(" + (100 + scroll / 10) / 100 + ")",
        top: -(scroll / 50) + "%",
      });
    }
    runAll();
  });

  if ($("#splash").length && !reduceMotion) {
    // トップページ：既存のローディング演出
    var started = false;
    var start = function () {
      if (started) return;
      started = true;
      $("#splash-logo").delay(800).fadeOut("slow");
      $("#splash").delay(1000).fadeOut("slow", function () {
        $("body").addClass("appear");
        glowSplit();
        GlowAnimeControl();
      });
      $(".splashbg1").on("animationend", runAll);
    };
    $(window).on("load", start);
    setTimeout(start, 2500); // 画像の読み込みが遅い場合でも表示する
  } else {
    $("#splash").hide();
    $("body").addClass("appear");
    glowSplit();
    runAll();
  }
})(window.jQuery);
