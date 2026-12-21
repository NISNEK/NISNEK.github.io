/* KENSHIN KAWAGOE Portfolio — main.js
   本文は index.html に書き出し済み（tools/build.js）。
   ここではメニュー・スクロール演出・現在地表示・アドレスのコピーだけを扱います。 */
(() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* スマートフォンのメニュー */
  const btn = $("#menuBtn"), nav = $("#nav");
  const setMenu = on => {
    document.body.classList.toggle("menu-open", on);
    btn.setAttribute("aria-expanded", String(on));
    btn.setAttribute("aria-label", on ? "メニューを閉じる" : "メニューを開く");
  };
  btn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); btn.focus(); } });

  /* スクロールで控えめに表示（動きを減らす設定では何もしない） */
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".rv").forEach(el => io.observe(el));
  } else {
    document.querySelectorAll(".rv").forEach(el => el.classList.add("in"));
  }

  /* 現在のセクションをメニューに表示 */
  const links = [...nav.querySelectorAll("a")];
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => {
      const on = a.getAttribute("href") === "#" + e.target.id;
      a.classList.toggle("on", on);
      on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
    });
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach(s => so.observe(s));

  /* メールアドレスのコピー（JavaScript が使えるときだけボタンを表示） */
  const copy = $("#copy"), msg = $("#copyMsg");
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(copy.dataset.email); msg.textContent = "メールアドレスをコピーしました"; }
      catch { msg.textContent = "コピーできませんでした：" + copy.dataset.email; }
      setTimeout(() => (msg.textContent = ""), 3000);
    });
  }
})();
