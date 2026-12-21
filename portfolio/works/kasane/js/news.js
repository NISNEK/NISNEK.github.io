/* KASANE — News */
document.addEventListener('DOMContentLoaded', () => {
  const { $, esc, observeReveal } = window.K;
  const { NEWS } = window.KASANE_DATA;
  $('#newsRoot').innerHTML = NEWS.map((n) => `
    <article class="article reveal" id="${n.id}">
      <img src="${n.image}" alt="" loading="lazy">
      <div>
        <div class="meta"><time class="news-date">${n.date}</time><span class="news-tag">${n.tag}</span></div>
        <h2>${esc(n.title)}</h2>
        ${n.body.map((b) => `<p>${esc(b)}</p>`).join('')}
      </div>
    </article>`).join('');
  observeReveal();
  if (location.hash) {
    const t = document.querySelector(location.hash);
    if (t) setTimeout(() => { t.classList.add('is-in'); window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }, 700);
  }
});
