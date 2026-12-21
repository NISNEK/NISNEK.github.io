/* KASANE — Contact form validation */
document.addEventListener('DOMContentLoaded', () => {
  const { $, $$, esc } = window.K;
  const form = $('#contactForm');
  const msg = $('#cMsg');

  msg.addEventListener('input', () => { $('#cCount').textContent = msg.value.length; });

  const rules = {
    cName: (v) => !v ? 'お名前を入力してください。' : v.length > 50 ? '50文字以内で入力してください。' : '',
    cEmail: (v) => !v ? 'メールアドレスを入力してください。' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'メールアドレスの形式が正しくありません。',
    cEmail2: (v) => !v ? '確認用メールアドレスを入力してください。' : v !== $('#cEmail').value.trim() ? 'メールアドレスが一致しません。' : '',
    cOrder: (v) => !v || /^KS-\d{8}-\d{4}$/i.test(v) ? '' : '注文番号の形式が正しくありません（例：KS-20261208-0001）。',
    cType: (v) => v ? '' : 'お問い合わせ種別を選択してください。',
    cMsg: (v) => !v ? 'お問い合わせ内容を入力してください。' : v.length < 10 ? '10文字以上で入力してください。' : '',
    cAgree: (_, el) => el.checked ? '' : 'プライバシーポリシーへの同意が必要です。'
  };
  function check(el) {
    const fn = rules[el.id]; if (!fn) return true;
    const m = fn(el.value.trim(), el);
    const f = el.closest('.field');
    f.classList.toggle('is-invalid', !!m);
    el.setAttribute('aria-invalid', !!m);
    f.querySelector('.err').textContent = m;
    return !m;
  }
  form.addEventListener('focusout', (e) => { if (rules[e.target.id] && e.target.value) check(e.target); });
  form.addEventListener('input', (e) => { const f = e.target.closest('.field'); if (f && f.classList.contains('is-invalid')) check(e.target); });
  form.addEventListener('change', (e) => { if (e.target.id === 'cAgree' || e.target.id === 'cType') check(e.target); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const els = Object.keys(rules).map((id) => $('#' + id));
    const bad = els.filter((el) => !check(el));
    if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = '送信中…';
    setTimeout(() => {
      const name = $('#cName').value.trim();
      const email = $('#cEmail').value.trim();
      const type = $('#cType').value;
      $('#contactRoot').innerHTML = `
        <div class="form-success" role="status">
          <p class="eyebrow">Thank you</p>
          <h2 class="display">送信が完了しました</h2>
          <p>${esc(name)} 様、お問い合わせありがとうございます。<br>種別：${esc(type)}<br>ご入力のメールアドレス（${esc(email)}）宛に、2営業日以内にご連絡いたします。</p>
          <p style="font-size:12px;color:var(--stone)">※本サイトはデモのため、実際にはお問い合わせ内容は送信されず、返信メールも届きません。</p>
          <a href="index.html" class="btn btn-dark" style="margin-top:10px">トップページへ</a>
        </div>`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 800);
  });
  $$('input,select,textarea', form).forEach(() => {});
});
