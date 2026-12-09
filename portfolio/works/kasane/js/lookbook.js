/* KASANE — Lookbook gallery + lightbox */
document.addEventListener('DOMContentLoaded', () => {
  const { $, $$, yen, esc, getProduct, observeReveal } = window.K;
  const { LOOKS } = window.KASANE_DATA;

  $('#looks').innerHTML = LOOKS.map((l, i) => `
    <article class="look reveal" id="${l.id}">
      <button type="button" class="look-img" data-i="${i}" aria-label="${l.title}を拡大表示"><img src="${l.image}" alt="${esc(l.title)}：${esc(l.note)}" loading="lazy"></button>
      <div class="look-meta"><h3>${l.title}</h3><p>${esc(l.note)}</p></div>
      <div class="look-items">
        ${l.products.map(getProduct).filter(Boolean).map((p) => `
          <a class="look-item" href="product.html?id=${p.id}">
            <img src="${p.images[0]}" alt="" loading="lazy">
            <span>${esc(p.name)}</span><small>${yen(p.price)}</small>
          </a>`).join('')}
      </div>
    </article>`).join('');
  observeReveal();

  // ハッシュで指定されたルックへスクロール
  if (location.hash) {
    const t = document.querySelector(location.hash);
    if (t) setTimeout(() => { t.classList.add('is-in'); window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }, 700);
  }

  const lb = $('#lightbox');
  const img = $('#lbImg');
  let cur = 0;
  const show = (i) => { cur = (i + LOOKS.length) % LOOKS.length; img.src = LOOKS[cur].image; img.alt = LOOKS[cur].title; $('#lbCount').textContent = `${LOOKS[cur].title}  —  ${cur + 1} / ${LOOKS.length}`; };
  const open = (i) => { show(i); lb.classList.add('is-open'); document.documentElement.classList.add('is-locked'); $('#lbClose').focus(); };
  const close = () => { lb.classList.remove('is-open'); document.documentElement.classList.remove('is-locked'); };
  $$('.look-img').forEach((b) => b.addEventListener('click', () => open(+b.dataset.i)));
  $('#lbClose').addEventListener('click', close);
  $('#lbPrev').addEventListener('click', () => show(cur - 1));
  $('#lbNext').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'ArrowLeft') show(cur - 1);
  });
});
