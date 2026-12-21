/* KASANE — Checkout flow (demo): shipping → confirm → complete */
document.addEventListener('DOMContentLoaded', () => {
  const { $, $$, yen, esc, Store, getProduct, FREE_SHIPPING, SHIPPING_FEE } = window.K;
  const root = $('#checkoutRoot');
  const PREFS = ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県', '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県', '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'];
  const SHIP = { standard: { label: '通常配送', note: '2〜4営業日以内に発送', fee: 0 }, express: { label: 'お急ぎ便', note: '最短翌日お届け', fee: 550 } };
  const PAY = { card: { label: 'クレジットカード', note: 'VISA / Mastercard / JCB / AMEX', fee: 0 }, later: { label: 'コンビニ後払い', note: '請求書到着後14日以内にお支払い', fee: 0 }, cod: { label: '代金引換', note: '手数料 330円', fee: 330 } };
  const TIMES = ['指定なし', '午前中', '14:00 – 16:00', '16:00 – 18:00', '18:00 – 20:00', '19:00 – 21:00'];

  let step = 'shipping';
  let data = Object.assign({ ship: 'standard', pay: 'card', time: '指定なし' }, Store.checkout());

  function totals() {
    const t = Store.totals();
    const ship = (t.subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE) + SHIP[data.ship].fee;
    const fee = PAY[data.pay].fee;
    return { subtotal: t.subtotal, ship, fee, total: t.subtotal + ship + fee };
  }

  function steps(cur) {
    const list = [['shipping', '1. お届け先'], ['confirm', '2. ご注文内容の確認'], ['complete', '3. 完了']];
    const idx = list.findIndex((s) => s[0] === cur);
    return `<ol class="steps" aria-label="購入手続きのステップ">${list.map((s, i) => `<li class="${i < idx ? 'is-done' : i === idx ? 'is-current' : ''}" ${i === idx ? 'aria-current="step"' : ''}>${s[1]}</li>`).join('')}</ol>`;
  }

  function summaryHTML() {
    const t = totals();
    return `<aside class="summary" aria-labelledby="sumTitle">
      <h2 id="sumTitle">Order Summary</h2>
      <div class="mini-lines">${Store.cart().map((i) => {
        const p = getProduct(i.id);
        return `<div class="line"><span class="line-img"><img src="${p.images[0]}" alt=""></span>
          <div class="line-info"><span class="line-name">${esc(p.name)}</span><p class="line-meta">${esc(i.color)} / ${esc(i.size)}</p>
          <div class="line-row"><span class="qty-label">数量 ${i.qty}</span><span class="line-price">${yen(p.price * i.qty)}</span></div></div></div>`;
      }).join('')}</div>
      <dl style="margin-top:16px">
        <dt>小計（税込）</dt><dd>${yen(t.subtotal)}</dd>
        <dt>送料${data.ship === 'express' ? '（お急ぎ便含む）' : ''}</dt><dd>${t.ship ? yen(t.ship) : '無料'}</dd>
        ${t.fee ? `<dt>代引手数料</dt><dd>${yen(t.fee)}</dd>` : ''}
      </dl>
      <dl class="total"><dt>合計（税込）</dt><dd>${yen(t.total)}</dd></dl>
      ${step === 'shipping' ? '<a href="cart.html" class="text-btn">カートに戻って編集する</a>' : ''}
    </aside>`;
  }

  const DEMO = '<div class="demo-banner"><strong>デモンストレーション</strong>：本サイトはWebサイト制作のデモです。入力内容はこのブラウザ内でのみ扱われ、実際の注文・決済・配送は一切行われません。クレジットカード番号などの決済情報は入力不要です。</div>';

  function field(id, label, opts = {}) {
    const v = data[id] != null ? esc(data[id]) : '';
    const req = opts.optional ? '<span class="opt-l">任意</span>' : '<span class="req">必須</span>';
    const input = opts.select
      ? `<div class="select"><select id="${id}" name="${id}"><option value="">選択してください</option>${opts.select.map((o) => `<option${data[id] === o ? ' selected' : ''}>${o}</option>`).join('')}</select></div>`
      : `<input id="${id}" name="${id}" type="${opts.type || 'text'}" value="${v}" ${opts.ac ? `autocomplete="${opts.ac}"` : ''} ${opts.ph ? `placeholder="${opts.ph}"` : ''} ${opts.mode ? `inputmode="${opts.mode}"` : ''}>`;
    return `<div class="field ${opts.full ? 'full' : ''}"><label for="${id}">${label}${req}</label>${input}${opts.hint ? `<p class="hint">${opts.hint}</p>` : ''}<p class="err" aria-live="polite"></p></div>`;
  }

  function renderShipping() {
    root.innerHTML = `${steps('shipping')}
      <div class="checkout-layout">
        <form id="shipForm" novalidate>
          ${DEMO}
          <section class="form-section">
            <h2>お客様情報</h2>
            <div class="form-grid">
              ${field('lastName', '姓', { ac: 'family-name', ph: '山田' })}
              ${field('firstName', '名', { ac: 'given-name', ph: '花子' })}
              ${field('lastKana', 'セイ（カナ）', { ph: 'ヤマダ' })}
              ${field('firstKana', 'メイ（カナ）', { ph: 'ハナコ' })}
              ${field('email', 'メールアドレス', { type: 'email', ac: 'email', ph: 'hanako@example.com', full: true })}
              ${field('tel', '電話番号', { type: 'tel', ac: 'tel', ph: '09012345678', mode: 'tel', hint: 'ハイフンなし・半角数字', full: true })}
            </div>
          </section>
          <section class="form-section">
            <h2>お届け先</h2>
            <div class="form-grid">
              ${field('zip', '郵便番号', { ac: 'postal-code', ph: '1500001', mode: 'numeric', hint: 'ハイフンなし7桁' })}
              ${field('pref', '都道府県', { select: PREFS })}
              ${field('city', '市区町村', { ac: 'address-level2', ph: '渋谷区神宮前', full: true })}
              ${field('addr1', '番地', { ac: 'address-line1', ph: '1-2-3', full: true })}
              ${field('addr2', '建物名・部屋番号', { ac: 'address-line2', optional: true, full: true })}
            </div>
          </section>
          <section class="form-section">
            <h2>配送方法</h2>
            <div class="radio-cards">${Object.entries(SHIP).map(([k, s]) => `
              <label class="radio-card"><input type="radio" name="ship" value="${k}" ${data.ship === k ? 'checked' : ''}><span><strong>${s.label}</strong><small>${s.note}</small></span><span class="price">${s.fee ? '+' + yen(s.fee) : '—'}</span></label>`).join('')}
            </div>
            <div class="form-grid" style="margin-top:16px">${field('time', 'お届け時間帯', { select: TIMES, optional: true })}</div>
          </section>
          <section class="form-section">
            <h2>お支払い方法</h2>
            <div class="radio-cards">${Object.entries(PAY).map(([k, s]) => `
              <label class="radio-card"><input type="radio" name="pay" value="${k}" ${data.pay === k ? 'checked' : ''}><span><strong>${s.label}</strong><small>${s.note}</small></span><span class="price">${s.fee ? '+' + yen(s.fee) : ''}</span></label>`).join('')}
            </div>
            <p class="hint" style="font-size:12px;color:var(--stone);margin-top:10px">※デモのため、カード情報の入力画面はありません。</p>
          </section>
          <div class="form-actions">
            <a href="cart.html" class="link-arrow" style="border:0">← カートに戻る</a>
            <button type="submit" class="btn btn-dark" style="min-width:260px">ご注文内容の確認へ</button>
          </div>
        </form>
        ${summaryHTML()}
      </div>`;

    const form = $('#shipForm');
    form.addEventListener('change', (e) => {
      if (e.target.name === 'ship' || e.target.name === 'pay') { collect(); rerenderSummary(); }
    });
    form.addEventListener('input', (e) => { const f = e.target.closest('.field'); if (f && f.classList.contains('is-invalid')) validateField(e.target); });
    form.addEventListener('focusout', (e) => { if (e.target.matches('input,select') && e.target.value) validateField(e.target); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      collect();
      const inputs = $$('input[id],select[id]', form);
      const bad = inputs.filter((i) => !validateField(i));
      if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      Store.saveCheckout(data);
      step = 'confirm'; render();
    });
  }

  function rerenderSummary() {
    const old = $('.summary');
    const tmp = document.createElement('div');
    tmp.innerHTML = summaryHTML();
    old.replaceWith(tmp.firstElementChild);
  }

  function collect() {
    const form = $('#shipForm');
    $$('input[id],select[id]', form).forEach((i) => { data[i.id] = i.value.trim(); });
    data.ship = form.querySelector('[name=ship]:checked').value;
    data.pay = form.querySelector('[name=pay]:checked').value;
  }

  const RULES = {
    lastName: (v) => v ? '' : '姓を入力してください。',
    firstName: (v) => v ? '' : '名を入力してください。',
    lastKana: (v) => !v ? 'セイを入力してください。' : /^[ァ-ヶー\s　]+$/.test(v) ? '' : '全角カタカナで入力してください。',
    firstKana: (v) => !v ? 'メイを入力してください。' : /^[ァ-ヶー\s　]+$/.test(v) ? '' : '全角カタカナで入力してください。',
    email: (v) => !v ? 'メールアドレスを入力してください。' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'メールアドレスの形式が正しくありません。',
    tel: (v) => !v ? '電話番号を入力してください。' : /^0\d{9,10}$/.test(v) ? '' : '0から始まる10〜11桁の半角数字で入力してください。',
    zip: (v) => !v ? '郵便番号を入力してください。' : /^\d{7}$/.test(v) ? '' : '半角数字7桁で入力してください（ハイフンなし）。',
    pref: (v) => v ? '' : '都道府県を選択してください。',
    city: (v) => v ? '' : '市区町村を入力してください。',
    addr1: (v) => v ? '' : '番地を入力してください。'
  };
  function validateField(el) {
    const rule = RULES[el.id];
    const f = el.closest('.field');
    if (!rule || !f) return true;
    // 全角数字を半角に
    if (['tel', 'zip'].includes(el.id)) el.value = el.value.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[-‐−ー\s]/g, '');
    const msg = rule(el.value.trim());
    f.classList.toggle('is-invalid', !!msg);
    el.setAttribute('aria-invalid', !!msg);
    f.querySelector('.err').textContent = msg;
    return !msg;
  }

  function renderConfirm() {
    const d = data;
    root.innerHTML = `${steps('confirm')}
      <div class="checkout-layout">
        <div>
          ${DEMO}
          <div class="confirm-block"><h3>お客様</h3><div>${esc(d.lastName)} ${esc(d.firstName)}（${esc(d.lastKana)} ${esc(d.firstKana)}）<br>${esc(d.email)}<br>${esc(d.tel)}</div><button type="button" class="text-btn" data-edit>変更</button></div>
          <div class="confirm-block"><h3>お届け先</h3><div>〒${esc(d.zip.slice(0, 3))}-${esc(d.zip.slice(3))}<br>${esc(d.pref)}${esc(d.city)}${esc(d.addr1)}${d.addr2 ? '<br>' + esc(d.addr2) : ''}</div><button type="button" class="text-btn" data-edit>変更</button></div>
          <div class="confirm-block"><h3>配送方法</h3><div>${SHIP[d.ship].label}（${SHIP[d.ship].note}）<br>時間帯：${esc(d.time || '指定なし')}</div><button type="button" class="text-btn" data-edit>変更</button></div>
          <div class="confirm-block"><h3>お支払い</h3><div>${PAY[d.pay].label}</div><button type="button" class="text-btn" data-edit>変更</button></div>
          <label class="agree" style="margin-top:28px"><input type="checkbox" id="agree"> <span><a href="legal.html" target="_blank">特定商取引法に基づく表記</a>・<a href="returns.html" target="_blank">返品・交換について</a>・<a href="privacy.html" target="_blank">プライバシーポリシー</a>に同意します</span></label>
          <p class="form-note" id="agreeErr" role="alert"></p>
          <div class="form-actions" style="margin-top:20px">
            <button type="button" class="link-arrow" style="border:0" data-edit>← お届け先の入力に戻る</button>
            <button type="button" class="btn btn-dark" id="placeOrder" style="min-width:260px">注文を確定する（デモ）</button>
          </div>
        </div>
        ${summaryHTML()}
      </div>`;
    $$('[data-edit]').forEach((b) => b.addEventListener('click', () => { step = 'shipping'; render(); }));
    $('#placeOrder').addEventListener('click', () => {
      if (!$('#agree').checked) { $('#agreeErr').textContent = '内容をご確認のうえ、同意にチェックを入れてください。'; return; }
      const btn = $('#placeOrder');
      btn.disabled = true; btn.textContent = '処理中…';
      setTimeout(() => {
        const now = new Date();
        const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
        const no = `KS-${ymd}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
        const t = totals();
        Store.addOrder({ no, date: now.toISOString(), items: Store.cart(), total: t.total, demo: true });
        data.lastOrder = { no, total: t.total, email: data.email };
        Store.clearCart();
        Store.saveCheckout({ lastName: data.lastName, firstName: data.firstName, lastKana: data.lastKana, firstKana: data.firstKana, email: data.email, tel: data.tel, zip: data.zip, pref: data.pref, city: data.city, addr1: data.addr1, addr2: data.addr2 });
        step = 'complete'; render();
      }, 900);
    });
  }

  function renderComplete() {
    const o = data.lastOrder;
    root.innerHTML = `${steps('complete')}
      <div class="complete">
        <span class="check-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        <p class="eyebrow">Thank you</p>
        <h2 class="display">ご注文を受け付けました</h2>
        <p class="order-no">デモ注文番号：${esc(o.no)}</p>
        <p>ご注文金額：<strong>${yen(o.total)}</strong>（税込）</p>
        <div class="demo-banner" style="text-align:left;margin:10px 0 0">これはデモの購入完了画面です。<strong>実際の注文・決済は行われておらず、商品は発送されません。</strong>確認メールも送信されません。</div>
        <div class="actions">
          <a href="shop.html" class="btn btn-dark">買い物を続ける</a>
          <a href="index.html" class="btn btn-line">トップページへ</a>
        </div>
      </div>`;
  }

  function render() {
    if (step !== 'complete' && !Store.cart().length) {
      root.innerHTML = `${steps('shipping')}<div class="empty-state"><p class="empty-title">カートに商品がありません</p><p>購入手続きを行うには、カートに商品を追加してください。</p><a href="shop.html" class="btn btn-dark">商品一覧へ</a></div>`;
      return;
    }
    if (step === 'shipping') renderShipping();
    if (step === 'confirm') renderConfirm();
    if (step === 'complete') renderComplete();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  render();
});
