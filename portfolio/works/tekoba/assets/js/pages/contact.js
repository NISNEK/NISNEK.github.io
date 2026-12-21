/* お問い合わせフォーム：リアルタイム入力チェック → 確認画面 → 送信 → 完了
   ------------------------------------------------------------
   ▼ 送信先の設定
   FORM_ENDPOINT にフォーム受付サービス（Formspree / Googleフォーム連携 / 自社API など）の
   URLを設定すると、そのURLへ JSON で POST 送信します。
   空のままの場合は、送信内容をこのブラウザの localStorage（tekoba:inquiries）に保存して完了画面を表示します。 */
const FORM_ENDPOINT = "";

(() => {
  const form = $("#contact-form"), DRAFT = "tekoba:contact-draft";
  const F = n => form.elements[n];
  const sel = F("work");
  sel.innerHTML += WORKS.map(w => `<option value="${w.id}">${esc(w.title)}</option>`).join("");

  /* ----- 入力ルール ----- */
  const rules = {
    type: v => v ? "" : "お問い合わせの種類を選択してください",
    name: v => !v.trim() ? "お名前を入力してください" : v.trim().length > 40 ? "40文字以内で入力してください" : "",
    kana: v => !v.trim() ? "フリガナを入力してください" : /^[ァ-ヶー\s　]+$/.test(v.trim()) ? "" : "全角カタカナで入力してください",
    email: v => !v.trim() ? "メールアドレスを入力してください" : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "メールアドレスの形式が正しくありません（例：hanako@example.com）",
    email2: v => !v.trim() ? "確認用のメールアドレスを入力してください" : v.trim() !== F("email").value.trim() ? "メールアドレスが一致しません" : "",
    tel: v => { if (!v.trim()) return ""; const d = v.normalize("NFKC").replace(/[-\s()]/g, ""); return /^0\d{9,10}$/.test(d) ? "" : "電話番号の形式が正しくありません（例：090-1234-5678）"; },
    message: v => { const n = v.trim().length; return !n ? "お問い合わせ内容を入力してください" : n < 10 ? `あと${10 - n}文字以上入力してください（10文字以上）` : n > 1000 ? `1000文字以内で入力してください（現在${n}文字）` : ""; },
    agree: (v, el) => el.checked ? "" : "個人情報の取り扱いへの同意が必要です"
  };
  const labels = { type: "お問い合わせの種類", work: "関連する作品", name: "お名前", kana: "フリガナ", email: "メールアドレス", tel: "電話番号", message: "お問い合わせ内容" };
  const touched = new Set();

  function value(name) { const el = F(name); return el instanceof RadioNodeList ? el.value : el.type === "checkbox" ? el.checked : el.value; }
  function check(name, show = true) {
    const el = F(name), msg = rules[name](el instanceof RadioNodeList ? el.value : el.value, el);
    const field = $(`[data-field="${name}"]`), err = $(`#${name}-err`);
    if (show) {
      field.classList.toggle("has-error", !!msg);
      field.classList.toggle("is-valid", !msg && name !== "agree" && name !== "type" && String(value(name)).trim() !== "");
      err.innerHTML = msg ? `${icon("alert", 'style="width:16px;height:16px;flex:none"')}${esc(msg)}` : "";
      const inputs = el instanceof RadioNodeList ? [...el] : [el];
      inputs.forEach(i => { i.setAttribute("aria-invalid", !!msg); msg ? i.setAttribute("aria-describedby", `${name}-err`) : i.removeAttribute("aria-describedby"); });
    }
    return msg;
  }

  /* ----- 入力中のチェック（一度触った項目のみ。未入力のうちから赤くしない） ----- */
  form.addEventListener("focusout", e => { const n = e.target.name; if (rules[n] && e.target.type !== "radio") { touched.add(n); check(n); } });
  form.addEventListener("input", e => {
    const n = e.target.name;
    if (n === "message") updateCount();
    if (touched.has(n) || $(`[data-field="${n}"]`)?.classList.contains("has-error")) check(n);
    if (n === "email" && touched.has("email2")) check("email2");
    saveDraft();
  });
  form.addEventListener("change", e => { const n = e.target.name; if (n === "type" || n === "agree") { touched.add(n); check(n); } saveDraft(); });

  function updateCount() {
    const n = F("message").value.trim().length, c = $("#msg-count");
    c.textContent = `${n} / 1000`; c.classList.toggle("over", n > 1000);
  }

  /* ----- 下書きの一時保存（sessionStorage） ----- */
  const draftFields = ["type", "work", "name", "kana", "email", "email2", "tel", "message"];
  function saveDraft() { try { sessionStorage.setItem(DRAFT, JSON.stringify(Object.fromEntries(draftFields.map(n => [n, value(n)])))); } catch (e) {} }
  function loadDraft() {
    let d = null; try { d = JSON.parse(sessionStorage.getItem(DRAFT)); } catch (e) {}
    if (d) draftFields.forEach(n => { if (d[n] != null) F(n).value = d[n]; });
    // 作品ページの「質問する」から来た場合は作品と種類を自動入力
    const w = new URLSearchParams(location.search).get("work");
    if (w && getWork(w)) { sel.value = w; if (!F("type").value) F("type").value = "作り方について"; }
    updateCount();
  }

  /* ----- STEP 切り替え ----- */
  const steps = $$("#form-steps li");
  function goStep(i) {
    steps.forEach((li, k) => { li.classList.toggle("is-current", k === i); li.classList.toggle("is-done", k < i); });
    form.hidden = i !== 0; $("#confirm").hidden = i !== 1; $("#complete").hidden = i !== 2;
    $(".form-card").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ----- 確認画面へ ----- */
  form.addEventListener("submit", e => {
    e.preventDefault();
    const errors = Object.keys(rules).map(n => [n, check(n)]).filter(([, m]) => m);
    Object.keys(rules).forEach(n => touched.add(n));
    const sum = $("#error-summary");
    if (errors.length) {
      sum.innerHTML = `<strong>${errors.length}件の入力内容をご確認ください。</strong><ul>${errors.map(([n, m]) => `<li><a href="#" data-go="${n}">${esc(m)}</a></li>`).join("")}</ul>`;
      sum.classList.add("is-show"); sum.focus();
      return;
    }
    sum.classList.remove("is-show");
    const rows = ["type", "work", "name", "kana", "email", "tel", "message"].map(n => {
      let v = value(n); if (n === "work") v = v ? getWork(v).title : "選択なし"; if (n === "tel" && !v) v = "未入力";
      return `<tr><th scope="row">${labels[n]}</th><td>${esc(String(v).trim())}</td></tr>`;
    }).join("");
    $("#confirm-body").innerHTML = rows; $("#send-err").textContent = "";
    goStep(1);
  });
  $("#error-summary").addEventListener("click", e => {
    const a = e.target.closest("[data-go]"); if (!a) return; e.preventDefault();
    const el = F(a.dataset.go); (el instanceof RadioNodeList ? el[0] : el).focus();
  });
  $("#back").addEventListener("click", () => goStep(0));

  /* ----- 送信 ----- */
  $("#send").addEventListener("click", async () => {
    const btn = $("#send"), back = $("#back");
    btn.disabled = back.disabled = true; btn.innerHTML = `<span class="spinner"></span>送信中…`;
    const receipt = "TK-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    const payload = { receipt, sentAt: new Date().toISOString(), ...Object.fromEntries(["type", "work", "name", "kana", "email", "tel", "message"].map(n => [n, String(value(n)).trim()])) };
    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error(res.status);
      } else {
        await new Promise(r => setTimeout(r, 900));
        const log = store.get("tekoba:inquiries", []); log.push(payload); store.set("tekoba:inquiries", log);
      }
      $("#receipt-no").textContent = receipt;
      try { sessionStorage.removeItem(DRAFT); } catch (e) {}
      form.reset(); touched.clear(); $$(".field", form).forEach(f => f.classList.remove("is-valid", "has-error")); updateCount();
      goStep(2); $("#complete").focus({ preventScroll: true });
    } catch (err) {
      $("#send-err").textContent = "送信に失敗しました。通信環境をご確認のうえ、もう一度お試しください。";
      $("#send-err").style.display = "block";
    } finally {
      btn.disabled = back.disabled = false; btn.textContent = "送信する";
    }
  });

  loadDraft();
})();
