/* KASANE — Cart page */
document.addEventListener('DOMContentLoaded', () => {
  const { $, yen, Store, cartLinesHTML, bindLines, on, cardHTML, observeReveal, FREE_SHIPPING } = window.K;
  const { PRODUCTS } = window.KASANE_DATA;
  const root = $('#cartRoot');

  function render() {
    const items = Store.cart();
    if (!items.length) {
      root.innerHTML = `
        <div class="empty-state">
          <p class="empty-title">カートに商品がありません</p>
          <p>まだ何も重ねられていません。今季のアイテムからお気に入りを見つけてください。</p>
          <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
            <a class="btn btn-dark" href="shop.html">商品一覧へ</a>
            <a class="btn btn-line" href="favorites.html">お気に入りを見る</a>
          </div>
        </div>
        <div class="section-head" style="margin-top:40px"><h2 class="section-title" style="font-size:clamp(28px,3vw,40px)">Featured<small>おすすめアイテム</small></h2></div>
        <div class="grid" style="padding-bottom:120px">${PRODUCTS.filter((p) => p.featured).slice(0, 4).map((p) => cardHTML(p)).join('')}</div>`;
      observeReveal(root);
      return;
    }
    const t = Store.totals();
    const rest = FREE_SHIPPING - t.subtotal;
    root.innerHTML = `
      <div class="cart-layout">
        <div>
          <div class="ship-meter" style="margin-bottom:10px">
            <p>${rest > 0 ? `あと <strong>${yen(rest)}</strong> のお買い上げで送料無料になります` : '送料無料の対象です'}</p>
            <span class="meter"><i style="width:${Math.min(100, (t.subtotal / FREE_SHIPPING) * 100)}%"></i></span>
          </div>
          <div id="cartLines">${cartLinesHTML(false)}</div>
          <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:24px">
            <a href="shop.html" class="link-arrow">Continue Shopping</a>
            <button type="button" class="text-btn" id="clearCart">カートを空にする</button>
          </div>
        </div>
        <aside class="summary" aria-labelledby="sumTitle">
          <h2 id="sumTitle">Order Summary</h2>
          <dl>
            <dt>商品点数</dt><dd>${Store.count()}点</dd>
            <dt>小計（税込）</dt><dd>${yen(t.subtotal)}</dd>
            <dt>送料</dt><dd>${t.shipping ? yen(t.shipping) : '無料'}</dd>
          </dl>
          <dl class="total"><dt>合計（税込）</dt><dd>${yen(t.total)}</dd></dl>
          <a href="checkout.html" class="btn btn-dark btn-block">購入手続きへ進む</a>
          <a href="shop.html" class="btn btn-line btn-block">買い物を続ける</a>
          <p class="summary-note">※本サイトはデモです。購入手続きを進めても実際の注文・決済は行われません。<br>※カート内容はこのブラウザに保存されます。</p>
        </aside>
      </div>`;
    $('#clearCart').addEventListener('click', () => {
      const backup = Store.cart();
      Store.clearCart();
      window.K.toast('カートを空にしました', { label: '元に戻す', fn: () => Store.saveCart(backup) });
    });
  }

  bindLines(root, render);
  on('cart', render);
  render();
});
