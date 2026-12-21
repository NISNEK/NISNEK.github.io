/* 暮らしと珈琲 ハルノキ — サイトの動き（外部ライブラリなし） */
(function () {
  'use strict';

  document.documentElement.classList.add('js');
  /* HTML に書き込んである予備の内容（JS が動かない環境向け）を消してから描画する */
  document.querySelectorAll('[data-prerendered]').forEach(function (n) { n.textContent = ''; });

  var D = window.CAFE_DATA;
  var IMG = window.CAFE_IMAGES || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var WEEK = ['日', '月', '火', '水', '木', '金', '土'];

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') node.textContent = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k.indexOf('on') === 0) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return node;
  }

  function picture(key, opts) {
    var item = IMG[key] || {};
    opts = opts || {};
    return el('img', {
      'data-img': key,
      src: item.src,
      alt: opts.alt !== undefined ? opts.alt : (item.alt || ''),
      loading: opts.eager ? null : 'lazy',
      decoding: 'async',
      width: opts.w || 800,
      height: opts.h || 600
    });
  }

  function yen(n) { return '¥' + n.toLocaleString('ja-JP'); }

  /* ---------- 日付（東京時間） ---------- */
  function tokyoNow() {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var hour = o.hour === '24' ? 0 : +o.hour;
    return { date: o.year + '-' + o.month + '-' + o.day, minutes: hour * 60 + (+o.minute) };
  }
  function parseDate(s) { var a = s.split('-'); return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2])); }
  function fmtISO(d) { return d.toISOString().slice(0, 10); }
  function addDays(s, n) { var d = parseDate(s); d.setUTCDate(d.getUTCDate() + n); return fmtISO(d); }
  function dow(s) { return parseDate(s).getUTCDay(); }
  function jpDate(s, withWeek) {
    var d = parseDate(s);
    return (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日' + (withWeek === false ? '' : '（' + WEEK[d.getUTCDay()] + '）');
  }
  function dotDate(s) { return s.replace(/-/g, '.'); }
  function toMin(t) { var a = t.split(':'); return +a[0] * 60 + (+a[1]); }
  function fromMin(m) { return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }

  function scheduleFor(dateStr) {
    var sp = D.hours.special;
    if (Object.prototype.hasOwnProperty.call(sp, dateStr)) return sp[dateStr] ? Object.assign({ special: true }, sp[dateStr]) : null;
    return D.hours.weekly[dow(dateStr)];
  }
  function closedReason(dateStr) {
    if (Object.prototype.hasOwnProperty.call(D.hours.special, dateStr) && !D.hours.special[dateStr]) return '臨時休業日';
    if (!D.hours.weekly[dow(dateStr)]) return '定休日';
    return '';
  }
  function nextOpen(fromDate) {
    for (var i = 1; i <= 30; i++) {
      var d = addDays(fromDate, i), s = scheduleFor(d);
      if (s) return { date: d, s: s };
    }
    return null;
  }

  /* ---------- 店舗情報 ---------- */
  function fillShop() {
    var s = D.shop;
    $$('[data-shop]').forEach(function (n) { n.textContent = s[n.dataset.shop]; });
    $$('[data-shop-tel]').forEach(function (a) {
      a.href = 'tel:' + s.telLink;
      if (!a.classList.contains('btn')) a.textContent = s.tel;
    });
    var list = $('[data-access-list]');
    s.access.forEach(function (t) { list.appendChild(el('li', { text: t })); });

    var q = encodeURIComponent(s.mapQuery);
    $('[data-map-link]').href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    $('[data-map-embed]').src = 'https://maps.google.com/maps?q=' + q + '&z=16&hl=ja&output=embed';

    var icons = {
      Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor"/></svg>',
      X: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
      LINE: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C7 4 3 7.2 3 11.2c0 3.5 3.1 6.4 7.3 7l-.4 2.6c-.1.5.4.8.8.5l3.3-2.9C18.1 17.6 21 14.7 21 11.2 21 7.2 17 4 12 4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
    };
    var sns = $('[data-sns]');
    s.sns.forEach(function (n) {
      sns.appendChild(el('li', null, [el('a', { href: n.url, target: '_blank', rel: 'noopener', 'aria-label': n.name + '（新しいタブで開きます）', html: icons[n.name] || n.name })]));
    });
    $('[data-year]').textContent = new Date().getFullYear();
  }

  /* ---------- 営業状況・営業時間表 ---------- */
  function renderStatus() {
    var now = tokyoNow(), today = scheduleFor(now.date), text, open = false;
    if (today) {
      var o = toMin(today.open), c = toMin(today.close);
      if (now.minutes >= o && now.minutes < c) {
        open = true;
        var lo = c - D.hours.lastOrderMinutes;
        text = now.minutes >= lo
          ? 'ラストオーダーを過ぎました（' + fromMin(c) + '閉店）'
          : 'ただいま営業中　本日は' + fromMin(c) + 'まで';
      } else if (now.minutes < o) {
        text = '準備中　本日は' + fromMin(o) + 'から営業します';
      }
    }
    if (!text) {
      var nx = nextOpen(now.date);
      var head = today ? '本日の営業は終了しました' : '本日は' + (closedReason(now.date) || '休業日') + 'です';
      text = nx ? head + '。次の営業は' + jpDate(nx.date) + ' ' + fromMin(toMin(nx.s.open)) + 'から' : head;
    }
    $$('[data-status]').forEach(function (n) {
      n.classList.toggle('is-open', open);
      n.classList.toggle('is-closed', !open);
      $('.status__text', n).textContent = text;
    });
  }

  function renderHours() {
    var now = tokyoNow(), todayDow = dow(now.date);
    var tbody = $('[data-hours-table] tbody');
    tbody.innerHTML = '';
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      var h = D.hours.weekly[d], isToday = d === todayDow;
      var th = el('th', { scope: 'row' }, [WEEK[d] + '曜']);
      if (isToday) th.appendChild(el('span', { class: 'today-label', text: '今日' }));
      var td = h ? el('td', { text: fromMin(toMin(h.open)) + ' – ' + fromMin(toMin(h.close)) })
                 : el('td', { class: 'closed', text: '定休日' });
      tbody.appendChild(el('tr', { class: isToday ? 'is-today' : null, 'aria-current': isToday ? 'date' : null }, [th, td]));
    });

    // これから45日以内の特別営業・臨時休業
    var box = $('[data-hours-upcoming]'), items = [];
    Object.keys(D.hours.special).sort().forEach(function (k) {
      if (k < now.date || k > addDays(now.date, 45)) return;
      var v = D.hours.special[k];
      items.push(jpDate(k) + '　' + (v ? fromMin(toMin(v.open)) + ' – ' + fromMin(toMin(v.close)) + (v.note ? '（' + v.note + '）' : '') : '臨時休業'));
    });
    if (items.length) {
      box.appendChild(el('h4', { text: '近日の特別営業・休業' }));
      box.appendChild(el('ul', null, items.map(function (t) { return el('li', { text: t }); })));
    }
  }

  /* ---------- ダイアログ共通 ---------- */
  function openDialog(dlg) {
    if (!dlg.open) dlg.showModal();
    document.body.classList.add('has-modal');
  }
  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('close', function () {
      if (!$$('dialog').some(function (d) { return d.open; })) document.body.classList.remove('has-modal');
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg && !dlg.classList.contains('lightbox')) dlg.close();
      if (e.target.closest('[data-close]')) dlg.close();
    });
  });

  /* ---------- タブ（チップ）共通 ---------- */
  function buildTabs(container, cats, counts, onChange) {
    container.innerHTML = '';
    cats.forEach(function (c, i) {
      var b = el('button', {
        class: 'chip', type: 'button', role: 'tab',
        'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1', 'data-id': c.id
      }, [c.label, counts ? el('span', { class: 'chip__count', text: String(counts[c.id] || 0) }) : null]);
      container.appendChild(b);
    });
    function select(btn, focus) {
      $$('.chip', container).forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      if (focus) btn.focus();
      onChange(btn.dataset.id);
    }
    container.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (b) select(b);
    });
    container.addEventListener('keydown', function (e) {
      var tabs = $$('.chip', container), i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
    return { select: function (id) { var b = $('[data-id="' + id + '"]', container); if (b) select(b); } };
  }

  /* ---------- メニュー ---------- */
  var catLabel = {};
  D.menuCategories.forEach(function (c) { catLabel[c.id] = c.label; });
  var TEMP = { hot: 'HOT', ice: 'ICE', both: 'HOT / ICE' };
  var NUTS = ['アーモンド', 'くるみ', 'カシューナッツ', 'マカダミアナッツ', 'ピーナッツ'];

  function itemTags(m) {
    var tags = [];
    if (m.seasonal) tags.push(el('span', { class: 'tag tag--season', text: '季節限定' }));
    if (m.rec) tags.push(el('span', { class: 'tag tag--rec', text: 'おすすめ' }));
    if (m.decaf) tags.push(el('span', { class: 'tag tag--decaf', text: 'カフェインなし' }));
    if (m.note) tags.push(el('span', { class: 'tag', text: m.note }));
    if (m.temp) tags.push(el('span', { class: 'tag tag--temp', text: TEMP[m.temp] }));
    return tags;
  }

  // 写真のないメニューは、英語名を大きく置いた「札」で見せる
  function plate(m) {
    return el('span', { class: 'item__img item__img--plain', 'data-cat': m.cat, 'aria-hidden': 'true' }, [
      el('span', { class: 'plate__en', text: m.en }),
      el('span', { class: 'plate__mark', html: '<svg viewBox="0 0 32 32" width="22" height="22"><path d="M16 3c-5 4.5-8 9-8 13.5a8 8 0 0 0 16 0C24 12 21 7.5 16 3z" fill="currentColor"/></svg>' })
    ]);
  }

  function itemCard(m) {
    return el('button', { class: 'item', type: 'button', 'aria-haspopup': 'dialog', onclick: function () { openMenuDetail(m); } }, [
      m.img ? el('span', { class: 'item__img' }, [picture(m.img, { alt: '' })]) : plate(m),
      el('span', { class: 'item__row' }, [
        el('span', { class: 'item__name', text: m.name }),
        el('span', { class: 'item__price', text: yen(m.price) })
      ]),
      el('span', { class: 'item__desc', text: m.desc }),
      el('span', { class: 'item__tags' }, itemTags(m))
    ]);
  }

  var md = $('#menu-dialog');
  function openMenuDetail(m) {
    var img = $('[data-md-img]', md), item = IMG[m.img] || {};
    $('.modal__inner', md).classList.toggle('modal__inner--noimg', !m.img);
    img.hidden = !m.img;
    if (m.img) { img.dataset.img = m.img; delete img.dataset.fallback; img.src = item.src; img.alt = item.alt || m.name; }
    var meta = $('[data-md-meta]', md); meta.innerHTML = '';
    meta.appendChild(document.createTextNode(catLabel[m.cat]));
    itemTags(m).forEach(function (t) { meta.appendChild(t); });
    $('[data-md-title]', md).textContent = m.name;
    $('[data-md-en]', md).textContent = m.en;
    $('[data-md-price]', md).textContent = yen(m.price) + '（税込）';
    $('[data-md-desc]', md).textContent = m.desc;
    $('[data-md-detail]', md).textContent = m.detail;
    $('[data-md-allergens]', md).textContent = m.allergens.length ? m.allergens.join('、') : '特定原材料の使用なし';
    $('[data-md-takeout]', md).textContent = m.takeout ? 'できます' : '店内のみ';
    // 豆を売っているメニューなら、ショップへの導線を出す
    var body = $('.modal__body', md), old = $('[data-md-shop]', body);
    if (old) old.remove();
    var product = D.products.filter(function (p) { return p.menuId === m.id; })[0];
    if (product) {
      body.appendChild(el('p', { 'data-md-shop': '', style: 'margin-top:20px' }, [
        el('button', { class: 'btn btn--outline btn--small', type: 'button', onclick: function () { md.close(); openProduct(product); } }, ['この豆を買う（' + yen(product.variants[0].price) + '〜）'])
      ]));
    }
    openDialog(md);
  }

  var menuApi = {};
  function initMenu() {
    var grid = $('[data-menu-grid]'), listWrap = $('[data-menu-list]'), count = $('[data-menu-count]'), empty = $('[data-menu-empty]');
    var state = { cat: 'all', q: '', sort: 'default', view: 'grid', flags: {}, exclude: {} };
    var counts = { all: D.menu.length };
    D.menu.forEach(function (m) { counts[m.cat] = (counts[m.cat] || 0) + 1; });
    $('[data-menu-total]').textContent = D.menu.length;

    // アレルギーの除外チェック
    var alBox = $('[data-allergen-filters]');
    D.allergenFilters.forEach(function (a) {
      alBox.appendChild(el('label', { class: 'check' }, [el('input', { type: 'checkbox', 'data-menu-exclude': a }), el('span', { text: a + 'を除く' })]));
    });

    function hasAllergen(m, a) {
      if (a === 'ナッツ類') return m.allergens.some(function (x) { return NUTS.indexOf(x) >= 0; });
      return m.allergens.indexOf(a) >= 0;
    }
    function norm(s) { return s.toLowerCase().replace(/[ぁ-ん]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); }); }

    function filtered() {
      var q = norm(state.q.trim());
      var list = D.menu.filter(function (m) {
        if (state.cat !== 'all' && m.cat !== state.cat) return false;
        if (state.flags.rec && !m.rec) return false;
        if (state.flags.takeout && !m.takeout) return false;
        if (state.flags.decaf && !m.decaf) return false;
        if (state.flags.ice && !(m.temp === 'ice' || m.temp === 'both')) return false;
        for (var a in state.exclude) if (state.exclude[a] && hasAllergen(m, a)) return false;
        if (q && norm(m.name + m.en + m.desc + m.detail).indexOf(q) < 0) return false;
        return true;
      });
      if (state.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
      if (state.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
      return list;
    }

    function render() {
      var list = filtered();
      grid.innerHTML = ''; listWrap.innerHTML = '';
      if (state.view === 'grid') {
        list.forEach(function (m) { grid.appendChild(el('li', null, [itemCard(m)])); });
      } else {
        // 一覧表：カテゴリごとに値段表として並べる
        D.menuCategories.forEach(function (c) {
          if (c.id === 'all') return;
          var rows = list.filter(function (m) { return m.cat === c.id; });
          if (!rows.length) return;
          listWrap.appendChild(el('section', { class: 'menu-table' }, [
            el('h3', { text: c.label }),
            el('ul', null, rows.map(function (m) {
              return el('li', null, [el('button', { type: 'button', 'aria-haspopup': 'dialog', onclick: function () { openMenuDetail(m); } }, [
                el('span', { class: 'n', text: m.name }),
                m.temp ? el('span', { class: 'm', text: TEMP[m.temp] }) : null,
                m.decaf ? el('span', { class: 'm', text: 'カフェインなし' }) : null,
                el('span', { class: 'p', text: yen(m.price) })
              ])]);
            }))
          ]));
        });
      }
      grid.hidden = state.view !== 'grid' || !list.length;
      listWrap.hidden = state.view !== 'list' || !list.length;
      count.textContent = list.length + '品を表示中';
      empty.hidden = list.length > 0;
      var n = Object.keys(state.flags).filter(function (k) { return state.flags[k]; }).length +
              Object.keys(state.exclude).filter(function (k) { return state.exclude[k]; }).length;
      $('[data-filter-count]').textContent = n ? n + '件' : '';
    }

    var tabs = buildTabs($('[data-menu-tabs]'), D.menuCategories, counts, function (id) { state.cat = id; render(); });
    $$('[data-menu-flag]').forEach(function (cb) { cb.addEventListener('change', function () { state.flags[cb.dataset.menuFlag] = cb.checked; render(); }); });
    $$('[data-menu-exclude]').forEach(function (cb) { cb.addEventListener('change', function () { state.exclude[cb.dataset.menuExclude] = cb.checked; render(); }); });
    var search = $('[data-menu-search]'), t;
    search.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { state.q = search.value; render(); }, 150); });
    $('[data-menu-sort]').addEventListener('change', function (e) { state.sort = e.target.value; render(); });
    $$('[data-menu-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.view = b.dataset.menuView;
        $$('[data-menu-view]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        render();
      });
    });
    $$('[data-menu-clear]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.flags = {}; state.exclude = {}; state.q = ''; search.value = '';
        $$('[data-menu-flag], [data-menu-exclude]').forEach(function (cb) { cb.checked = false; });
        tabs.select('all');
      });
    });
    render();
    menuApi.selectCat = tabs.select;

    // ホーム：おすすめ
    var rec = $('[data-recommend]');
    D.menu.filter(function (m) { return m.rec && !m.seasonal && m.img; }).slice(0, 4)
      .forEach(function (m) { rec.appendChild(el('li', null, [itemCard(m)])); });

    // ホーム：季節限定
    var sea = $('[data-seasonal]');
    D.menu.filter(function (m) { return m.seasonal; }).forEach(function (m) {
      sea.appendChild(el('li', null, [el('button', { class: 'seasonal__item', type: 'button', 'aria-haspopup': 'dialog', onclick: function () { openMenuDetail(m); } }, [
        el('span', { class: 'name', text: m.name }), el('span', { class: 'leader', 'aria-hidden': 'true' }), el('span', { class: 'price', text: yen(m.price) })
      ])]));
    });
    sea.parentNode.appendChild(el('p', { style: 'margin-top:24px' }, [
      el('a', { class: 'btn btn--ghost-light', href: '#menu', onclick: function () { tabs.select('seasonal'); } }, ['季節限定メニューをすべて見る'])
    ]));
  }

  /* ---------- 味わいの表示（豆） ---------- */
  var TASTE = [['acidity', '酸味'], ['sweetness', '甘み'], ['bitterness', '苦味'], ['body', 'コク'], ['aroma', '香り']];
  var ROAST = ['', '浅煎り', '中浅煎り', '中深煎り', '深煎り寄り', '深煎り'];
  function tasteChart(p) {
    return el('dl', { class: 'taste', 'aria-label': '味わいの目安（5段階）' }, TASTE.map(function (t) {
      var v = p.profile[t[0]], bars = [];
      for (var i = 1; i <= 5; i++) bars.push(el('i', { class: i <= v ? 'on' : null }));
      return el('div', null, [el('dt', { text: t[1] }), el('dd', { 'aria-label': t[1] + ' ' + v + ' / 5' }, bars)]);
    }));
  }
  function roastScale(r) {
    var dots = [];
    for (var i = 1; i <= 5; i++) dots.push(el('li', { class: i <= r ? 'on' : null }));
    return el('div', { class: 'roast-scale' }, [el('span', { text: '焙煎度' }), el('ol', { 'aria-label': ROAST[r] }, dots), el('span', { text: ROAST[r] })]);
  }

  /* ---------- ショップとカート ---------- */
  var CART_KEY = 'harunoki-cart-v1';
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]') || []; } catch (e) { cart = []; }
  var productById = {};
  D.products.forEach(function (p) { productById[p.id] = p; });
  cart = cart.filter(function (l) { return productById[l.id] && productById[l.id].variants[l.v]; });

  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* 保存できない環境ではページを開いている間だけ保持 */ } }
  function linePrice(l) { return productById[l.id].variants[l.v].price * l.qty; }
  function subtotal() { return cart.reduce(function (s, l) { return s + linePrice(l); }, 0); }
  function itemCount() { return cart.reduce(function (s, l) { return s + l.qty; }, 0); }
  function shippingFee(method) {
    if (method === 'pickup' || !cart.length) return 0;
    return subtotal() >= D.shipping.freeOver ? 0 : D.shipping.fee;
  }

  var toastEl = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
  document.body.appendChild(toastEl);
  var toastTimer;
  function toast(msg, action) {
    toastEl.innerHTML = '';
    toastEl.appendChild(el('span', { text: msg }));
    if (action) toastEl.appendChild(el('button', { type: 'button', text: action.label, onclick: action.fn }));
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-shown'); }, 3200);
  }

  function addToCart(id, v, grind, qty) {
    var hit = cart.filter(function (l) { return l.id === id && l.v === v && (l.grind || '') === (grind || ''); })[0];
    if (hit) hit.qty = Math.min(99, hit.qty + qty);
    else cart.push({ id: id, v: v, grind: grind || '', qty: qty });
    saveCart(); renderCart();
    var btn = $('[data-cart-open]');
    btn.classList.remove('is-bumped'); void btn.offsetWidth; btn.classList.add('is-bumped');
    toast(productById[id].name + 'をカートに入れました', { label: 'カートを見る', fn: openCart });
  }

  function productImg(p, cls) {
    return p.img ? picture(p.img, { alt: '' }) : el('span', { class: cls || 'line__plain' });
  }

  function variantSelect(p, onChange) {
    var s = el('select', { 'aria-label': p.name + 'の種類・量' });
    p.variants.forEach(function (v, i) { s.appendChild(el('option', { value: i, text: v.label + '　' + yen(v.price) })); });
    if (onChange) s.addEventListener('change', onChange);
    return s;
  }

  function productCard(p) {
    var price = el('span', { class: 'product__price', text: yen(p.variants[0].price) });
    var sel = variantSelect(p, function () { price.textContent = yen(p.variants[+sel.value].price); });
    var children = [
      el('button', { class: 'product__open', type: 'button', 'aria-haspopup': 'dialog', onclick: function () { openProduct(p, +sel.value); } }, [
        el('span', { class: 'product__img' }, [
          productImg(p),
          p.badge ? el('span', { class: 'tag tag--rec product__badge', text: p.badge }) : null,
          p.roast ? el('span', { class: 'product__roast', text: ROAST[p.roast] }) : null
        ]),
        el('span', { class: 'product__name', text: p.name }),
        p.origin ? el('span', { class: 'product__origin', text: p.origin }) : null,
        p.notes ? el('span', { class: 'product__notes', text: p.notes.join('・') }) : null
      ]),
      el('div', { class: 'product__buy' }, [
        p.variants.length > 1 ? sel : el('span', { class: 'product__origin', style: 'display:block', text: p.variants[0].label }),
        price,
        el('button', { class: 'btn btn--green btn--small', type: 'button', onclick: function () {
          // 豆は挽き目を選ぶ必要があるので詳細を開く
          if (p.cat === 'beans') openProduct(p, +sel.value);
          else addToCart(p.id, +sel.value, '', 1);
        } }, [p.cat === 'beans' ? '挽き目を選ぶ' : 'カートに入れる'])
      ])
    ];
    return el('article', { class: 'product' }, children);
  }

  var pd = $('#product-dialog');
  function openProduct(p, vIndex) {
    var img = $('[data-pd-img]', pd), item = IMG[p.img] || {};
    $('.modal__inner', pd).classList.toggle('modal__inner--noimg', !p.img);
    img.hidden = !p.img;
    if (p.img) { img.dataset.img = p.img; delete img.dataset.fallback; img.src = item.src; img.alt = item.alt || p.name; }
    var body = $('[data-pd-body]', pd); body.innerHTML = '';
    var qty = 1, v = vIndex || 0;
    var total = el('strong', { text: yen(p.variants[v].price) });
    var qtyOut = el('span', { 'aria-live': 'polite', text: '1' });
    function upd() { total.textContent = yen(p.variants[v].price * qty); qtyOut.textContent = qty; }
    var sel = variantSelect(p, function () { v = +sel.value; upd(); }); sel.value = v;
    var grindSel = null;
    if (p.cat === 'beans') {
      grindSel = el('select', null, D.grindOptions.map(function (g) { return el('option', { value: g, text: g }); }));
      grindSel.value = '中細挽き（ハンドドリップ）';
    }
    body.appendChild(el('p', { class: 'modal__meta' }, [p.badge ? el('span', { class: 'tag tag--rec', text: p.badge }) : null, p.decaf ? el('span', { class: 'tag tag--decaf', text: 'カフェインレス' }) : null]));
    body.appendChild(el('h2', { class: 'modal__title', id: 'product-dialog-title', text: p.name }));
    if (p.origin) body.appendChild(el('p', { class: 'pd__origin', text: p.origin }));
    if (p.roast) body.appendChild(roastScale(p.roast));
    body.appendChild(el('p', { text: p.desc }));
    if (p.notes) body.appendChild(el('p', { class: 'result__notes' }, p.notes.map(function (n) { return el('span', { class: 'tag', text: n }); })));
    if (p.profile) body.appendChild(tasteChart(p));
    body.appendChild(el('div', { class: 'pd__form' }, [
      p.variants.length > 1 ? el('label', null, [el('span', { text: p.cat === 'beans' ? '量' : '種類' }), sel]) : null,
      grindSel ? el('label', null, [el('span', { text: '挽き目' }), grindSel]) : null,
      el('div', { class: 'pd__total' }, [
        el('div', { class: 'qty', role: 'group', 'aria-label': '数量' }, [
          el('button', { type: 'button', 'aria-label': '1つ減らす', onclick: function () { qty = Math.max(1, qty - 1); upd(); } }, ['−']),
          qtyOut,
          el('button', { type: 'button', 'aria-label': '1つ増やす', onclick: function () { qty = Math.min(20, qty + 1); upd(); } }, ['＋'])
        ]),
        total
      ]),
      el('button', { class: 'btn btn--green btn--block', type: 'button', onclick: function () {
        addToCart(p.id, v, grindSel ? grindSel.value : '', qty); pd.close();
      } }, ['カートに入れる'])
    ]));
    if (p.menuId) {
      var m = D.menu.filter(function (x) { return x.id === p.menuId; })[0];
      if (m) body.appendChild(el('p', { class: 'result__also' }, ['店では「' + m.name + '」として ' + yen(m.price) + ' で飲めます。']));
    }
    openDialog(pd);
  }

  var cartEl = $('#cart'), lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    cartEl.removeAttribute('inert'); cartEl.setAttribute('aria-hidden', 'false');
    cartEl.classList.add('is-open'); document.body.classList.add('has-modal');
    setTimeout(function () { $('.cart__close', cartEl).focus(); }, 50);
  }
  function closeCart() {
    cartEl.classList.remove('is-open'); cartEl.setAttribute('aria-hidden', 'true'); cartEl.setAttribute('inert', '');
    if (!$$('dialog').some(function (d) { return d.open; })) document.body.classList.remove('has-modal');
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-cart-open]').forEach(function (b) { b.addEventListener('click', openCart); });
  $$('[data-cart-close]').forEach(function (b) { b.addEventListener('click', closeCart); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cartEl.classList.contains('is-open')) closeCart(); });
  cartEl.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = $$('button, a[href], select, input', $('.cart__panel', cartEl)).filter(function (x) { return !x.disabled; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  function renderCart() {
    var n = itemCount(), countEl = $('[data-cart-count]');
    countEl.textContent = n; countEl.hidden = !n;
    $('[data-cart-open]').setAttribute('aria-label', 'カートを開く（' + n + '点）');
    var body = $('[data-cart-body]'), foot = $('[data-cart-foot]');
    body.innerHTML = ''; foot.innerHTML = '';
    if (!cart.length) {
      body.appendChild(el('div', { class: 'cart__empty' }, [
        el('p', { text: 'カートは空です。' }),
        el('a', { class: 'btn btn--outline', href: '#shop', onclick: closeCart }, ['豆と道具を見る'])
      ]));
      return;
    }
    cart.forEach(function (l, i) {
      var p = productById[l.id], v = p.variants[l.v];
      body.appendChild(el('div', { class: 'line' }, [
        productImg(p),
        el('div', null, [
          el('p', { class: 'line__name', text: p.name }),
          el('p', { class: 'line__opt', text: v.label + (l.grind ? '／' + l.grind : '') }),
          el('div', { class: 'line__row' }, [
            el('div', { class: 'qty', role: 'group', 'aria-label': p.name + 'の数量' }, [
              el('button', { type: 'button', 'aria-label': '1つ減らす', onclick: function () { if (l.qty > 1) { l.qty--; } else { cart.splice(i, 1); } saveCart(); renderCart(); } }, ['−']),
              el('span', { text: String(l.qty) }),
              el('button', { type: 'button', 'aria-label': '1つ増やす', onclick: function () { l.qty = Math.min(99, l.qty + 1); saveCart(); renderCart(); } }, ['＋'])
            ]),
            el('button', { class: 'line__remove', type: 'button', onclick: function () { cart.splice(i, 1); saveCart(); renderCart(); toast(p.name + 'を削除しました'); } }, ['削除'])
          ])
        ]),
        el('p', { class: 'line__price', text: yen(linePrice(l)) })
      ]));
    });
    var sub = subtotal(), left = D.shipping.freeOver - sub;
    foot.appendChild(el('div', { class: 'free-meter' }, [
      left > 0 ? 'あと' + yen(left) + 'で送料無料（配送の場合）' : '送料無料でお届けします',
      el('div', { class: 'free-meter__bar' }, [el('i', { style: 'width:' + Math.min(100, sub / D.shipping.freeOver * 100) + '%' })])
    ]));
    foot.appendChild(el('dl', { class: 'totals' }, [
      el('div', null, [el('dt', { text: '小計' }), el('dd', { text: yen(sub) })]),
      el('div', null, [el('dt', { text: '送料（配送の場合）' }), el('dd', { text: shippingFee('delivery') ? yen(shippingFee('delivery')) : '無料' })])
    ]));
    foot.appendChild(el('button', { class: 'btn btn--brass btn--block', type: 'button', onclick: function () { closeCart(); openCheckout(); } }, ['注文手続きへ進む']));
  }

  function initShop() {
    var grid = $('[data-shop-grid]');
    $('[data-shipping-note]').textContent = '送料は全国一律' + yen(D.shipping.fee) + '、' + yen(D.shipping.freeOver) + '以上で無料。';
    var counts = { all: D.products.length };
    D.products.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    function render(cat) {
      grid.innerHTML = '';
      D.products.filter(function (p) { return cat === 'all' || p.cat === cat; })
        .forEach(function (p) { grid.appendChild(el('li', null, [productCard(p)])); });
    }
    var tabs = buildTabs($('[data-shop-tabs]'), D.shopCategories, counts, render);
    render('all');
    $$('[data-shop-jump]').forEach(function (a) { a.addEventListener('click', function () { tabs.select(a.dataset.shopJump); }); });
    renderCart();
  }

  /* ---------- コーヒー診断 ---------- */
  function initFinder() {
    var box = $('[data-finder]'), answers = [];
    function score() {
      var w = { acidity: 0, sweetness: 0, bitterness: 0, body: 0, aroma: 0, decaf: 0 };
      answers.forEach(function (a, i) {
        var o = D.quiz[i].options[a].w;
        for (var k in o) w[k] += o[k];
      });
      var beans = D.products.filter(function (p) { return p.cat === 'beans'; });
      var ranked = beans.map(function (p) {
        var s = 0;
        TASTE.forEach(function (t) { s += w[t[0]] * p.profile[t[0]]; });
        // 苦味を選ばなかった人に深煎りが出すぎないよう、選ばなかった軸は少し引く
        if (!w.bitterness) s -= p.profile.bitterness * 1.2;
        if (!w.acidity) s -= p.profile.acidity * 1.2;
        if (w.decaf) s += p.decaf ? 40 : 0; else if (p.decaf) s -= 4;
        return { p: p, s: s };
      }).sort(function (a, b) { return b.s - a.s; });
      return ranked;
    }
    function progress(n) {
      var bar = el('div', { class: 'finder__progress', 'aria-hidden': 'true' });
      for (var i = 0; i < D.quiz.length; i++) bar.appendChild(el('span', { class: i < n ? 'is-on' : null }));
      return bar;
    }
    function ask() {
      var i = answers.length, q = D.quiz[i];
      box.innerHTML = '';
      box.appendChild(progress(i));
      box.appendChild(el('p', { class: 'finder__step', text: '質問 ' + (i + 1) + ' / ' + D.quiz.length }));
      var h = el('h3', { class: 'finder__q', tabindex: '-1', text: q.q });
      box.appendChild(h);
      box.appendChild(el('div', { class: 'finder__opts' }, q.options.map(function (o, j) {
        return el('button', { class: 'finder__opt', type: 'button', onclick: function () {
          answers.push(j);
          if (answers.length < D.quiz.length) ask(); else result();
        } }, [el('strong', { text: o.label }), o.hint ? el('span', { text: o.hint }) : null]);
      })));
      if (i > 0) box.appendChild(el('button', { class: 'text-button finder__back', type: 'button', onclick: function () { answers.pop(); ask(); } }, ['ひとつ前の質問に戻る']));
      if (box.dataset.started) h.focus({ preventScroll: true });
      box.dataset.started = '1';
    }
    function result() {
      var ranked = score(), best = ranked[0].p, second = ranked[1].p;
      var drink = D.menu.filter(function (m) { return m.id === best.menuId; })[0];
      var milk = D.quiz[1].options[answers[1]].label === 'ミルクを入れる';
      box.innerHTML = '';
      box.appendChild(progress(D.quiz.length));
      box.appendChild(el('p', { class: 'result__label', text: 'あなたへのおすすめ' }));
      var h = el('h3', { class: 'result__name', tabindex: '-1', text: best.name });
      box.appendChild(h);
      box.appendChild(roastScale(best.roast));
      box.appendChild(el('div', { class: 'result__body' }, [
        el('div', null, [
          el('p', { text: best.desc }),
          el('p', { class: 'result__notes' }, best.notes.map(function (n) { return el('span', { class: 'tag', text: n }); })),
          milk ? el('p', { class: 'result__also', text: 'ミルクを入れるなら、豆を少し多め（＋2g）にすると味がぼやけません。' }) : null
        ]),
        tasteChart(best)
      ]));
      box.appendChild(el('div', { class: 'result__actions' }, [
        el('button', { class: 'btn btn--green', type: 'button', onclick: function () { openProduct(best); } }, ['この豆を買う（' + yen(best.variants[0].price) + '〜）']),
        drink ? el('button', { class: 'btn btn--outline', type: 'button', onclick: function () { openMenuDetail(drink); } }, ['店で飲む（' + yen(drink.price) + '）']) : null
      ]));
      box.appendChild(el('p', { class: 'result__also' }, [
        '次に近いのは ',
        el('button', { type: 'button', onclick: function () { openProduct(second); } }, [second.name]),
        ' です。　',
        el('button', { type: 'button', onclick: function () { answers = []; ask(); } }, ['もう一度診断する'])
      ]));
      h.focus({ preventScroll: true });
    }
    ask();
  }

  /* ---------- おうちで淹れる（計算とタイマー） ---------- */
  function initBrew() {
    var B = D.brew, st = { cups: 2, strength: 'regular', bean: 'b-harunoki' };
    var cupsBox = $('[data-brew-cups]'), strBox = $('[data-brew-strength]'), beanSel = $('[data-brew-bean]');
    var recipe = $('[data-brew-recipe]'), stepsEl = $('[data-brew-steps]'), timeEl = $('[data-brew-time]'), pourEl = $('[data-brew-pour]');
    var bar = $('[data-dial-bar]'), startBtn = $('[data-brew-start]'), CIRC = 553;
    var timer = null, elapsed = 0, steps = [];

    function seg(box, items, key) {
      box.innerHTML = '';
      items.forEach(function (it) {
        box.appendChild(el('button', { type: 'button', 'aria-pressed': String(st[key] === it.id), onclick: function () {
          st[key] = it.id; $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
          this.setAttribute('aria-pressed', 'true'); calc();
        } }, [it.label]));
      });
    }
    seg(cupsBox, [1, 2, 3, 4].map(function (n) { return { id: n, label: n + '杯' }; }), 'cups');
    seg(strBox, B.strengths, 'strength');
    D.products.filter(function (p) { return p.cat === 'beans'; }).forEach(function (p) {
      beanSel.appendChild(el('option', { value: p.id, text: p.name + '（' + ROAST[p.roast] + '）' }));
    });
    beanSel.addEventListener('change', function () { st.bean = beanSel.value; calc(); });

    function fmt(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

    function calc() {
      stop(); elapsed = 0;
      var ratio = B.strengths.filter(function (s) { return s.id === st.strength; })[0].ratio;
      var water = B.cupMl * st.cups + 20 * st.cups;          // 粉が吸う分を足す
      var beans = Math.round(water / ratio);
      var g = B.roastGuide[productById[st.bean].roast];
      var bloom = beans * 2;
      steps = [
        { t: 0, to: bloom, label: '蒸らし：' + bloom + 'gまで注いで待つ' },
        { t: 30, to: Math.round(water * 0.45), label: '1投目：中心から「の」の字に' },
        { t: 60, to: Math.round(water * 0.75), label: '2投目：粉の山を崩さないように' },
        { t: 90, to: water, label: '3投目：' + water + 'gまで注ぐ' },
        { t: 150, to: water, label: '落としきってドリッパーを外す' }
      ];
      recipe.innerHTML = '';
      [['豆', beans, 'g'], ['お湯', water, 'ml'], ['温度', g.temp, '℃'], ['挽き目', g.grind, '']].forEach(function (r) {
        recipe.appendChild(el('div', null, [el('dt', { text: r[0] }), el('dd', null, [String(r[1]), r[2] ? el('small', { text: r[2] }) : null])]));
      });
      stepsEl.innerHTML = '';
      steps.forEach(function (s) {
        stepsEl.appendChild(el('li', null, [el('time', { text: fmt(s.t) }), el('span', { text: s.label })]));
      });
      paint();
    }
    function paint() {
      var total = 180, cur = 0;
      for (var i = 0; i < steps.length; i++) if (elapsed >= steps[i].t) cur = i;
      $$('li', stepsEl).forEach(function (li, i) {
        li.classList.toggle('is-now', (timer || elapsed) && i === cur);
        li.classList.toggle('is-done', i < cur);
      });
      timeEl.textContent = fmt(elapsed);
      pourEl.textContent = (timer || elapsed ? steps[cur].to : 0) + ' g まで';
      bar.style.strokeDashoffset = CIRC - CIRC * Math.min(1, elapsed / total);
    }
    function tick() {
      elapsed++;
      var hit = steps.filter(function (s) { return s.t === elapsed; })[0];
      if (hit && navigator.vibrate) { try { navigator.vibrate(120); } catch (e) {} }
      if (elapsed >= 180) { stop(); startBtn.textContent = 'もう一度はかる'; elapsed = 180; toast('抽出が終わりました。いただきましょう。'); }
      paint();
    }
    function stop() { clearInterval(timer); timer = null; startBtn.textContent = elapsed ? '再開する' : 'タイマーを始める'; }
    startBtn.addEventListener('click', function () {
      if (timer) { stop(); return; }
      if (elapsed >= 180) elapsed = 0;
      timer = setInterval(tick, 1000); startBtn.textContent = '一時停止'; paint();
    });
    $('[data-brew-reset]').addEventListener('click', function () { stop(); elapsed = 0; startBtn.textContent = 'タイマーを始める'; paint(); });
    calc();
  }

  /* ---------- 混み具合の目安 ---------- */
  function initCrowd() {
    var chart = $('[data-crowd-chart]'), nowEl = $('[data-crowd-now]'), now = tokyoNow(), today = dow(now.date);
    var days = [1, 2, 3, 4, 5, 6, 0].map(function (d) { return { id: String(d), label: WEEK[d] + (d === today ? '（今日）' : '') }; });
    function level(v) { return v >= 80 ? '混み合う時間帯です' : v >= 55 ? 'やや混んでいます' : v >= 35 ? '比較的すいています' : 'すいています'; }
    function render(id) {
      var d = +id, data = D.crowd[d], h = D.hours.weekly[d];
      chart.innerHTML = '';
      if (!data || !h) {
        chart.appendChild(el('p', { class: 'crowd__closed', text: WEEK[d] + '曜は定休日です' }));
        chart.setAttribute('aria-label', WEEK[d] + '曜は定休日'); return;
      }
      var open = Math.floor(toMin(h.open) / 60), curHour = Math.floor(now.minutes / 60), desc = [];
      data.forEach(function (v, i) {
        var hour = open + i, isNow = d === today && hour === curHour;
        chart.appendChild(el('div', { class: 'crowd__bar' + (isNow ? ' is-now' : ''), title: hour + '時台：' + level(v) }, [
          el('i', { style: 'height:' + Math.max(6, v) + '%' }), el('span', { text: hour % 2 === 0 ? String(hour) : '' })
        ]));
        desc.push(hour + '時台' + level(v));
      });
      chart.setAttribute('aria-label', WEEK[d] + '曜の混み具合の目安。' + desc.join('、'));
    }
    var s = scheduleFor(now.date), data = D.crowd[today];
    if (s && data && now.minutes >= toMin(s.open) && now.minutes < toMin(s.close)) {
      var idx = Math.floor(now.minutes / 60) - Math.floor(toMin(s.open) / 60);
      nowEl.textContent = 'いまは' + level(data[idx] || 0) + '（目安）';
    } else nowEl.textContent = 'いまは営業時間外です。曜日を選ぶと混み具合の目安を見られます。';
    var tabs = buildTabs($('[data-crowd-tabs]'), days, null, render);
    tabs.select(String(D.crowd[today] ? today : 6));
  }

  /* ---------- ギャラリー ---------- */
  function initGallery() {
    var grid = $('[data-gallery-grid]'), lb = $('#lightbox'), current = [], idx = 0;
    var counts = { all: D.gallery.length };
    D.gallery.forEach(function (g) { counts[g.cat] = (counts[g.cat] || 0) + 1; });

    function render(cat) {
      current = D.gallery.filter(function (g) { return cat === 'all' || g.cat === cat; });
      grid.innerHTML = '';
      current.forEach(function (g, i) {
        grid.appendChild(el('li', null, [el('button', {
          class: 'gallery-thumb', type: 'button', 'aria-label': g.caption + 'を拡大表示', onclick: function () { show(i); }
        }, [picture(g.img, { alt: '' }), el('span', { class: 'gallery-thumb__cap', 'aria-hidden': 'true', text: g.caption })])]));
      });
    }
    function show(i) {
      idx = (i + current.length) % current.length;
      var g = current[idx], item = IMG[g.img] || {}, img = $('[data-lb-img]', lb);
      img.dataset.img = g.img; delete img.dataset.fallback;
      img.src = item.src; img.alt = item.alt || g.caption;
      $('[data-lb-caption]', lb).textContent = g.caption;
      $('[data-lb-count]', lb).textContent = (idx + 1) + ' / ' + current.length;
      var cr = $('[data-lb-credit]', lb);
      cr.textContent = 'Photo: ' + (item.credit || '') + ' / Unsplash';
      cr.href = item.page || 'https://unsplash.com/';
      openDialog(lb);
    }
    $('[data-lb-prev]', lb).addEventListener('click', function () { show(idx - 1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
    buildTabs($('[data-gallery-tabs]'), D.galleryCategories, counts, render);
    render('all');
  }

  /* ---------- お知らせ ---------- */
  function initNews() {
    var list = $('[data-news-list]'), nd = $('#news-dialog'), today = tokyoNow().date;
    var label = {};
    D.newsCategories.forEach(function (c) { label[c.id] = c.label; });
    var counts = { all: D.news.length };
    D.news.forEach(function (n) { counts[n.cat] = (counts[n.cat] || 0) + 1; });

    function open(n) {
      $('[data-nd-meta]', nd).textContent = dotDate(n.date) + '　' + label[n.cat];
      $('[data-nd-title]', nd).textContent = n.title;
      var body = $('[data-nd-body]', nd); body.innerHTML = '';
      n.body.forEach(function (p) { body.appendChild(el('p', { text: p })); });
      if (n.cat === 'event') {
        body.appendChild(el('p', null, [el('a', { class: 'btn btn--green', href: '#reserve', onclick: function () {
          nd.close(); switchForm('contact'); $('#c-type').value = 'イベント参加';
        } }, ['イベントに申し込む'])]));
      }
      openDialog(nd);
    }
    function render(cat) {
      list.innerHTML = '';
      D.news.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; })
        .filter(function (n) { return cat === 'all' || n.cat === cat; })
        .forEach(function (n) {
          var isNew = n.date >= addDays(today, -14) && n.date <= today;
          list.appendChild(el('li', null, [el('button', { class: 'news-row', type: 'button', 'aria-haspopup': 'dialog', onclick: function () { open(n); } }, [
            el('time', { datetime: n.date, text: dotDate(n.date) }),
            el('span', { class: 'news-row__cat', text: label[n.cat] }),
            el('span', { class: 'news-row__title', text: n.title }),
            isNew ? el('span', { class: 'news-row__new', text: '新着' }) : el('span')
          ])]));
        });
    }
    buildTabs($('[data-news-tabs]'), D.newsCategories, counts, render);
    render('all');
  }

  /* ---------- クレジット ---------- */
  function initCredits() {
    var ul = $('[data-credits]'), seen = {};
    Object.keys(IMG).forEach(function (k) {
      var i = IMG[k];
      if (seen[i.page]) return; seen[i.page] = 1;
      ul.appendChild(el('li', null, [i.alt + '：',
        el('a', { href: i.profile, target: '_blank', rel: 'noopener', text: i.credit })]));
    });
    $('[data-open-credits]').addEventListener('click', function () { openDialog($('#credits-dialog')); });
  }

  /* ---------- フォーム ---------- */
  var RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function telOk(v) { var d = v.replace(/[\s\-‐－()（）]/g, ''); return /^(0\d{9,10}|\+81\d{9,10})$/.test(d); }

  var formTabs = $$('.form-tabs__tab');
  function switchForm(name, focus) {
    formTabs.forEach(function (t) {
      var on = t.id === 'tab-' + name;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) t.focus();
    });
  }
  formTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { switchForm(t.id.replace('tab-', '')); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var n = formTabs[(i + (e.key === 'ArrowRight' ? 1 : formTabs.length - 1)) % formTabs.length];
        switchForm(n.id.replace('tab-', ''), true);
      }
    });
  });

  function setupFlow(panel, cfg) {
    var form = $('form', panel), confirm = $('[data-step="confirm"]', panel), done = $('[data-step="done"]', panel);
    var summary = $('[data-summary]', form), tried = false;

    function setError(name, msg) {
      var input = form.elements[name];
      var node = input.length && !input.tagName ? input[0] : input;
      var field = node.closest('.field');
      var err = $('.field__error', field);
      field.classList.toggle('is-invalid', !!msg);
      if (err) err.textContent = msg || '';
      if (node.setAttribute && !(input.length && !input.tagName)) node.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    function validate(only) {
      var errors = [];
      Object.keys(cfg.rules).forEach(function (name) {
        if (only && only !== name) return;
        var msg = cfg.rules[name](form.elements[name], form) || '';
        setError(name, msg);
        if (msg) errors.push({ name: name, msg: msg });
      });
      return errors;
    }
    function step(name) {
      form.hidden = name !== 'input';
      confirm.hidden = name !== 'confirm';
      done.hidden = name !== 'done';
      var order = ['input', 'confirm', 'done'], at = order.indexOf(name);
      $$('[data-step-label]', panel).forEach(function (li, i) {
        li.classList.toggle('is-current', i === at);
        li.classList.toggle('is-done', i < at);
        if (i === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      if (!panel.closest('dialog')) panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      if (name !== 'input') (name === 'confirm' ? confirm : done).focus({ preventScroll: true });
    }

    Object.keys(cfg.rules).forEach(function (name) {
      var input = form.elements[name];
      var nodes = input.length && !input.tagName ? Array.prototype.slice.call(input) : [input];
      nodes.forEach(function (n) {
        n.addEventListener('blur', function () { if (n.value || tried) validate(name); });
        n.addEventListener(n.type === 'checkbox' || n.tagName === 'SELECT' ? 'change' : 'input', function () {
          if (tried || n.closest('.field').classList.contains('is-invalid')) validate(name);
        });
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      tried = true;
      var errors = validate();
      if (errors.length) {
        summary.hidden = false;
        summary.textContent = errors.length + '件の項目を確認してください。赤く表示された欄に理由があります。';
        var first = form.elements[errors[0].name];
        (first.length && !first.tagName ? first[0] : first).focus();
        return;
      }
      summary.hidden = true;
      var dl = $('[data-confirm-list]', confirm); dl.innerHTML = '';
      cfg.summary(form).forEach(function (row) {
        dl.appendChild(el('div', null, [el('dt', { text: row[0] }), el('dd', { text: row[1] || '（なし）' })]));
      });
      step('confirm');
    });

    panel.addEventListener('click', function (e) {
      var a = e.target.closest('[data-action]'); if (!a) return;
      if (a.dataset.action === 'back') { step('input'); form.querySelector('input, select, textarea').focus({ preventScroll: true }); }
      if (a.dataset.action === 'send') {
        // デモ送信：実際の送信先はありません（README の「フォームを本番で使うには」を参照）
        a.disabled = true; var label = a.textContent; a.textContent = '送信しています…';
        setTimeout(function () {
          a.disabled = false; a.textContent = label;
          var now = new Date();
          var id = cfg.prefix + '-' + String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0') +
                   String(now.getDate()).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);
          $('[data-done-id]', done).textContent = id;
          $('[data-done-text]', done).textContent = cfg.doneText(form);
          if (cfg.onSent) cfg.onSent(form);
          step('done');
        }, 900);
      }
      if (a.dataset.action === 'reset') {
        form.reset(); tried = false;
        Object.keys(cfg.rules).forEach(function (n) { setError(n, ''); });
        if (cfg.onReset) cfg.onReset(form);
        $$('[data-count-for]', form).forEach(function (c) { c.dispatchEvent(new Event('refresh')); });
        step('input');
      }
    });

    return {
      reset: function () {
        form.reset(); tried = false; summary.hidden = true;
        Object.keys(cfg.rules).forEach(function (n) { setError(n, ''); });
        if (cfg.onReset) cfg.onReset(form);
        form.hidden = false; confirm.hidden = true; done.hidden = true;
        $$('[data-step-label]', panel).forEach(function (li, i) { li.classList.toggle('is-current', i === 0); li.classList.remove('is-done'); });
      }
    };
  }

  function initForms() {
    // 文字数カウンター
    $$('[data-count-for]').forEach(function (c) {
      var ta = $('#' + c.dataset.countFor), max = ta.getAttribute('maxlength');
      function upd() { c.textContent = ta.value.length + ' / ' + max + '文字'; }
      ta.addEventListener('input', upd); c.addEventListener('refresh', upd); upd();
    });

    // 予約：日付と時間
    var date = $('#r-date'), time = $('#r-time'), now = tokyoNow();
    var minDate = addDays(now.date, 1), maxDate = addDays(now.date, 60);
    date.min = minDate; date.max = maxDate;
    function fillTimes() {
      var v = date.value, s = v && scheduleFor(v);
      time.innerHTML = '';
      if (!v || !s || v < minDate || v > maxDate) {
        time.appendChild(el('option', { value: '', text: '先に来店日を選んでください' }));
        time.disabled = true; return;
      }
      time.disabled = false;
      time.appendChild(el('option', { value: '', text: '選んでください' }));
      for (var m = toMin(s.open); m <= toMin(s.close) - D.hours.lastReserveMinutes; m += 30) {
        time.appendChild(el('option', { value: fromMin(m), text: fromMin(m) }));
      }
    }
    date.addEventListener('change', fillTimes);

    setupFlow($('#panel-reserve'), {
      prefix: 'RSV',
      rules: {
        date: function (i) {
          if (!i.value) return '来店日を選んでください。';
          if (i.value < minDate) return '前日までのご予約です。' + jpDate(minDate) + '以降を選んでください。当日はお電話でどうぞ。';
          if (i.value > maxDate) return 'ご予約は60日先（' + jpDate(maxDate) + '）まで受け付けています。';
          var r = closedReason(i.value);
          if (r) return jpDate(i.value) + 'は' + r + 'です。別の日を選んでください。';
          return '';
        },
        time: function (i) { return i.value ? '' : (i.disabled ? '来店日を選ぶと時間を選べます。' : '時間を選んでください。'); },
        people: function (i) { return i.value ? '' : '人数を選んでください。'; },
        name: function (i) { return i.value.trim() ? '' : 'お名前を入力してください。'; },
        tel: function (i) {
          if (!i.value.trim()) return '電話番号を入力してください。';
          return telOk(i.value) ? '' : '電話番号は数字10〜11桁で入力してください（ハイフンはあってもなくても大丈夫です）。';
        },
        email: function (i) {
          if (!i.value.trim()) return 'メールアドレスを入力してください。';
          return RE_EMAIL.test(i.value.trim()) ? '' : 'メールアドレスの形式が正しくありません（例：example@mail.com）。';
        }
      },
      summary: function (f) {
        var e = f.elements;
        return [['来店日', jpDate(e.date.value)], ['時間', e.time.value], ['人数', e.people.value + '名'], ['席の希望', e.seat.value],
                ['お名前', e.name.value.trim()], ['電話番号', e.tel.value.trim()], ['メールアドレス', e.email.value.trim()], ['ご要望・備考', e.note.value.trim()]];
      },
      doneText: function (f) {
        var e = f.elements;
        return e.name.value.trim() + ' さま、' + jpDate(e.date.value) + ' ' + e.time.value + '、' + e.people.value +
               '名のご予約を受け付けました。本番では ' + e.email.value.trim() + ' 宛てに確認メールが届きます。';
      },
      onReset: fillTimes
    });

    setupFlow($('#panel-contact'), {
      prefix: 'INQ',
      rules: {
        type: function (i) { return i.value ? '' : 'お問い合わせの種類を選んでください。'; },
        name: function (i) { return i.value.trim() ? '' : 'お名前を入力してください。'; },
        tel: function (i) { return !i.value.trim() || telOk(i.value) ? '' : '電話番号は数字10〜11桁で入力してください。'; },
        email: function (i) {
          if (!i.value.trim()) return 'メールアドレスを入力してください。';
          return RE_EMAIL.test(i.value.trim()) ? '' : 'メールアドレスの形式が正しくありません（例：example@mail.com）。';
        },
        message: function (i) {
          var n = i.value.trim().length;
          if (!n) return 'お問い合わせ内容を入力してください。';
          return n < 10 ? 'もう少し詳しく書いてください（10文字以上）。' : '';
        },
        agree: function (i) { return i.checked ? '' : '返信のために、入力した情報を使うことへの同意が必要です。'; }
      },
      summary: function (f) {
        var e = f.elements;
        return [['種類', e.type.value], ['お名前', e.name.value.trim()], ['電話番号', e.tel.value.trim()],
                ['メールアドレス', e.email.value.trim()], ['内容', e.message.value.trim()]];
      },
      doneText: function (f) {
        return '2営業日以内に、' + f.elements.email.value.trim() + ' 宛てに返信します（本番運用時）。';
      }
    });
  }


  /* ---------- 注文手続き（見本） ---------- */
  var co = $('#checkout-dialog'), coFlow = null;
  function methodOf(f) { return f.elements.method.value; }
  function renderCheckoutSummary() {
    var f = $('form', co), m = methodOf(f), box = $('[data-checkout-summary]', co);
    box.innerHTML = '';
    box.appendChild(el('ul', null, cart.map(function (l) {
      var p = productById[l.id];
      return el('li', null, [el('span', { text: p.name + '（' + p.variants[l.v].label + (l.grind ? '／' + l.grind : '') + '）× ' + l.qty }), el('span', { text: yen(linePrice(l)) })]);
    })));
    var fee = shippingFee(m);
    box.appendChild(el('dl', { class: 'totals' }, [
      el('div', null, [el('dt', { text: '小計' }), el('dd', { text: yen(subtotal()) })]),
      el('div', null, [el('dt', { text: m === 'pickup' ? '送料（店頭受け取り）' : '送料' }), el('dd', { text: fee ? yen(fee) : '無料' })]),
      el('div', { class: 'grand' }, [el('dt', { text: '合計（税込）' }), el('dd', { text: yen(subtotal() + fee) })])
    ]));
    $$('[data-method]', co).forEach(function (b) { b.hidden = b.dataset.method !== m; });
  }
  function openCheckout() {
    if (!cart.length) { toast('カートが空です'); return; }
    if (coFlow) coFlow.reset();
    renderCheckoutSummary();
    openDialog(co);
  }
  function initCheckout() {
    var f = $('form', co), now = tokyoNow(), first = nextOpen(now.date);
    var pick = $('#o-pickup');
    pick.min = first ? first.date : addDays(now.date, 1); pick.max = addDays(now.date, 30);
    $$('input[name="method"]', co).forEach(function (r) { r.addEventListener('change', renderCheckoutSummary); });
    coFlow = setupFlow($('[data-checkout-flow]', co).parentNode, {
      prefix: 'ORD',
      rules: {
        name: function (i) { return i.value.trim() ? '' : 'お名前を入力してください。'; },
        tel: function (i) { return !i.value.trim() ? '電話番号を入力してください。' : telOk(i.value) ? '' : '電話番号は数字10〜11桁で入力してください。'; },
        email: function (i) { return !i.value.trim() ? 'メールアドレスを入力してください。' : RE_EMAIL.test(i.value.trim()) ? '' : 'メールアドレスの形式が正しくありません（例：example@mail.com）。'; },
        zip: function (i, f) { if (methodOf(f) !== 'delivery') return ''; return /^\d{3}-?\d{4}$/.test(i.value.trim().replace(/[－ー]/g, '-')) ? '' : '郵便番号は7桁の数字で入力してください（例：155-0032）。'; },
        address: function (i, f) { return methodOf(f) !== 'delivery' || i.value.trim().length >= 6 ? '' : '住所を都道府県から入力してください。'; },
        pickup: function (i, f) {
          if (methodOf(f) !== 'pickup') return '';
          if (!i.value) return '受け取り日を選んでください。';
          if (i.value < i.min || i.value > i.max) return jpDate(i.min) + '〜' + jpDate(i.max) + 'の間で選んでください。';
          var r = closedReason(i.value); return r ? jpDate(i.value) + 'は' + r + 'です。別の日を選んでください。' : '';
        }
      },
      summary: function (f) {
        var e = f.elements, m = methodOf(f), fee = shippingFee(m);
        var rows = [['ご注文', cart.map(function (l) { var p = productById[l.id]; return p.name + '（' + p.variants[l.v].label + (l.grind ? '／' + l.grind : '') + '）× ' + l.qty; }).join('\n')],
          ['合計（税込）', yen(subtotal() + fee) + (fee ? '（送料' + yen(fee) + 'を含む）' : '（送料無料）')],
          ['受け取り方法', m === 'pickup' ? '店頭受け取り：' + jpDate(e.pickup.value) : '配送'],
          ['お名前', e.name.value.trim()], ['電話番号', e.tel.value.trim()], ['メールアドレス', e.email.value.trim()]];
        if (m === 'delivery') rows.push(['お届け先', '〒' + e.zip.value.trim() + ' ' + e.address.value.trim()]);
        rows.push(['備考', e.note.value.trim()]);
        return rows;
      },
      doneText: function (f) {
        var m = methodOf(f);
        return m === 'pickup'
          ? jpDate(f.elements.pickup.value) + 'に店頭でお渡しします。本番では確認メールが ' + f.elements.email.value.trim() + ' に届きます。'
          : '3営業日以内に発送します。本番では確認メールが ' + f.elements.email.value.trim() + ' に届きます。';
      },
      onSent: function () { cart = []; saveCart(); renderCart(); }
    });
  }

  /* ---------- ヘッダー・ナビ・スクロール ---------- */
  function initNav() {
    var header = $('.site-header'), toggle = $('.nav-toggle'), nav = $('#global-nav'), label = $('.nav-toggle__label');
    var toTop = $('[data-to-top]');

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      label.textContent = open ? 'メニューを閉じる' : 'メニューを開く';
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('has-modal', open);
    }
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
    matchMedia('(min-width: 961px)').addEventListener('change', function (m) { if (m.matches) setOpen(false); });

    function onScroll() {
      var y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 8);
      toTop.classList.toggle('is-visible', y > 700);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    toTop.addEventListener('click', function () {
      setTimeout(function () { $('.brand').focus({ preventScroll: true }); }, 400);
    });

    // 現在地のナビを強調
    var links = $$('.global-nav__list a[href^="#"]:not(.btn)');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          if (map[en.target.id]) map[en.target.id].setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('main section[id]').forEach(function (s) { io.observe(s); });

      // 見出しだけ控えめに表示
      var ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -10% 0px' });
      $$('.section .section-title, .about__lead').forEach(function (h) { h.classList.add('reveal'); ro.observe(h); });
    }
  }

  /* ---------- 起動 ---------- */
  fillShop();
  renderStatus();
  renderHours();
  setInterval(renderStatus, 60 * 1000);
  initMenu();
  initShop();
  initFinder();
  initBrew();
  initCrowd();
  initCheckout();
  initGallery();
  initNews();
  initCredits();
  initForms();
  initNav();

  window.addEventListener('load', function () {
    if (window.__usedRemoteImages) {
      console.info('[ハルノキ] assets/images に見つからない画像 ' + window.__usedRemoteImages +
        ' 枚を Unsplash から表示しています。download-images.bat（Mac は download-images.sh）を実行するとローカルに保存されます。');
    }
  });
})();
