/* KASANE — Home */
document.addEventListener('DOMContentLoaded', () => {
  const { $, $$, cardHTML, observeReveal, getProduct, esc } = window.K;
  const { PRODUCTS, CATEGORIES, LOOKS, NEWS } = window.KASANE_DATA;

  /* hero slideshow */
  const slides = $$('.hero-slide');
  const dots = $$('.hero-dots button');
  let cur = 0;
  let timer;
  const go = (i) => {
    slides[cur].classList.remove('is-active'); dots[cur].classList.remove('is-active');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('is-active'); dots[cur].classList.add('is-active');
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => go(cur + 1), 6000); };
  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); auto(); }));
  auto();

  /* new arrivals */
  const news = PRODUCTS.filter((p) => p.isNew).sort((a, b) => b.date.localeCompare(a.date));
  $('#newGrid').innerHTML = news.map((p) => cardHTML(p)).join('');

  /* featured */
  const feat = PRODUCTS.filter((p) => p.featured && p.id !== 'k-001').slice(0, 4);
  $('#featuredGrid').innerHTML = feat.map((p) => cardHTML(p)).join('');

  /* category list */
  $('#catList').innerHTML = CATEGORIES.map((c) => `<a href="shop.html?cat=${c.id}">${c.name} <small>(${PRODUCTS.filter((p) => p.category === c.id).length})</small></a>`).join('');

  /* look strip */
  $('#lookStrip').innerHTML = LOOKS.slice(0, 4).map((l) => `
    <a class="reveal" href="lookbook.html#${l.id}"><img src="${l.image}" alt="${esc(l.title)}" loading="lazy"><span>${l.title}</span></a>`).join('');

  /* news */
  $('#newsList').innerHTML = NEWS.map((n) => `
    <a class="news-item" href="news.html#${n.id}">
      <time class="news-date">${n.date}</time>
      <span class="news-tag">${n.tag}</span>
      <span class="news-title">${esc(n.title)}</span>
      <span class="news-thumb"><img src="${n.image}" alt="" loading="lazy"></span>
    </a>`).join('');

  observeReveal();
});
