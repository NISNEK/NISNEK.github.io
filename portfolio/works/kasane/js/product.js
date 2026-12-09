/* KASANE — Product detail */
document.addEventListener('DOMContentLoaded', () => {
  const { $, $$, yen, esc, Store, getProduct, getCategory, params, cardHTML, toast, openLayer, observeReveal, ICON, stockTotal } = window.K;
  const { PRODUCTS } = window.KASANE_DATA;

  const root = $('#pdpRoot');
  const p = getProduct(params().get('id'));

  if (!p) {
    root.innerHTML = `<div class="empty-state">
      <p class="empty-title">商品が見つかりませんでした</p>
      <p>お探しの商品は販売を終了したか、URLが正しくない可能性があります。</p>
      <a class="btn btn-dark" href="shop.html">商品一覧へ</a></div>`;
    $('#recoGrid').innerHTML = PRODUCTS.filter((x) => x.featured).slice(0, 4).map((x) => cardHTML(x)).join('');
    observeReveal();
    return;
  }

  const cat = getCategory(p.category);
  document.title = `${p.name} — KASANE`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', `${p.ja}｜${p.description.slice(0, 80)}`);

  // 初期サイズ：在庫がある最初のサイズ（ワンサイズは自動選択）
  const sel = { color: p.colors[0].name, size: p.sizes.length === 1 && p.stock[p.sizes[0]] > 0 ? p.sizes[0] : null, qty: 1, img: 0 };
  const sold = stockTotal(p) === 0;

  root.innerHTML = `
    <nav class="breadcrumb" aria-label="パンくずリスト">
      <a href="index.html">Home</a><span aria-hidden="true">/</span>
      <a href="shop.html">Shop</a><span aria-hidden="true">/</span>
      <a href="shop.html?cat=${cat.id}">${cat.name}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${esc(p.name)}</span>
    </nav>
    <div class="pdp">
      <div class="gallery">
        <div class="thumbs" role="tablist" aria-label="商品画像">
          ${p.images.map((src, i) => `<button type="button" role="tab" data-i="${i}" aria-label="画像${i + 1}" ${i === 0 ? 'class="is-active" aria-selected="true"' : 'aria-selected="false"'}><img src="${src}" alt=""></button>`).join('')}
        </div>
        <div class="main-image" id="mainImage" tabindex="0" aria-label="クリックで拡大表示">
          <img id="mainImg" src="${p.images[0]}" alt="${esc(p.name)}">
          ${p.images.length > 1 ? `<button type="button" class="gallery-nav prev" data-step="-1" aria-label="前の画像">${ICON.arrow}</button><button type="button" class="gallery-nav next" data-step="1" aria-label="次の画像">${ICON.arrow}</button>` : ''}
          <span class="zoom-hint">Click to Zoom</span>
        </div>
      </div>

      <div class="pdp-info">
        <p class="eyebrow pdp-cat">${cat.name}${p.isNew ? ' — New Arrival' : ''}</p>
        <h1 class="pdp-name">${esc(p.name)}</h1>
        <p class="pdp-ja">${esc(p.ja)}</p>
        <p class="pdp-price">${yen(p.price)}<small>税込</small></p>

        <div class="opt">
          <div class="opt-head"><span class="eyebrow">Color</span><span class="val" id="colorVal">${p.colors[0].name}</span></div>
          <div class="color-opts" role="radiogroup" aria-label="カラー">
            ${p.colors.map((c, i) => `<button type="button" role="radio" aria-checked="${i === 0}" aria-label="${c.name}" data-color="${c.name}" style="background:${c.hex}" ${i === 0 ? 'class="is-active"' : ''}></button>`).join('')}
          </div>
        </div>

        <div class="opt">
          <div class="opt-head"><span class="eyebrow">Size</span><a href="#sizeGuide" class="val" style="text-decoration:underline;text-underline-offset:3px" id="sizeGuideLink">サイズガイド</a></div>
          <div class="size-opts" role="radiogroup" aria-label="サイズ">
            ${p.sizes.map((s) => {
              const st = p.stock[s] || 0;
              return `<button type="button" role="radio" aria-checked="false" data-size="${s}" ${st === 0 ? 'disabled aria-disabled="true"' : ''} class="${st > 0 && st <= 3 ? 'is-low' : ''}" aria-label="${s}${st === 0 ? '（在庫なし）' : st <= 3 ? '（残りわずか）' : ''}">${s}</button>`;
            }).join('')}
          </div>
          <p class="stock" id="stockMsg"></p>
        </div>

        <div class="buy-row">
          <div class="qty" role="group" aria-label="数量">
            <button type="button" id="qDec" aria-label="数量を減らす">−</button>
            <input type="number" id="qInput" value="1" min="1" max="10" aria-label="数量">
            <button type="button" id="qInc" aria-label="数量を増やす">+</button>
          </div>
          <button type="button" class="btn btn-dark" id="addBtn" ${sold ? 'disabled' : ''}>${sold ? 'Sold Out' : 'カートに追加'}</button>
          <button type="button" class="fav-lg${Store.isFav(p.id) ? ' is-on' : ''}" data-fav="${p.id}" aria-pressed="${Store.isFav(p.id)}" aria-label="お気に入りに追加">${ICON.heart}</button>
        </div>
        <p class="form-note" id="formNote" role="alert"></p>

        <div class="pdp-perks">
          <span>— ¥22,000以上のご注文で送料無料</span>
          <span>— 2〜4営業日以内に発送</span>
          <span>— 到着後8日以内の返品・交換に対応（未使用品に限る）</span>
        </div>

        <p class="pdp-desc">${esc(p.description)}</p>

        <div class="accordion">
          <details open>
            <summary>Details</summary>
            <div class="acc-body"><dl class="spec">
              <dt>品番</dt><dd>${p.id.toUpperCase()}</dd>
              <dt>カテゴリー</dt><dd>${cat.ja}</dd>
              <dt>カラー</dt><dd>${p.colors.map((c) => c.name).join(' / ')}</dd>
              <dt>サイズ</dt><dd>${p.sizes.join(' / ')}</dd>
              <dt>原産国</dt><dd>${esc(p.origin)}</dd>
            </dl></div>
          </details>
          <details>
            <summary>Material & Care</summary>
            <div class="acc-body"><dl class="spec">
              <dt>素材</dt><dd>${esc(p.material)}</dd>
              <dt>お手入れ</dt><dd>${esc(p.care)}</dd>
            </dl></div>
          </details>
          <details id="sizeGuide">
            <summary>Size Guide</summary>
            <div class="acc-body">
              <div class="table-wrap"><table class="size-table">
                <thead><tr>${p.measurements.headers.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
                <tbody>${p.measurements.rows.map((r) => `<tr>${r.map((v, i) => i === 0 ? `<th scope="row">${v}</th>` : `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody>
              </table></div>
              <p class="size-note">単位：cm。商品の実寸を平置きで計測しています。個体により多少の誤差が生じる場合があります。</p>
            </div>
          </details>
          <details>
            <summary>Shipping & Returns</summary>
            <div class="acc-body"><p>全国一律770円（¥22,000以上で送料無料）。詳しくは<a href="shipping.html" style="text-decoration:underline">配送・送料について</a>、<a href="returns.html" style="text-decoration:underline">返品・交換について</a>をご確認ください。</p></div>
          </details>
        </div>
      </div>
    </div>
    <div class="sticky-buy" id="stickyBuy">
      <p><strong>${esc(p.name)}</strong>${yen(p.price)}</p>
      <button type="button" class="btn btn-dark" id="stickyAdd" ${sold ? 'disabled' : ''}>${sold ? 'Sold Out' : 'カートに追加'}</button>
    </div>
    <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="画像の拡大表示">
      <button class="icon-btn lb-close" id="lbClose" aria-label="閉じる">${ICON.close}</button>
      <button class="lb-nav lb-prev" data-lb="-1" aria-label="前の画像">${ICON.arrow}</button>
      <img id="lbImg" alt="">
      <button class="lb-nav lb-next" data-lb="1" aria-label="次の画像">${ICON.arrow}</button>
      <p class="lb-count" id="lbCount"></p>
    </div>`;

  /* --- gallery --- */
  const mainImg = $('#mainImg');
  const main = $('#mainImage');
  function setImg(i) {
    sel.img = (i + p.images.length) % p.images.length;
    mainImg.style.opacity = 0;
    setTimeout(() => { mainImg.src = p.images[sel.img]; mainImg.style.opacity = 1; }, 150);
    $$('.thumbs button').forEach((b, j) => { b.classList.toggle('is-active', j === sel.img); b.setAttribute('aria-selected', j === sel.img); });
  }
  $('.thumbs').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) setImg(+b.dataset.i); });
  $$('.gallery-nav').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); setImg(sel.img + +b.dataset.step); }));

  // ホバーズーム（PC） / クリックでライトボックス
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover) {
    main.addEventListener('mousemove', (e) => {
      const r = main.getBoundingClientRect();
      mainImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    });
    main.addEventListener('mouseenter', () => main.classList.add('is-zoom'));
    main.addEventListener('mouseleave', () => main.classList.remove('is-zoom'));
  } else {
    $('.zoom-hint').textContent = 'Tap to Zoom';
  }
  // swipe (mobile)
  let sx = null;
  main.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  main.addEventListener('touchend', (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) setImg(sel.img + (dx < 0 ? 1 : -1));
    sx = null;
  });

  const lb = $('#lightbox');
  const lbImg = $('#lbImg');
  let lbI = 0;
  const lbShow = (i) => { lbI = (i + p.images.length) % p.images.length; lbImg.src = p.images[lbI]; lbImg.alt = `${p.name} 画像${lbI + 1}`; $('#lbCount').textContent = `${lbI + 1} / ${p.images.length}`; };
  const lbOpen = () => { lbShow(sel.img); lb.classList.add('is-open'); document.documentElement.classList.add('is-locked'); $('#lbClose').focus(); };
  const lbClose = () => { lb.classList.remove('is-open'); document.documentElement.classList.remove('is-locked'); main.focus(); };
  main.addEventListener('click', (e) => { if (!e.target.closest('.gallery-nav')) lbOpen(); });
  main.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(); } });
  $('#lbClose').addEventListener('click', lbClose);
  $$('[data-lb]').forEach((b) => b.addEventListener('click', () => lbShow(lbI + +b.dataset.lb)));
  lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowRight') lbShow(lbI + 1);
    if (e.key === 'ArrowLeft') lbShow(lbI - 1);
  });
  if (p.images.length < 2) $$('[data-lb]').forEach((b) => { b.hidden = true; });

  /* --- options --- */
  $('.color-opts').addEventListener('click', (e) => {
    const b = e.target.closest('[data-color]'); if (!b) return;
    sel.color = b.dataset.color;
    $$('.color-opts button').forEach((x) => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-checked', on); });
    $('#colorVal').textContent = sel.color;
  });
  $('.size-opts').addEventListener('click', (e) => {
    const b = e.target.closest('[data-size]'); if (!b || b.disabled) return;
    sel.size = b.dataset.size;
    updateSize();
  });
  $('#sizeGuideLink').addEventListener('click', () => { $('#sizeGuide').open = true; });

  function maxQty() { return sel.size ? Math.min(p.stock[sel.size] || 0, 10) : 10; }
  function updateSize() {
    $$('.size-opts button').forEach((x) => { const on = x.dataset.size === sel.size; x.classList.toggle('is-active', on); x.setAttribute('aria-checked', on); });
    const msg = $('#stockMsg');
    msg.className = 'stock';
    if (sold) { msg.classList.add('out'); msg.textContent = '現在、すべてのサイズが在庫切れです'; return; }
    if (!sel.size) { msg.textContent = 'サイズを選択すると在庫状況が表示されます'; }
    else {
      const st = p.stock[sel.size];
      if (st <= 3) { msg.classList.add('low'); msg.textContent = `残りわずか（${sel.size}：残り${st}点）`; }
      else { msg.classList.add('ok'); msg.textContent = `在庫あり（${sel.size}）`; }
      $('#formNote').textContent = '';
    }
    setQty(sel.qty);
  }
  function setQty(v) {
    const m = maxQty();
    sel.qty = Math.max(1, Math.min(isNaN(v) ? 1 : v, m));
    $('#qInput').value = sel.qty;
    $('#qInput').max = m;
    $('#qDec').disabled = sel.qty <= 1;
    $('#qInc').disabled = sel.qty >= m;
  }
  $('#qDec').addEventListener('click', () => setQty(sel.qty - 1));
  $('#qInc').addEventListener('click', () => setQty(sel.qty + 1));
  $('#qInput').addEventListener('change', (e) => setQty(parseInt(e.target.value, 10)));
  updateSize();

  /* --- add to cart --- */
  function add() {
    if (!sel.size) {
      $('#formNote').textContent = 'サイズを選択してください。';
      $('.size-opts').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const inCart = Store.cart().find((i) => i.key === `${p.id}__${sel.color}__${sel.size}`);
    const already = inCart ? inCart.qty : 0;
    if (already + sel.qty > maxQty()) {
      $('#formNote').textContent = `在庫数を超えるため追加できません（カート内：${already}点 / 在庫：${p.stock[sel.size]}点）。`;
      return;
    }
    Store.addToCart(p.id, sel.color, sel.size, sel.qty);
    $('#formNote').textContent = '';
    $$('[data-cart-count]').forEach((b) => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
    toast(`カートに追加しました：${esc(p.name)}（${esc(sel.color)} / ${esc(sel.size)} × ${sel.qty}）`, { label: 'カートを見る', fn: () => openLayer('cart') });
  }
  $('#addBtn').addEventListener('click', add);
  $('#stickyAdd').addEventListener('click', add);

  // モバイル：購入ボタンが画面外に出たら固定バーを表示
  const sticky = $('#stickyBuy');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => sticky.classList.toggle('is-on', !en.isIntersecting && en.boundingClientRect.top < 0)).observe($('#addBtn'));
  }

  /* --- recommendations --- */
  const same = PRODUCTS.filter((x) => x.id !== p.id && x.category === p.category);
  const others = PRODUCTS.filter((x) => x.id !== p.id && x.category !== p.category && x.featured);
  $('#recoGrid').innerHTML = [...same, ...others].slice(0, 4).map((x) => cardHTML(x)).join('');

  /* --- recently viewed (localStorage) --- */
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem('kasane_recent_v1')) || []; } catch (e) { recent = []; }
  const shownRecent = recent.filter((id) => id !== p.id && getProduct(id)).slice(0, 4);
  if (shownRecent.length) {
    $('#recentWrap').hidden = false;
    $('#recentGrid').innerHTML = shownRecent.map((id) => cardHTML(getProduct(id))).join('');
  }
  try { localStorage.setItem('kasane_recent_v1', JSON.stringify([p.id, ...recent.filter((id) => id !== p.id)].slice(0, 8))); } catch (e) { /* noop */ }

  observeReveal();
});
