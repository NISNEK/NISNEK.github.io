/* =========================================================
   FIELD SPEC — main.js
   ライブラリ不要。file:// で直接開いても動くよう、
   ES Modules ではなく通常のスクリプトで構成しています。
   ========================================================= */
(function () {
  'use strict';

  var D = window.FS_DATA;
  var SIZE = window.FS_IMG_SIZE || {};
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function storage(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) { return null; }
  }
  function lockScroll(on) { document.body.classList.toggle('is-locked', on); }
  var WORK_IMG = 'assets/img/works/';
  function imgSize(file) { return SIZE[file] || [1440, 900]; }
  function catLabel(id) {
    for (var i = 0; i < D.CATEGORIES.length; i++) if (D.CATEGORIES[i].id === id) return D.CATEGORIES[i].label;
    return id;
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  /* =========================================================
     Theme
     ========================================================= */
  var themeBtn = $('.theme-toggle');
  function syncThemeBtn() {
    var dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.setAttribute('aria-label', dark ? 'ライトモードに切り替え' : 'ダークモードに切り替え');
  }
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    storage('fs-theme', next);
    syncThemeBtn();
  });
  syncThemeBtn();

  /* =========================================================
     Mobile menu
     ========================================================= */
  var menuBtn = $('.menu-toggle');
  var nav = $('#global-nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    nav.classList.toggle('is-open', open);
    lockScroll(open);
    if (open) { var first = $('.nav__link', nav); if (first) first.focus(); }
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a') && nav.classList.contains('is-open')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia('(min-width: 900px)').addEventListener('change', function (m) { if (m.matches && nav.classList.contains('is-open')) setMenu(false); });

  /* =========================================================
     Scroll: header state / progress / to-top
     ========================================================= */
  var header = $('.header');
  var toTop = $('.to-top');
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    root.style.setProperty('--progress', p.toFixed(4));
    header.classList.toggle('is-scrolled', y > 24);
    var hide = y > 480 && y > lastY + 4 && !nav.classList.contains('is-open');
    if (hide) header.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 480) header.classList.remove('is-hidden');
    toTop.classList.toggle('is-visible', y > window.innerHeight * 0.8);
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  // フォーカス移動でヘッダーが隠れたままにならないように
  header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });

  toTop.addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    var logo = $('.logo'); if (logo) logo.focus({ preventScroll: true });
  });

  /* =========================================================
     Hero: dimension lines, viewport, clock, crosshair
     ========================================================= */
  var title = $('.hero__title');
  var dimW = $('.dim--w .dim__label');
  var dimH = $('.dim--h .dim__label');
  var vpEl = $('[data-viewport]');
  function measure() {
    var r = title.getBoundingClientRect();
    dimW.textContent = '幅 ' + Math.round(r.width) + 'px';
    dimH.textContent = '高さ ' + Math.round(r.height) + 'px';
    if (vpEl) vpEl.textContent = window.innerWidth + ' × ' + window.innerHeight + ' px';
  }
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(title);
  window.addEventListener('resize', measure);
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  var clock = $('.hero__clock');
  function tick() {
    try {
      var t = new Intl.DateTimeFormat('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Tokyo' }).format(new Date());
      clock.textContent = '日本時間 ' + t;
    } catch (e) { clock.textContent = ''; }
  }
  tick(); setInterval(tick, 30000);

  if (finePointer && !reduceMotion) {
    var ch = $('.crosshair');
    var chLabel = $('.crosshair__label');
    var hero = $('.hero');
    var px = 0, py = 0, raf = 0;
    function draw() {
      ch.style.setProperty('--cx', px + 'px');
      ch.style.setProperty('--cy', py + 'px');
      chLabel.textContent = 'x ' + px + ' / y ' + py;
      raf = 0;
    }
    hero.addEventListener('pointermove', function (e) {
      px = Math.round(e.clientX); py = Math.round(e.clientY);
      if (!raf) raf = requestAnimationFrame(draw);
    });
    hero.addEventListener('pointerenter', function () { ch.classList.add('is-on'); });
    hero.addEventListener('pointerleave', function () { ch.classList.remove('is-on'); });
  }

  /* =========================================================
     Timeline
     ========================================================= */
  $('#timeline').innerHTML = D.TIMELINE.map(function (t) {
    return '<li class="timeline__item reveal">' +
      '<p class="timeline__date">' + esc(t.date) + '</p>' +
      '<h4 class="timeline__title">' + esc(t.title) + '</h4>' +
      '<p class="timeline__body">' + esc(t.body) + '</p></li>';
  }).join('');

  /* =========================================================
     Works
     ========================================================= */
  var grid = $('#works-grid');
  var catsEl = $('#filter-cats');
  var techWrap = $('#filter-tech');
  var state = { cat: 'all', tech: null };

  function makurixArt(cls) {
    // MAKURIX のキービジュアル（バンクのついた競走路を線で表現したオリジナル SVG）
    var rings = '';
    for (var i = 0; i < 9; i++) {
      var rx = 300 - i * 22, ry = 120 - i * 9;
      rings += '<ellipse cx="400" cy="270" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="' + (i === 3 ? '#ff6b47' : 'rgba(236,232,223,' + (0.5 - i * 0.045).toFixed(2) + ')') + '" stroke-width="' + (i === 3 ? 2.5 : 1) + '"' + (i === 3 ? ' stroke-dasharray="14 10"' : '') + '/>';
    }
    var speed = '';
    for (var j = 0; j < 14; j++) {
      var y = 60 + j * 34, x = 40 + (j * 53) % 180;
      speed += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 90 + (j % 4) * 40) + '" y2="' + y + '" stroke="rgba(236,232,223,0.12)" stroke-width="1"/>';
    }
    return '<svg class="' + (cls || '') + '" viewBox="0 0 800 500" role="img" aria-label="MAKURIX：楕円の競走路を走るイメージのキービジュアル" preserveAspectRatio="xMidYMid slice">' +
      '<defs><radialGradient id="mkg" cx="50%" cy="55%" r="70%"><stop offset="0" stop-color="#2a1a17"/><stop offset="1" stop-color="#0d0d0f"/></radialGradient></defs>' +
      '<rect width="800" height="500" fill="url(#mkg)"/>' + speed + rings +
      '<g transform="translate(612 226)"><circle r="9" fill="#ff6b47"/><circle r="20" fill="none" stroke="#ff6b47" stroke-opacity=".4"/></g>' +
      '<path d="M612 226 C 560 180, 470 150, 400 150" fill="none" stroke="#ff6b47" stroke-width="2" stroke-linecap="round" opacity=".8"/>' +
      '<text x="48" y="452" fill="#ece8df" font-family="Instrument Serif, serif" font-size="64" font-style="italic">MAKURIX</text>' +
      '<text x="52" y="476" fill="rgba(236,232,223,.6)" font-family="JetBrains Mono, monospace" font-size="13" letter-spacing="2">3Dオンライン競輪レース／iOS</text>' +
      '<text x="752" y="60" text-anchor="end" fill="#ff6b47" font-family="JetBrains Mono, monospace" font-size="13" letter-spacing="2">1周目 / 4周</text>' +
      '</svg>';
  }

  function workCard(w) {
    var media;
    if (w.art === 'makurix') {
      media = makurixArt();
    } else {
      media = '<img src="' + WORK_IMG + w.id + '-cover-640.webp" srcset="' + WORK_IMG + w.id + '-cover-640.webp 640w, ' + WORK_IMG + w.id + '-cover-1200.webp 1200w" sizes="(min-width: 760px) 50vw, 100vw" width="1200" height="750" alt="' + esc(w.coverAlt || (w.title + 'のトップ画面')) + '" loading="lazy" decoding="async">';
    }
    var size = w.img.length ? imgSize(w.img[0]) : [800, 500];
    return '<li class="work' + (w.featured ? ' work--featured' : '') + '" data-id="' + w.id + '" data-cat="' + w.category + '">' +
      '<a class="work__link" href="#works/' + w.id + '" aria-label="' + esc(w.title + '（' + w.titleJa + '）の詳細を見る') + '">' +
        '<div class="work__media">' + media +
          '<span class="work__cat">' + esc(catLabel(w.category)) + '</span>' +
          '<span class="work__size" aria-hidden="true">' + size[0] + ' × ' + size[1] + '</span>' +
        '</div>' +
        '<div class="work__body">' +
          '<span class="work__no">' + w.no + '</span>' +
          '<h3 class="work__title">' + esc(w.title) + '<small>' + esc(w.titleJa) + '</small></h3>' +
          '<span class="work__year">' + esc(w.year) + '</span>' +
          '<p class="work__summary">' + esc(w.summary) + '</p>' +
          '<ul class="work__tags">' + w.stack.slice(0, 5).map(function (s) { return '<li class="tag">' + esc(s) + '</li>'; }).join('') + '</ul>' +
          '<span class="work__more">詳しく見る</span>' +
        '</div>' +
      '</a></li>';
  }

  grid.innerHTML = D.WORKS.map(workCard).join('');
  $('#works-total').textContent = D.WORKS.length;
  $$('[data-count="works"]').forEach(function (el) { el.textContent = D.WORKS.length; });

  function matches(w) {
    return (state.cat === 'all' || w.category === state.cat) &&
      (!state.tech || w.stack.indexOf(state.tech) !== -1);
  }

  function renderCats() {
    catsEl.innerHTML = D.CATEGORIES.map(function (c) {
      var n = D.WORKS.filter(function (w) {
        return (c.id === 'all' || w.category === c.id) && (!state.tech || w.stack.indexOf(state.tech) !== -1);
      }).length;
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (state.cat === c.id) + '">' +
        esc(c.label) + '<span class="chip__count">' + n + '</span></button>';
    }).join('');
  }

  function applyFilter(animate) {
    var shown = 0;
    D.WORKS.forEach(function (w) {
      var li = grid.querySelector('[data-id="' + w.id + '"]');
      var ok = matches(w);
      li.classList.toggle('is-hiding', !ok);
      li.classList.remove('is-enter');
      if (ok) {
        shown++;
        if (animate && !reduceMotion) { void li.offsetWidth; li.classList.add('is-enter'); li.style.animationDelay = (shown - 1) * 0.05 + 's'; }
        li.classList.add('is-in');
      }
    });
    $('#works-count').textContent = shown;
    $('#works-empty').hidden = shown !== 0;
    techWrap.hidden = !state.tech;
    if (state.tech) $('#filter-tech-name').textContent = state.tech;
    renderCats();
  }

  catsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]');
    if (!b) return;
    state.cat = b.getAttribute('data-cat');
    applyFilter(true);
    var again = catsEl.querySelector('[data-cat="' + state.cat + '"]');
    if (again) again.focus();
  });
  $('#filter-tech-clear').addEventListener('click', function () {
    state.tech = null;
    applyFilter(true);
    var cur = catsEl.querySelector('[aria-pressed="true"]'); if (cur) cur.focus();
  });
  applyFilter(false);

  /* =========================================================
     Work detail dialog (#works/<id> で直接開ける)
     ========================================================= */
  var dlg = $('#work-dialog');
  var dlgBody = $('#work-dialog-body');
  var current = null;
  var lastFocus = null;

  function findWork(id) {
    for (var i = 0; i < D.WORKS.length; i++) if (D.WORKS[i].id === id) return i;
    return -1;
  }

  function renderDetail(w, idx) {
    var prev = D.WORKS[(idx - 1 + D.WORKS.length) % D.WORKS.length];
    var next = D.WORKS[(idx + 1) % D.WORKS.length];
    var hero;
    if (w.art === 'makurix') {
      hero = '<div class="wd__hero" style="cursor:default">' + makurixArt() + '</div>';
    } else {
      var s0 = imgSize(w.img[0]);
      hero = '<button type="button" class="wd__hero" data-zoom="0" aria-label="' + esc(w.title) + 'の画面を拡大表示">' +
        '<img src="' + WORK_IMG + w.img[0] + '" width="' + s0[0] + '" height="' + s0[1] + '" alt="' + esc(w.title + 'の画面 1') + '">' +
        '<span class="zoom-hint" aria-hidden="true">クリックで拡大</span></button>';
    }
    var gallery = w.img.length > 1 ? '<section><h3 class="wd__h">画面</h3><div class="wd__gallery">' +
      w.img.map(function (f, i) {
        var s = imgSize(f), mobile = s[0] <= 800 && s[1] > s[0];
        return '<button type="button" class="wd__thumb' + (mobile ? ' is-mobile' : '') + '" data-zoom="' + i + '" aria-label="画面 ' + (i + 1) + ' を拡大表示">' +
          '<img src="' + WORK_IMG + f + '" width="' + s[0] + '" height="' + s[1] + '" alt="" loading="lazy" decoding="async"><span>' + (mobile ? 'スマホ ' : (w.category === 'game' ? '' : 'PC ')) + String(i + 1).padStart(2, '0') + '</span></button>';
      }).join('') + '</div></section>' : '';
    var demoUrl = w.demo ? esc(D.SITE.demoBase + w.demo) : '';
    // 見出しのすぐ下（いちばん目につく位置）と、スクロールしても見える上部バーの2か所に置く
    var demo = w.demo ? '<a class="btn btn--primary btn--demo" href="' + demoUrl + '" target="_blank" rel="noopener">ローカルのデモを開く<span class="btn__arrow" aria-hidden="true">↗</span></a>' : '';
    var demoBar = w.demo ? '<a class="wd__bar-demo" href="' + demoUrl + '" target="_blank" rel="noopener">デモを開く<span aria-hidden="true">↗</span></a>' : '';

    dlgBody.innerHTML =
      '<div class="wd">' +
        '<div class="wd__bar"><p class="wd__crumb">作品 / <b>' + w.no + '</b> ' + esc(w.title) + '</p>' + demoBar +
          '<button type="button" class="icon-btn" data-close aria-label="詳細を閉じる">×</button></div>' +
        '<header class="wd__head">' +
          '<p class="sec-head__no mono">' + w.no + ' / ' + esc(catLabel(w.category)) + '</p>' +
          '<h2 class="wd__title" id="wd-title">' + esc(w.title) + '<small>' + esc(w.titleJa) + '</small></h2>' +
          '<p class="wd__summary">' + esc(w.summary) + '</p>' +
          (demo ? '<div class="wd__actions">' + demo + '</div>' : '') +
        '</header>' + hero +
        '<div class="wd__cols">' +
          '<dl class="wd__meta">' +
            '<div><dt>制作年</dt><dd>' + esc(w.year) + '</dd></div>' +
            '<div><dt>担当</dt><dd>' + esc(w.role) + '</dd></div>' +
            (w.status ? '<div><dt>状況</dt><dd>' + esc(w.status) + '</dd></div>' : '') +
            '<div><dt>使用技術</dt><dd><ul class="work__tags">' + w.stack.map(function (s) { return '<li class="tag">' + esc(s) + '</li>'; }).join('') + '</ul></dd></div>' +
          '</dl>' +
          '<div class="wd__main">' +
            '<section><h3 class="wd__h">概要</h3><p>' + esc(w.overview) + '</p></section>' +
            '<section><h3 class="wd__h">主な機能</h3><ul class="wd__features">' + w.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></section>' +
            gallery +
            (w.note ? '<p class="wd__note">※ ' + esc(w.note) + '</p>' : '') +
          '</div>' +
        '</div>' +
        '<nav class="wd__nav" aria-label="ほかの作品">' +
          '<button type="button" data-goto="' + prev.id + '"><small>← 前の作品</small><strong>' + esc(prev.title) + '</strong></button>' +
          '<button type="button" data-goto="' + next.id + '"><small>次の作品 →</small><strong>' + esc(next.title) + '</strong></button>' +
        '</nav>' +
      '</div>';
  }

  function openWork(id, fromHash) {
    var idx = findWork(id);
    if (idx < 0) return;
    current = D.WORKS[idx];
    renderDetail(current, idx);
    if (!dlg.open) {
      lastFocus = document.activeElement;
      dlg.showModal();
      lockScroll(true);
    }
    dlg.scrollTop = 0;
    var closeBtn = dlg.querySelector('[data-close]'); if (closeBtn) closeBtn.focus();
    if (!fromHash && location.hash !== '#works/' + id) history.pushState(null, '', '#works/' + id);
    document.title = current.title + '｜川越 謙臣 ポートフォリオ';
  }

  var baseTitle = document.title;
  function closeWork(fromHash) {
    if (!dlg.open) return;
    dlg.close();
  }
  dlg.addEventListener('close', function () {
    lockScroll(false);
    document.title = baseTitle;
    if (/^#works\//.test(location.hash)) history.pushState(null, '', '#works');
    var card = current && grid.querySelector('[data-id="' + current.id + '"] .work__link');
    (card || lastFocus || document.body).focus({ preventScroll: true });
    current = null;
  });

  grid.addEventListener('click', function (e) {
    var a = e.target.closest('.work__link');
    if (!a) return;
    e.preventDefault();
    openWork(a.closest('.work').getAttribute('data-id'));
  });

  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { closeWork(); return; } // 背景クリック
    if (e.target.closest('[data-close]')) { closeWork(); return; }
    var go = e.target.closest('[data-goto]');
    if (go) { openWork(go.getAttribute('data-goto')); return; }
    var z = e.target.closest('[data-zoom]');
    if (z && current) openLightbox(current, Number(z.getAttribute('data-zoom')));
  });

  function routeFromHash() {
    var m = location.hash.match(/^#works\/([\w-]+)$/);
    if (m) openWork(m[1], true);
    else if (dlg.open) dlg.close();
  }
  window.addEventListener('popstate', routeFromHash);
  window.addEventListener('hashchange', routeFromHash);

  /* =========================================================
     Lightbox
     ========================================================= */
  var lb = $('#lightbox');
  var lbImg = $('#lightbox-img');
  var lbCap = $('#lightbox-cap');
  var lbState = { work: null, i: 0 };

  function showLb() {
    var w = lbState.work, f = w.img[lbState.i], s = w.sizes ? w.sizes[lbState.i] : imgSize(f);
    lbImg.src = (w.base || WORK_IMG) + f;
    lbImg.width = s[0]; lbImg.height = s[1];
    lbImg.alt = w.title + 'の画面 ' + (lbState.i + 1);
    lbImg.alt = w.alts ? w.alts[lbState.i] : lbImg.alt;
    lbCap.textContent = (w.caps ? w.caps[lbState.i] : w.title) + ' — ' + String(lbState.i + 1).padStart(2, '0') + ' / ' + String(w.img.length).padStart(2, '0');
    var multi = w.img.length > 1;
    $('[data-lb="prev"]', lb).hidden = !multi;
    $('[data-lb="next"]', lb).hidden = !multi;
  }
  function openLightbox(w, i) {
    if (!w.img.length) return;
    lbState.work = w; lbState.i = i;
    showLb();
    lb.showModal();
    $('[data-lb="close"]', lb).focus();
  }
  function stepLb(d) {
    var n = lbState.work.img.length;
    lbState.i = (lbState.i + d + n) % n;
    showLb();
  }
  lb.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lb]');
    if (b) {
      var a = b.getAttribute('data-lb');
      if (a === 'close') lb.close(); else stepLb(a === 'next' ? 1 : -1);
      return;
    }
    if (e.target === lb || e.target.classList.contains('lightbox__figure')) lb.close();
  });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') stepLb(1);
    if (e.key === 'ArrowLeft') stepLb(-1);
  });
  // スワイプ
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1);
    sx = null;
  });

  /* =========================================================
     Hobbies（写真つきの趣味。写真は画像拡大で表示）
     ========================================================= */
  var hobbyGallery = {
    title: '趣味', base: 'assets/img/about/',
    img: D.HOBBIES.map(function (h) { return h.img; }),
    sizes: D.HOBBIES.map(function () { return [720, 900]; }),
    alts: D.HOBBIES.map(function (h) { return h.alt; }),
    caps: D.HOBBIES.map(function (h) { return h.title + '｜' + h.text; })
  };
  var F = D.HOBBY_FEATURE;
  $('#hobby-coffee').innerHTML =
    '<p class="coffee__lead">' + esc(F.lead) + '</p>' +
    '<h4 class="coffee__title" id="coffee-title">' + esc(F.title) + '</h4>' +
    '<p class="coffee__text">' + esc(F.text) + '</p>' +
    '<dl class="coffee__facts">' + F.facts.map(function (f) { return '<div><dt>' + esc(f.k) + '</dt><dd>' + esc(f.v) + '</dd></div>'; }).join('') + '</dl>';
  $('#hobbies-grid').innerHTML = D.HOBBIES.map(function (h, i) {
    return '<li class="hobby' + (h.feature ? ' hobby--feature' : '') + '">' +
      '<button type="button" class="hobby__img" data-hobby="' + i + '" aria-label="' + esc(h.title + 'の写真を拡大表示') + '">' +
        '<img src="assets/img/about/' + h.img + '" width="720" height="900" alt="' + esc(h.alt) + '" loading="lazy" decoding="async">' +
        '<span class="hobby__no mono" aria-hidden="true">' + String(i + 1).padStart(2, '0') + '</span>' +
      '</button>' +
      '<div class="hobby__body">' +
        '<h4 class="hobby__title">' + esc(h.title) + '</h4>' +
        '<p class="hobby__text">' + esc(h.text) + '</p>' +
      '</div></li>';
  }).join('');
  $('#hobby-total').textContent = String(D.HOBBIES.length).padStart(2, '0');
  $('#hobbies-chips').innerHTML = D.HOBBY_TAGS.map(function (t) { return '<li class="tag tag--hobby">' + esc(t) + '</li>'; }).join('');
  $('#hobbies-grid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-hobby]');
    if (b) openLightbox(hobbyGallery, Number(b.getAttribute('data-hobby')));
  });
  // スマホの横スクロール位置を表示
  var hScroller = $('.hobbies__scroller');
  hScroller.addEventListener('scroll', function () {
    var cards = $$('.hobby', hScroller), x = hScroller.scrollLeft, idx = 0;
    cards.forEach(function (c, i) { if (c.offsetLeft - hScroller.offsetLeft <= x + 40) idx = i; });
    $('#hobby-pos').textContent = String(idx + 1).padStart(2, '0');
  }, { passive: true });

  /* =========================================================
     Skills（技術名から作品を絞り込み）
     ========================================================= */
  $('#skills-grid').innerHTML = D.SKILLS.map(function (g) {
    return '<section class="skill-group reveal"><div class="skill-group__head"><h3 class="skill-group__title">' + esc(g.ja) + '</h3></div><ul class="skill-list">' +
      g.items.map(function (s) {
        var used = s.tech ? D.WORKS.filter(function (w) { return w.stack.indexOf(s.tech) !== -1; }) : [];
        var inner = '<span class="skill__name">' + esc(s.name) + '</span><span class="skill__note">' + esc(s.note) + '</span>';
        if (used.length) {
          return '<li class="skill"><button type="button" class="skill__btn" data-tech="' + esc(s.tech) + '" aria-label="' + esc(s.name + 'を使った作品 ' + used.length + '件を表示') + '">' + inner +
            '<span class="skill__used">' + used.length + ' 作品</span></button></li>';
        }
        return '<li class="skill"><div class="skill__btn">' + inner + '<span class="skill__used">' + (s.tech ? '' : '実務経験') + '</span></div></li>';
      }).join('') + '</ul></section>';
  }).join('');

  $('#skills-grid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tech]');
    if (!b) return;
    state.tech = b.getAttribute('data-tech');
    state.cat = 'all';
    applyFilter(true);
    $('#works').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    setTimeout(function () { $('#filter-tech-clear').focus({ preventScroll: true }); }, reduceMotion ? 0 : 700);
  });

  /* =========================================================
     Reveal on scroll & scroll spy
     ========================================================= */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  var navLinks = $$('.nav__link');
  var nowNo = $('.header__now-no');
  var nowLabel = $('.header__now-label');
  function setCurrent(sec) {
    var id = sec ? sec.id : '';
    navLinks.forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    nowNo.textContent = sec ? sec.getAttribute('data-section') : '00';
    nowLabel.textContent = sec ? (SECTION_JA[id] || id) : 'トップ';
  }
  var SECTION_JA = { about: '自己紹介', works: '作品', skills: 'スキル', contact: 'お問い合わせ' };
  var sections = $$('[data-section]');
  if ('IntersectionObserver' in window) {
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var cur = null;
      sections.forEach(function (s) { if (visible[s.id]) cur = cur || s; });
      setCurrent(cur);
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* =========================================================
     Contact form
     ========================================================= */
  var form = $('#contact-form');
  var result = $('#form-result');
  var confirmBox = $('#form-confirm');
  var doneBox = $('#form-done');
  var errBox = $('#form-errors');
  var msg = $('#f-message');
  var count = $('#f-message-count span');
  var mailAddr = $('#mail-addr');

  mailAddr.textContent = D.SITE.email;
  mailAddr.href = 'mailto:' + D.SITE.email;
  $$('[data-mail-text]').forEach(function (el) { el.textContent = D.SITE.email; });

  $('#copy-mail').addEventListener('click', function () {
    var st = $('#copy-status');
    copyText(D.SITE.email).then(function () { st.textContent = 'メールアドレスをコピーしました。'; })
      .catch(function () { st.textContent = 'コピーできませんでした。アドレスを選択してコピーしてください。'; });
  });

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var rules = {
    name: function (v) { return v.trim() ? '' : 'お名前を入力してください。'; },
    email: function (v) {
      if (!v.trim()) return 'メールアドレスを入力してください。';
      return EMAIL_RE.test(v.trim()) ? '' : 'メールアドレスの形式で入力してください（例：name@example.com）。';
    },
    topic: function () { return form.querySelector('input[name="topic"]:checked') ? '' : 'ご用件を選択してください。'; },
    message: function (v) {
      var n = v.trim().length;
      if (!n) return '内容を入力してください。';
      if (n < 10) return '内容は10文字以上で入力してください（現在 ' + n + ' 文字）。';
      if (v.length > 1000) return '内容は1000文字以内で入力してください。';
      return '';
    }
  };
  var fieldIds = { name: 'f-name', email: 'f-email', topic: 'f-topic', message: 'f-message' };

  function validateField(name) {
    var input = form.elements[name];
    var value = input && input.value !== undefined ? input.value : '';
    var error = rules[name](value);
    var errEl = $('#' + fieldIds[name] + '-err');
    var field = errEl.closest('.field');
    errEl.textContent = error;
    field.classList.toggle('is-invalid', !!error);
    field.classList.toggle('is-valid', !error && name !== 'topic');
    var targets = name === 'topic' ? $$('input[name="topic"]', form) : [form.elements[name]];
    targets.forEach(function (t) { t.setAttribute('aria-invalid', String(!!error)); });
    return error;
  }

  // 入力済みの項目は入力中にも再チェック（未入力の段階では責めない）
  var touched = {};
  ['name', 'email', 'message'].forEach(function (n) {
    var el = form.elements[n];
    el.addEventListener('blur', function () { touched[n] = true; validateField(n); });
    el.addEventListener('input', function () { if (touched[n]) validateField(n); });
  });
  $$('input[name="topic"]', form).forEach(function (r) { r.addEventListener('change', function () { validateField('topic'); }); });
  msg.addEventListener('input', function () {
    count.textContent = msg.value.length;
    count.parentNode.classList.toggle('is-over', msg.value.length > 1000);
  });

  var LABELS = { name: 'お名前', company: '会社名', email: 'メール', topic: 'ご用件', message: '内容' };
  function values() {
    var t = form.querySelector('input[name="topic"]:checked');
    return {
      name: form.elements.name.value.trim(),
      company: form.elements.company.value.trim(),
      email: form.elements.email.value.trim(),
      topic: t ? t.value : '',
      message: form.elements.message.value.trim()
    };
  }
  function mailBody(v) {
    return 'お名前：' + v.name + '\n' + (v.company ? '会社名：' + v.company + '\n' : '') +
      'メール：' + v.email + '\nご用件：' + v.topic + '\n\n' + v.message + '\n';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var errors = [];
    Object.keys(rules).forEach(function (n) {
      touched[n] = true;
      var er = validateField(n);
      if (er) errors.push({ id: n === 'topic' ? form.querySelector('input[name="topic"]').id || '' : fieldIds[n], name: n, msg: er });
    });
    if (errors.length) {
      errBox.hidden = false;
      errBox.innerHTML = '<p><strong>' + errors.length + '件の項目を確認してください。</strong></p><ul>' +
        errors.map(function (er) { return '<li><a href="#' + (er.name === 'topic' ? 'f-topic-err' : fieldIds[er.name]) + '" data-focus="' + er.name + '">' + esc(er.msg) + '</a></li>'; }).join('') + '</ul>';
      errBox.focus();
      return;
    }
    errBox.hidden = true;
    var v = values();
    $('#confirm-list').innerHTML = ['name', 'company', 'email', 'topic', 'message'].filter(function (k) { return v[k]; }).map(function (k) {
      return '<div><dt>' + LABELS[k] + '</dt><dd>' + esc(v[k]) + '</dd></div>';
    }).join('');
    var subject = '【ポートフォリオより】' + v.topic + '（' + v.name + ' 様）';
    $('#form-send').href = 'mailto:' + D.SITE.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(mailBody(v));
    form.hidden = true;
    result.hidden = false;
    confirmBox.hidden = false;
    doneBox.hidden = true;
    result.focus();
  });

  errBox.addEventListener('click', function (e) {
    var a = e.target.closest('[data-focus]');
    if (!a) return;
    e.preventDefault();
    var n = a.getAttribute('data-focus');
    var el = n === 'topic' ? form.querySelector('input[name="topic"]') : form.elements[n];
    el.focus();
  });

  $('#form-back').addEventListener('click', function () {
    result.hidden = true; form.hidden = false;
    form.elements.name.focus();
  });
  $('#form-send').addEventListener('click', function () {
    // mailto を開いた後、完了表示に切り替える
    setTimeout(function () { confirmBox.hidden = true; doneBox.hidden = false; result.focus(); }, 300);
  });
  $('#copy-body').addEventListener('click', function () {
    var st = $('#copy-body-status');
    copyText(mailBody(values())).then(function () { st.textContent = '本文をコピーしました。'; })
      .catch(function () { st.textContent = 'コピーできませんでした。'; });
  });
  $('#form-reset').addEventListener('click', function () {
    form.reset();
    count.textContent = '0';
    touched = {};
    $$('.field', form).forEach(function (f) { f.classList.remove('is-invalid', 'is-valid'); });
    $$('.field__err', form).forEach(function (f) { f.textContent = ''; });
    $$('[aria-invalid]', form).forEach(function (f) { f.removeAttribute('aria-invalid'); });
    $('#copy-body-status').textContent = '';
    result.hidden = true; form.hidden = false;
    form.elements.name.focus();
  });

  /* =========================================================
     Start
     ========================================================= */
  requestAnimationFrame(function () { root.classList.add('is-ready'); });
  routeFromHash();

  // #works などで開いたとき、作品一覧などを描画し終えてから該当セクションへ移動し直す
  // （描画前にブラウザが移動すると、位置が上にずれるため）
  var initialHash = location.hash;
  function jumpToSection() {
    if (!/^#(about|works|skills|contact)$/.test(initialHash) || location.hash !== initialHash) return;
    var target = document.querySelector(initialHash);
    if (target) target.scrollIntoView({ behavior: 'auto' });
  }
  requestAnimationFrame(jumpToSection);
  window.addEventListener('load', jumpToSection);
})();
