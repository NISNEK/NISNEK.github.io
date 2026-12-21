/* KASANE — Product list (filter / sort / search / load more) */
document.addEventListener('DOMContentLoaded', () => {
  const { $, $$, cardHTML, observeReveal, params, getCategory, esc, stockTotal, searchProducts, ICON } = window.K;
  const { PRODUCTS, CATEGORIES } = window.KASANE_DATA;
  const PER_PAGE = 12;

  const p = params();
  const state = {
    cat: p.get('cat') || 'all',
    q: p.get('q') || '',
    sort: p.get('sort') || 'recommend',
    genders: [],
    colors: [],
    min: '', max: '',
    onlyNew: p.get('new') === '1',
    inStock: false,
    shown: PER_PAGE
  };
  if (state.cat !== 'all' && !getCategory(state.cat)) state.cat = 'all';

  /* --- build filter UI --- */
  const cats = [{ id: 'all', name: 'All' }, ...CATEGORIES];
  $('#shopCats').innerHTML = cats.map((c) => {
    const n = c.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((x) => x.category === c.id).length;
    return `<button type="button" data-cat="${c.id}" aria-pressed="false">${c.name}<small>${n}</small></button>`;
  }).join('');

  $('#fGender').innerHTML = ['WOMEN', 'MEN', 'UNISEX'].map((g) => `<label class="check"><input type="checkbox" value="${g}" data-g> ${g === 'WOMEN' ? 'Women' : g === 'MEN' ? 'Men' : 'Unisex'}</label>`).join('');
  const colorMap = new Map();
  PRODUCTS.forEach((x) => x.colors.forEach((c) => colorMap.set(c.name, c.hex)));
  $('#fColor').innerHTML = [...colorMap].map(([n, h]) => `<label title="${n}"><input type="checkbox" value="${n}" data-c aria-label="${n}"><span style="background:${h}"></span></label>`).join('');

  $('#shopSearch').value = state.q;
  $('#sortSelect').value = state.sort;
  $('#fNew').checked = state.onlyNew;

  /* --- logic --- */
  function filtered() {
    let list = state.q ? searchProducts(state.q) : PRODUCTS.slice();
    if (state.cat !== 'all') list = list.filter((x) => x.category === state.cat);
    if (state.genders.length) list = list.filter((x) => state.genders.includes(x.gender));
    if (state.colors.length) list = list.filter((x) => x.colors.some((c) => state.colors.includes(c.name)));
    const min = parseInt(state.min, 10); const max = parseInt(state.max, 10);
    if (!isNaN(min)) list = list.filter((x) => x.price >= min);
    if (!isNaN(max)) list = list.filter((x) => x.price <= max);
    if (state.onlyNew) list = list.filter((x) => x.isNew);
    if (state.inStock) list = list.filter((x) => stockTotal(x) > 0);
    const s = state.sort;
    if (s === 'new') list.sort((a, b) => b.date.localeCompare(a.date));
    else if (s === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (s === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (s === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => (b.featured - a.featured) || (b.isNew - a.isNew) || a.id.localeCompare(b.id));
    return list;
  }

  function syncURL() {
    const u = new URLSearchParams();
    if (state.cat !== 'all') u.set('cat', state.cat);
    if (state.q) u.set('q', state.q);
    if (state.sort !== 'recommend') u.set('sort', state.sort);
    if (state.onlyNew) u.set('new', '1');
    const qs = u.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) { /* file:// may restrict */ }
  }

  function render(resetPaging) {
    if (resetPaging) state.shown = PER_PAGE;
    const list = filtered();
    const grid = $('#productGrid');
    const cat = state.cat === 'all' ? null : getCategory(state.cat);

    document.querySelector('.page-hero .display').textContent = state.onlyNew && !cat ? 'New In' : cat ? cat.name : 'All Items';
    document.title = `${cat ? cat.name : state.onlyNew ? 'New In' : 'Shop'} — KASANE`;
    const curr = document.querySelector('.breadcrumb [aria-current]');
    if (curr) curr.textContent = cat ? cat.name : 'Shop';
    $$('#shopCats button').forEach((b) => { const on = b.dataset.cat === state.cat; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });

    $('#resultCount').textContent = `${list.length} items`;

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <p class="empty-title">該当する商品が見つかりませんでした</p>
        <p>${state.q ? `「${esc(state.q)}」に一致する商品はありません。` : ''}キーワードを変えるか、絞り込み条件を減らしてお試しください。</p>
        <button type="button" class="btn btn-dark" id="emptyReset">条件をすべてクリア</button></div>`;
      $('#emptyReset').addEventListener('click', resetAll);
      $('#loadMore').innerHTML = '';
    } else {
      const visible = list.slice(0, state.shown);
      grid.innerHTML = visible.map((x) => cardHTML(x)).join('');
      const remain = list.length - visible.length;
      $('#loadMore').innerHTML = `
        <p>${visible.length} / ${list.length} items</p>
        <span class="progress"><i style="width:${(visible.length / list.length) * 100}%"></i></span>
        ${remain > 0 ? `<button type="button" class="btn btn-line" id="moreBtn">さらに表示（${Math.min(remain, PER_PAGE)}件）</button>` : ''}`;
      const more = $('#moreBtn');
      if (more) more.addEventListener('click', () => { state.shown += PER_PAGE; render(false); });
    }
    renderActive();
    syncURL();
    observeReveal(grid);
  }

  function renderActive() {
    const chips = [];
    if (state.q) chips.push(['q', `検索：${state.q}`]);
    state.genders.forEach((g) => chips.push(['g:' + g, g]));
    state.colors.forEach((c) => chips.push(['c:' + c, c]));
    if (state.min) chips.push(['min', `¥${Number(state.min).toLocaleString()}〜`]);
    if (state.max) chips.push(['max', `〜¥${Number(state.max).toLocaleString()}`]);
    if (state.onlyNew) chips.push(['new', '新着のみ']);
    if (state.inStock) chips.push(['stock', '在庫ありのみ']);
    $('#activeFilters').innerHTML = chips.map(([k, l]) => `<button type="button" data-rm="${esc(k)}" aria-label="${esc(l)}の条件を解除">${esc(l)}</button>`).join('');
    const n = state.genders.length + state.colors.length + (state.min ? 1 : 0) + (state.max ? 1 : 0) + (state.onlyNew ? 1 : 0) + (state.inStock ? 1 : 0);
    $('#filterCount').textContent = n ? `(${n})` : '';
  }

  function resetAll() {
    Object.assign(state, { cat: 'all', q: '', genders: [], colors: [], min: '', max: '', onlyNew: false, inStock: false });
    $('#shopSearch').value = ''; $('#fMin').value = ''; $('#fMax').value = '';
    $$('[data-g],[data-c]').forEach((i) => { i.checked = false; });
    $('#fNew').checked = false; $('#fStock').checked = false;
    render(true);
  }

  /* --- events --- */
  $('#shopCats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    state.cat = b.dataset.cat; render(true);
  });
  let t;
  $('#shopSearch').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { state.q = e.target.value.trim(); render(true); }, 200); });
  $('#sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; render(true); });
  $('#filterToggle').addEventListener('click', (e) => {
    const panel = $('#filterPanel');
    panel.hidden = !panel.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!panel.hidden));
  });
  $('#filterPanel').addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches('[data-g]')) state.genders = $$('[data-g]:checked').map((i) => i.value);
    if (el.matches('[data-c]')) state.colors = $$('[data-c]:checked').map((i) => i.value);
    if (el.id === 'fNew') state.onlyNew = el.checked;
    if (el.id === 'fStock') state.inStock = el.checked;
    if (el.id === 'fMin' || el.id === 'fMax') { state.min = $('#fMin').value; state.max = $('#fMax').value; }
    render(true);
  });
  $('#filterReset').addEventListener('click', resetAll);
  $('#activeFilters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    const k = b.dataset.rm;
    if (k === 'q') { state.q = ''; $('#shopSearch').value = ''; }
    else if (k.startsWith('g:')) { state.genders = state.genders.filter((x) => x !== k.slice(2)); $$(`[data-g][value="${k.slice(2)}"]`).forEach((i) => { i.checked = false; }); }
    else if (k.startsWith('c:')) { state.colors = state.colors.filter((x) => x !== k.slice(2)); $$('[data-c]').forEach((i) => { if (i.value === k.slice(2)) i.checked = false; }); }
    else if (k === 'min') { state.min = ''; $('#fMin').value = ''; }
    else if (k === 'max') { state.max = ''; $('#fMax').value = ''; }
    else if (k === 'new') { state.onlyNew = false; $('#fNew').checked = false; }
    else if (k === 'stock') { state.inStock = false; $('#fStock').checked = false; }
    render(true);
  });

  render(true);
});
