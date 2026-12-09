/* KASANE — Favorites */
document.addEventListener('DOMContentLoaded', () => {
  const { $, Store, getProduct, cardHTML, on, observeReveal, toast } = window.K;
  const root = $('#favRoot');

  function render() {
    const ids = Store.favs();
    if (!ids.length) {
      root.innerHTML = `<div class="empty-state">
        <p class="empty-title">お気に入りはまだありません</p>
        <p>商品画像の右上にあるハートをクリックすると、ここに保存されます。</p>
        <a class="btn btn-dark" href="shop.html">商品を見る</a></div>`;
      return;
    }
    root.innerHTML = `
      <div class="fav-actions"><p class="result-count">${ids.length} items</p><button type="button" class="text-btn" id="favClear">すべて削除</button></div>
      <div class="grid">${ids.map((id) => cardHTML(getProduct(id), { reveal: false })).join('')}</div>`;
    $('#favClear').addEventListener('click', () => {
      const backup = Store.favs();
      backup.forEach((id) => Store.toggleFav(id));
      toast('お気に入りをすべて削除しました', { label: '元に戻す', fn: () => backup.forEach((id) => { if (!Store.isFav(id)) Store.toggleFav(id); }) });
    });
    observeReveal(root);
  }
  on('fav', render);
  render();
});
