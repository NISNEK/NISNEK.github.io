/* =========================================================
   KASANE — Common: store (LocalStorage), header/footer,
   cart drawer, search overlay, toast, loader
   ========================================================= */
(function () {
  const { PRODUCTS, CATEGORIES } = window.KASANE_DATA;
  const FREE_SHIPPING = 22000;
  const SHIPPING_FEE = 770;

  /* ---------- utils ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const yen = (n) => '¥' + Number(n).toLocaleString('ja-JP');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
  const getCategory = (id) => CATEGORIES.find((c) => c.id === id);
  const params = () => new URLSearchParams(location.search);

  /* ---------- storage ---------- */
  const KEYS = { cart: 'kasane_cart_v1', fav: 'kasane_fav_v1', orders: 'kasane_orders_v1', checkout: 'kasane_checkout_v1' };
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } };

  const Store = {
    /* cart item: { key, id, color, size, qty } */
    cart() { return read(KEYS.cart, []).filter((i) => getProduct(i.id)); },
    saveCart(items) { write(KEYS.cart, items); emit('cart'); },
    stockOf(id, size) { const p = getProduct(id); return p ? (p.stock[size] || 0) : 0; },
    addToCart(id, color, size, qty) {
      const items = this.cart();
      const key = `${id}__${color}__${size}`;
      const found = items.find((i) => i.key === key);
      const max = Math.min(this.stockOf(id, size), 10);
      if (found) found.qty = Math.min(found.qty + qty, max);
      else items.push({ key, id, color, size, qty: Math.min(qty, max) });
      this.saveCart(items);
    },
    setQty(key, qty) {
      const items = this.cart();
      const it = items.find((i) => i.key === key);
      if (!it) return;
      const max = Math.min(this.stockOf(it.id, it.size), 10);
      it.qty = Math.max(1, Math.min(qty, max));
      this.saveCart(items);
    },
    remove(key) { this.saveCart(this.cart().filter((i) => i.key !== key)); },
    clearCart() { this.saveCart([]); },
    count() { return this.cart().reduce((s, i) => s + i.qty, 0); },
    totals() {
      const subtotal = this.cart().reduce((s, i) => s + getProduct(i.id).price * i.qty, 0);
      const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
      return { subtotal, shipping, total: subtotal + shipping };
    },
    favs() { return read(KEYS.fav, []).filter((id) => getProduct(id)); },
    isFav(id) { return this.favs().includes(id); },
    toggleFav(id) {
      const f = this.favs();
      const on = !f.includes(id);
      write(KEYS.fav, on ? [...f, id] : f.filter((x) => x !== id));
      emit('fav');
      return on;
    },
    orders() { return read(KEYS.orders, []); },
    addOrder(o) { write(KEYS.orders, [o, ...this.orders()].slice(0, 20)); },
    checkout() { return read(KEYS.checkout, {}); },
    saveCheckout(v) { write(KEYS.checkout, v); }
  };

  const listeners = {};
  function on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); }
  function emit(evt) { (listeners[evt] || []).forEach((fn) => fn()); }
  // 別タブでの変更も反映
  window.addEventListener('storage', (e) => {
    if (e.key === KEYS.cart) emit('cart');
    if (e.key === KEYS.fav) emit('fav');
  });

  /* ---------- icons ---------- */
  const ICON = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7C19.5 15.9 12 20.5 12 20.5z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18M3 16h18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M14 7l5 5-5 5"/></svg>',
    insta: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/></svg>'
  };

  const LOGO = '<svg class="logo-mark" viewBox="0 0 28 28" aria-hidden="true"><rect x="3" y="7" width="15" height="15"/><rect x="10" y="3" width="15" height="15"/></svg><span class="logo-word">KASANE</span>';

  /* ---------- header / footer ---------- */
  function renderHeader() {
    const page = document.body.dataset.page;
    const link = (href, label, key) => `<a href="${href}" class="nav-link${page === key ? ' is-current' : ''}">${label}</a>`;
    const el = document.createElement('div');
    el.innerHTML = `
      <header class="site-header" id="siteHeader">
        <div class="header-inner">
          <button class="icon-btn menu-toggle" id="menuToggle" aria-label="メニューを開く" aria-expanded="false" aria-controls="mobileNav">${ICON.menu}</button>
          <nav class="nav nav-left" aria-label="メインナビゲーション">
            ${link('shop.html', 'Shop', 'shop')}
            ${link('shop.html?sort=new&new=1', 'New In', 'new')}
            ${link('lookbook.html', 'Lookbook', 'lookbook')}
            ${link('about.html', 'About', 'about')}
          </nav>
          <a href="index.html" class="logo" aria-label="KASANE ホーム">${LOGO}</a>
          <div class="header-actions">
            ${link('news.html', 'Journal', 'news').replace('nav-link', 'nav-link hide-md')}
            ${link('contact.html', 'Contact', 'contact').replace('nav-link', 'nav-link hide-md')}
            <button class="icon-btn" id="searchOpen" aria-label="商品を検索">${ICON.search}</button>
            <a class="icon-btn hide-sm" href="favorites.html" aria-label="お気に入り">${ICON.heart}<span class="badge" data-fav-count hidden></span></a>
            <button class="icon-btn" id="cartOpen" aria-label="カートを開く">${ICON.bag}<span class="badge" data-cart-count hidden></span></button>
          </div>
        </div>
      </header>
      <div class="mobile-nav" id="mobileNav" aria-hidden="true">
        <nav aria-label="モバイルナビゲーション">
          <a href="shop.html">Shop<span>すべての商品</span></a>
          <a href="shop.html?sort=new&new=1">New In<span>新着アイテム</span></a>
          ${CATEGORIES.map((c) => `<a class="sub" href="shop.html?cat=${c.id}">${c.name}</a>`).join('')}
          <a href="lookbook.html">Lookbook<span>ルックブック</span></a>
          <a href="about.html">About<span>ブランドについて</span></a>
          <a href="news.html">Journal<span>お知らせ</span></a>
          <a href="favorites.html">Favorites<span>お気に入り</span></a>
          <a href="contact.html">Contact<span>お問い合わせ</span></a>
        </nav>
      </div>
      <div class="search-overlay" id="searchOverlay" role="dialog" aria-modal="true" aria-label="商品検索" hidden>
        <div class="search-inner">
          <form class="search-form" id="searchForm" action="shop.html">
            <label for="searchInput" class="visually-hidden">キーワード</label>
            <input id="searchInput" name="q" type="search" placeholder="Search — コート、リネン、ニット…" autocomplete="off">
            <button type="button" class="icon-btn" id="searchClose" aria-label="検索を閉じる">${ICON.close}</button>
          </form>
          <div class="search-suggest">
            <p class="eyebrow">Popular</p>
            <div class="chips">
              ${['コート', 'リネン', 'ニット', 'シャツ', 'レザー', 'ワイド'].map((w) => `<a class="chip" href="shop.html?q=${encodeURIComponent(w)}">${w}</a>`).join('')}
            </div>
            <div class="search-results" id="searchResults"></div>
          </div>
        </div>
      </div>
      <aside class="drawer" id="cartDrawer" aria-label="ショッピングカート" aria-hidden="true">
        <div class="drawer-head">
          <h2>Cart <span data-cart-count-inline></span></h2>
          <button class="icon-btn" id="cartClose" aria-label="カートを閉じる">${ICON.close}</button>
        </div>
        <div class="drawer-body" id="drawerBody"></div>
        <div class="drawer-foot" id="drawerFoot"></div>
      </aside>
      <div class="scrim" id="scrim"></div>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
    document.body.prepend(...el.children);
  }

  function renderFooter() {
    const f = document.createElement('footer');
    f.className = 'site-footer';
    f.innerHTML = `
      <div class="footer-top container">
        <div class="footer-brand">
          <a href="index.html" class="logo logo-footer" aria-label="KASANE ホーム">${LOGO}</a>
          <p class="footer-lead">重ねるほど、静かになる。<br>東京発、日常のためのレイヤードウェア。</p>
          <form class="newsletter" id="newsletterForm" novalidate>
            <label for="nlEmail" class="eyebrow">Newsletter</label>
            <div class="newsletter-row">
              <input id="nlEmail" type="email" placeholder="メールアドレス" required>
              <button type="submit" aria-label="登録">${ICON.arrow}</button>
            </div>
            <p class="newsletter-msg" id="nlMsg" aria-live="polite"></p>
          </form>
        </div>
        <div class="footer-cols">
          <div>
            <p class="eyebrow">Shop</p>
            <a href="shop.html">All Items</a>
            <a href="shop.html?sort=new&new=1">New In</a>
            ${CATEGORIES.slice(0, 5).map((c) => `<a href="shop.html?cat=${c.id}">${c.name}</a>`).join('')}
          </div>
          <div>
            <p class="eyebrow">Brand</p>
            <a href="about.html">About</a>
            <a href="lookbook.html">Lookbook</a>
            <a href="news.html">Journal</a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a>
          </div>
          <div>
            <p class="eyebrow">Support</p>
            <a href="faq.html">FAQ</a>
            <a href="shipping.html">配送・送料について</a>
            <a href="returns.html">返品・交換について</a>
            <a href="contact.html">お問い合わせ</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom container">
        <p>© 2026 KASANE. All rights reserved.<br>© 2026 Kawagoe Kenshin</p>
        <div class="footer-legal">
          <a href="legal.html">特定商取引法に基づく表記</a>
          <a href="privacy.html">プライバシーポリシー</a>
          <a href="credits.html">Photo Credits</a>
        </div>
      </div>`;
    document.body.appendChild(f);

    $('#newsletterForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#nlEmail');
      const msg = $('#nlMsg');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
        msg.textContent = '正しいメールアドレスを入力してください。';
        msg.classList.add('is-error');
        return;
      }
      msg.classList.remove('is-error');
      msg.textContent = 'ご登録ありがとうございます（デモのため実際の配信は行われません）。';
      input.value = '';
    });
  }

  /* ---------- counts ---------- */
  function updateCounts() {
    const c = Store.count();
    $$('[data-cart-count]').forEach((b) => { b.textContent = c; b.hidden = c === 0; });
    $$('[data-cart-count-inline]').forEach((b) => { b.textContent = c ? `(${c})` : ''; });
    const f = Store.favs().length;
    $$('[data-fav-count]').forEach((b) => { b.textContent = f; b.hidden = f === 0; });
  }

  /* ---------- overlays ---------- */
  let lastFocus = null;
  function openLayer(name) {
    lastFocus = document.activeElement;
    document.documentElement.classList.add('is-locked');
    if (name !== 'menu') $('#scrim').classList.add('is-on');
    if (name === 'cart') {
      renderDrawer();
      const d = $('#cartDrawer');
      d.classList.add('is-open'); d.setAttribute('aria-hidden', 'false');
      setTimeout(() => $('#cartClose').focus(), 50);
    }
    if (name === 'menu') {
      const m = $('#mobileNav');
      m.style.setProperty('--nav-top', Math.max(0, $('#siteHeader').getBoundingClientRect().bottom) + 'px');
      m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false');
      $('#menuToggle').setAttribute('aria-expanded', 'true');
      $('#menuToggle').innerHTML = ICON.close;
    }
    if (name === 'search') {
      const s = $('#searchOverlay');
      s.hidden = false;
      requestAnimationFrame(() => s.classList.add('is-open'));
      setTimeout(() => $('#searchInput').focus(), 80);
    }
  }
  function closeLayers() {
    document.documentElement.classList.remove('is-locked');
    $('#scrim').classList.remove('is-on');
    const d = $('#cartDrawer'); d.classList.remove('is-open'); d.setAttribute('aria-hidden', 'true');
    const m = $('#mobileNav'); m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true');
    $('#menuToggle').setAttribute('aria-expanded', 'false');
    $('#menuToggle').innerHTML = ICON.menu;
    const s = $('#searchOverlay');
    if (!s.hidden) { s.classList.remove('is-open'); setTimeout(() => { s.hidden = true; }, 250); }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function bindHeader() {
    $('#cartOpen').addEventListener('click', () => openLayer('cart'));
    $('#cartClose').addEventListener('click', closeLayers);
    $('#scrim').addEventListener('click', closeLayers);
    $('#menuToggle').addEventListener('click', () => {
      $('#mobileNav').classList.contains('is-open') ? closeLayers() : openLayer('menu');
    });
    $('#searchOpen').addEventListener('click', () => openLayer('search'));
    $('#searchClose').addEventListener('click', closeLayers);
    $('#searchOverlay').addEventListener('click', (e) => { if (e.target.id === 'searchOverlay') closeLayers(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLayers(); });

    const input = $('#searchInput');
    input.addEventListener('input', () => {
      const q = input.value.trim();
      const box = $('#searchResults');
      if (!q) { box.innerHTML = ''; return; }
      const hits = searchProducts(q).slice(0, 4);
      box.innerHTML = hits.length
        ? `<p class="eyebrow">Products</p><div class="search-hits">${hits.map((p) => `
            <a class="search-hit" href="product.html?id=${p.id}">
              <img src="${p.images[0]}" alt="" loading="lazy">
              <span><strong>${esc(p.name)}</strong><small>${yen(p.price)}</small></span>
            </a>`).join('')}</div>
            <a class="link-arrow" href="shop.html?q=${encodeURIComponent(q)}">「${esc(q)}」の検索結果をすべて見る ${ICON.arrow}</a>`
        : `<p class="search-empty">「${esc(q)}」に一致する商品は見つかりませんでした。</p>`;
    });

    // header shadow on scroll
    const header = $('#siteHeader');
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function searchProducts(q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return PRODUCTS.filter((p) => {
      const cat = getCategory(p.category);
      const hay = [p.name, p.ja, p.description, p.material, cat.name, cat.ja, p.colors.map((c) => c.name).join(' ')].join(' ').toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }

  /* ---------- cart drawer ---------- */
  function cartLinesHTML(compact) {
    return Store.cart().map((i) => {
      const p = getProduct(i.id);
      const max = Math.min(Store.stockOf(i.id, i.size), 10);
      return `
      <div class="line" data-key="${esc(i.key)}">
        <a class="line-img" href="product.html?id=${p.id}"><img src="${p.images[0]}" alt="${esc(p.name)}"></a>
        <div class="line-info">
          <a class="line-name" href="product.html?id=${p.id}">${esc(p.name)}</a>
          <p class="line-meta">${esc(i.color)} / ${esc(i.size)}</p>
          <div class="line-row">
            <div class="qty" role="group" aria-label="数量">
              <button type="button" data-act="dec" aria-label="数量を減らす" ${i.qty <= 1 ? 'disabled' : ''}>−</button>
              <input type="number" value="${i.qty}" min="1" max="${max}" aria-label="数量" data-act="set">
              <button type="button" data-act="inc" aria-label="数量を増やす" ${i.qty >= max ? 'disabled' : ''}>+</button>
            </div>
            <p class="line-price">${yen(p.price * i.qty)}</p>
          </div>
          ${compact ? '' : `<p class="line-unit">単価 ${yen(p.price)}</p>`}
          <button type="button" class="line-remove" data-act="remove">削除</button>
        </div>
      </div>`;
    }).join('');
  }

  function bindLines(root, rerender) {
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn || btn.tagName === 'INPUT') return;
      const key = btn.closest('.line').dataset.key;
      const item = Store.cart().find((i) => i.key === key);
      if (!item) return;
      if (btn.dataset.act === 'inc') Store.setQty(key, item.qty + 1);
      if (btn.dataset.act === 'dec') Store.setQty(key, item.qty - 1);
      if (btn.dataset.act === 'remove') { Store.remove(key); toast('カートから削除しました'); }
      rerender();
    });
    root.addEventListener('change', (e) => {
      if (e.target.dataset.act !== 'set') return;
      const key = e.target.closest('.line').dataset.key;
      const v = parseInt(e.target.value, 10);
      Store.setQty(key, isNaN(v) ? 1 : v);
      rerender();
    });
  }

  function renderDrawer() {
    const body = $('#drawerBody');
    const foot = $('#drawerFoot');
    const items = Store.cart();
    if (!items.length) {
      body.innerHTML = `<div class="empty-state small">
        <p class="empty-title">カートは空です</p>
        <p>気になるアイテムを見つけて、ここに重ねてください。</p>
        <a class="btn btn-dark" href="shop.html">商品を見る</a></div>`;
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = cartLinesHTML(true);
    const t = Store.totals();
    const rest = FREE_SHIPPING - t.subtotal;
    foot.innerHTML = `
      <div class="ship-meter">
        <p>${rest > 0 ? `あと <strong>${yen(rest)}</strong> で送料無料` : '送料無料の対象です'}</p>
        <span class="meter"><i style="width:${Math.min(100, (t.subtotal / FREE_SHIPPING) * 100)}%"></i></span>
      </div>
      <dl class="sum"><dt>小計（税込）</dt><dd>${yen(t.subtotal)}</dd></dl>
      <a href="checkout.html" class="btn btn-dark btn-block">購入手続きへ</a>
      <a href="cart.html" class="btn btn-line btn-block">カートを見る</a>`;
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, action) {
    const t = $('#toast');
    t.innerHTML = `<span>${msg}</span>${action ? `<button type="button">${action.label}</button>` : ''}`;
    if (action) t.querySelector('button').addEventListener('click', () => { action.fn(); t.classList.remove('is-on'); });
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 3200);
  }

  /* ---------- product card ---------- */
  function stockTotal(p) { return Object.values(p.stock).reduce((a, b) => a + b, 0); }
  function cardHTML(p, opts = {}) {
    const fav = Store.isFav(p.id);
    const cat = getCategory(p.category);
    const sold = stockTotal(p) === 0;
    return `
    <article class="card${opts.reveal === false ? '' : ' reveal'}">
      <a class="card-media" href="product.html?id=${p.id}">
        <img src="${p.images[0]}" alt="${esc(p.name)}" loading="lazy">
        ${p.images[1] ? `<img class="card-alt" src="${p.images[1]}" alt="" loading="lazy">` : ''}
        ${p.isNew ? '<span class="tag">New</span>' : ''}
        ${sold ? '<span class="tag tag-muted">Sold out</span>' : ''}
      </a>
      <button type="button" class="fav-btn${fav ? ' is-on' : ''}" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${esc(p.name)}をお気に入りに${fav ? '登録済み' : '追加'}">${ICON.heart}</button>
      <div class="card-body">
        <p class="card-cat">${cat.name}</p>
        <h3 class="card-name"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
        <p class="card-ja">${esc(p.ja)}</p>
        <div class="card-foot">
          <p class="card-price">${yen(p.price)}<small> 税込</small></p>
          <span class="swatches" aria-label="カラー">${p.colors.map((c) => `<i style="background:${c.hex}" title="${c.name}"></i>`).join('')}</span>
        </div>
      </div>
    </article>`;
  }

  // お気に入りボタン（全ページ共通・イベント委譲）
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault();
    const id = b.dataset.fav;
    const onNow = Store.toggleFav(id);
    $$(`[data-fav="${id}"]`).forEach((x) => {
      x.classList.toggle('is-on', onNow);
      x.setAttribute('aria-pressed', onNow);
    });
    toast(onNow ? 'お気に入りに追加しました' : 'お気に入りから外しました', onNow ? { label: '一覧を見る', fn: () => { location.href = 'favorites.html'; } } : null);
  });

  /* ---------- reveal on scroll ---------- */
  let io;
  function observeReveal(root = document) {
    const els = $$('.reveal:not(.is-in)', root);
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
    io = io || new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- loader ---------- */
  function loader() {
    let seen = false;
    try { seen = sessionStorage.getItem('kasane_loaded') === '1'; sessionStorage.setItem('kasane_loaded', '1'); } catch (e) { /* noop */ }
    const l = document.createElement('div');
    l.className = 'loader' + (seen ? ' is-quick' : '');
    l.innerHTML = `<div class="loader-mark">${LOGO}</div>`;
    document.body.appendChild(l);
    const done = () => { l.classList.add('is-done'); setTimeout(() => l.remove(), 800); };
    if (seen) setTimeout(done, 120);
    else window.addEventListener('load', () => setTimeout(done, 650));
    setTimeout(done, 3000); // 保険
  }

  /* ---------- smooth anchor scroll ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    const t = document.querySelector(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    const y = t.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });

  /* ---------- init ---------- */
  function init() {
    loader();
    renderHeader();
    renderFooter();
    bindHeader();
    bindLines($('#drawerBody'), () => { renderDrawer(); emit('cart-ui'); });
    updateCounts();
    on('cart', () => { updateCounts(); if ($('#cartDrawer').classList.contains('is-open')) renderDrawer(); });
    on('fav', updateCounts);
    observeReveal();
  }

  window.K = { $, $$, yen, esc, Store, getProduct, getCategory, params, cardHTML, toast, openLayer, closeLayers, observeReveal, searchProducts, cartLinesHTML, bindLines, renderDrawer, on, emit, ICON, stockTotal, FREE_SHIPPING, SHIPPING_FEE };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
