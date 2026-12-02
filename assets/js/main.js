/* Kenshin Kawagoe Portfolio — main.js
   data.js の内容を描画。イラストはすべて自作SVG（下の ICON）。 */
(() => {
  const D = window.DATA, P = D.profile;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ' target="_blank"';
  const age = b => { const d = new Date(b), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a; };
  const pad = n => String(n).padStart(2, "0");

  /* ---------- 自作イラスト（線＝ネイビー／面＝オレンジの淡色） ---------- */
  const S = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const blob = (cx = 46, cy = 44, r = 22) => `<circle cx="${cx}" cy="${cy}" r="${r}" class="ill-blob"/>`;
  const ICON = {
    spark: `${blob(48, 36)}<path ${S} d="M40 54h12M41 60h10M46 66h0"/><path ${S} d="M46 14a16 16 0 0 0-9 29c2 2 3 4 3 7v4h12v-4c0-3 1-5 3-7a16 16 0 0 0-9-29z"/><path ${S} d="M46 4v4M22 16l3 3M70 16l-3 3M14 32h4M74 32h4"/>`,
    people: `${blob(52, 46)}<circle ${S} cx="30" cy="28" r="9"/><path ${S} d="M14 62c0-10 7-17 16-17s16 7 16 17"/><circle ${S} cx="56" cy="30" r="8"/><path ${S} d="M48 46c3-2 5-3 8-3 9 0 15 7 15 17"/>`,
    flag: `${blob(40, 50)}<path ${S} d="M8 68l22-30 12 14 10-12 20 28z"/><path ${S} d="M52 40V10"/><path d="M52 10h18l-5 6 5 6H52z" class="ill-fill"/>`,
    search: `${blob(36, 34)}<circle ${S} cx="34" cy="34" r="18"/><path ${S} d="M47 47l18 18"/><path ${S} d="M26 30a9 9 0 0 1 8-6"/>`,
    book: `${blob(44, 40)}<path ${S} d="M40 22c-8-5-18-6-28-5v44c10-1 20 0 28 5 8-5 18-6 28-5V17c-10-1-20 0-28 5z"/><path ${S} d="M40 22v44"/><path ${S} d="M20 30h12M20 38h12M48 30h12"/>`,
    code: `${blob(42, 42)}<rect ${S} x="8" y="14" width="64" height="48" rx="6"/><path ${S} d="M8 24h64"/><path ${S} d="M30 36l-8 8 8 8M50 36l8 8-8 8M43 32l-6 24"/>`,
    plane: `${blob(30, 50)}<path ${S} d="M6 36l66-26-18 58-14-20z"/><path ${S} d="M40 48l32-38"/><path ${S} d="M40 48l-4 16 10-8"/>`,
    loop: `${blob(40, 40)}<path ${S} d="M62 32A24 24 0 0 0 18 30"/><path ${S} d="M18 48a24 24 0 0 0 44 2"/><path ${S} d="M62 18v14H48M18 62V48h14"/>`,
    server: `${blob(48, 44)}<rect ${S} x="14" y="10" width="52" height="18" rx="4"/><rect ${S} x="14" y="32" width="52" height="18" rx="4"/><path ${S} d="M22 19h0M30 19h0M22 41h0M30 41h0M46 19h12M46 41h12M40 50v12M24 66h32"/>`,
    browser: `${blob(50, 46)}<rect ${S} x="8" y="12" width="64" height="50" rx="6"/><path ${S} d="M8 22h64M14 17h0M20 17h0"/><path ${S} d="M18 52l12-12 8 7 14-15 10 8"/>`,
    pen: `${blob(44, 44)}<path ${S} d="M54 10l16 16-36 36H18V46z"/><path ${S} d="M46 18l16 16"/><path ${S} d="M18 62l-8 8"/>`,
    cup: `${blob(38, 46)}<path ${S} d="M14 32h42v14a18 18 0 0 1-18 18h-6a18 18 0 0 1-18-18z"/><path ${S} d="M56 36h4a8 8 0 0 1 0 16h-5"/><path ${S} d="M26 22c-3-4 3-6 0-10M36 22c-3-4 3-6 0-10M46 22c-3-4 3-6 0-10M10 70h52"/>`,
  };
  /* 大きめのシーンイラスト */
  const SCENE = {
    auto: `<circle cx="150" cy="110" r="86" class="ill-blob"/><g ${S}>
      <rect x="40" y="40" width="96" height="120" rx="8"/><path d="M58 66h60M58 84h60M58 102h40M58 120h52"/>
      <path d="M136 100h40" stroke-dasharray="3 7"/><path d="M168 92l10 8-10 8"/>
      <circle cx="226" cy="100" r="34"/><path d="M226 74v10M226 116v10M200 100h10M242 100h10M208 82l7 7M237 111l7 7M244 82l-7 7M215 111l-7 7"/>
      <circle cx="226" cy="100" r="10"/>
      <path d="M180 178h88v-18a6 6 0 0 0-6-6h-76a6 6 0 0 0-6 6z"/><path d="M194 168l10-6 10 6 10-10 10 6 14-8" class="ill-accent"/>
      <path d="M254 34l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" class="ill-accent"/><path d="M58 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>`,
    path: `<g ${S}><path d="M20 150 C 80 150, 70 60, 140 70 S 220 140, 280 60" stroke-dasharray="2 9"/>
      <circle cx="20" cy="150" r="7"/><circle cx="140" cy="70" r="7"/><circle cx="280" cy="60" r="9" class="ill-accent"/>
      <path d="M274 40v-28l18 8-18 8" /></g><circle cx="280" cy="60" r="4" class="ill-dot"/>`,
    tools: `<circle cx="160" cy="96" r="80" class="ill-blob"/><g ${S}>
      <rect x="70" y="70" width="180" height="96" rx="10"/><path d="M130 70v-14a8 8 0 0 1 8-8h44a8 8 0 0 1 8 8v14"/><path d="M70 108h180"/><rect x="146" y="100" width="28" height="16" rx="3"/>
      <path d="M40 40l20 20M54 30a12 12 0 0 1 16 16l-6 6-16-16z"/><path d="M262 30l18 18-30 30h-18V60z" class="ill-accent"/>
      <path d="M100 136h30M190 136h30"/></g>`,
  };
  const scene = (k, cls = "") => `<svg class="scene ${cls}" viewBox="0 0 300 200" aria-hidden="true">${SCENE[k]}</svg>`;
  const icon = k => `<svg class="ill" viewBox="0 0 80 80" aria-hidden="true">${ICON[k] || ""}</svg>`;

  /* hero illustration：机の上（PC・スマホ・コーヒー・電球）を線画で */
  $("#heroIll").innerHTML = `
    <circle cx="212" cy="118" r="92" class="ill-blob"/>
    <g ${S}>
      <rect x="70" y="70" width="170" height="108" rx="8"/><path d="M50 196h210l-12-18H62z"/>
      <path d="M92 96h40M92 112h70M104 128h52M92 144h30" class="ill-code"/>
      <rect x="246" y="112" width="44" height="80" rx="8"/><path d="M262 120h12"/>
      <path d="M254 176l10-14 8 8 10-16" class="ill-accent"/>
      <path d="M20 160h34v14a12 12 0 0 1-12 12h-10a12 12 0 0 1-12-12z"/><path d="M54 164h4a6 6 0 0 1 0 12h-4"/>
      <path d="M28 150c-2-4 3-5 0-9M40 150c-2-4 3-5 0-9"/>
      <path d="M160 14a16 16 0 0 0-9 29c2 2 3 4 3 7v3h12v-3c0-3 1-5 3-7a16 16 0 0 0-9-29z"/><path d="M155 60h10"/>
      <path d="M126 22l-6-4M194 22l6-4M160 0v-6" />
      <path d="M20 214h280" stroke-dasharray="2 8"/>
    </g>
    <circle cx="160" cy="30" r="5" class="ill-dot"/>`;

  /* ---------- hero ---------- */
  $("#photo").src = P.photo;
  $("#heroRole").textContent = P.role;
  $("#catch").innerHTML = esc(P.catch).replace("\n", "<br>");
  $("#goal").innerHTML = esc(P.goal).replace("DXエンジニア", "<b>DXエンジニア</b>");
  $("#news").href = D.news.url; $("#newsTxt").textContent = `${D.news.date}　${D.news.text}`;

  /* ---------- about ---------- */
  $("#intro").textContent = P.intro;
  $("#facts").innerHTML = [
    ["Name", `${P.nameJa}<small>${P.nameKana}</small>`], ["Birth", `${P.birth.replace(/-/g, ".")}<small>${age(P.birth)}歳</small>`], ["From / Base", `${P.from} ／ ${P.base}`],
    ["Likes", P.likes.join("・")], ["Goal", "DXエンジニア"],
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  $("#str").innerHTML = D.strengths.map((s, i) => `<li class="rv">${icon(s.icon)}<span class="n">${pad(i + 1)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("");

  /* ---------- works ---------- */
  const O = D.others;

  const visual = p => p.featured ? `
      <a class="pick__img mxv" href="${esc(p.imageLink)}"${ext(p.imageLink)} data-fallback="${esc(p.title)}" aria-label="${esc(p.title)} 公式サイトを見る">
        <img class="mxv__bg" src="${esc(p.image)}" alt="">
        <span class="mxv__logo"><img src="${esc(p.image)}" alt="${esc(p.title)}"></span>
        ${p.badge ? `<span class="mxv__badge"><i></i>${esc(p.badge)}</span>` : ""}
      </a>` : `
      <a class="pick__img${p.contain ? " contain" : ""}" href="${esc(p.imageLink)}"${ext(p.imageLink)} data-fallback="${esc(p.title)}" aria-label="${esc(p.title)}を見る">
        <img src="${esc(p.image)}" alt="${esc(p.title)}">
        ${p.award ? `<span class="seal"><b>金賞</b><small>最優秀賞</small></span>` : ""}
      </a>`;
  $("#picks").innerHTML = D.picks.map((p, i) => `
    <article class="pick rv${p.featured ? " pick--feat" : ""}${i === 2 ? " pick--rev" : ""}">
      <span class="pick__big" aria-hidden="true">${pad(i + 1)}</span>
      ${visual(p)}
      <div class="pick__body">
        <p class="pick__no">${pad(i + 1)} / ${pad(D.picks.length)}<span class="tag">${esc(p.tag)}</span>${p.award ? `<span class="aw aw--gold">${esc(p.award)}</span>` : ""}${p.featured ? `<span class="aw">企画〜リリースまで 1人</span>` : ""}</p>
        <h3>${esc(p.title)}</h3>
        <p class="pick__sub">${esc(p.sub)}</p>
        <p class="pick__text">${esc(p.text)}</p>
        <div class="pick__side">
          <dl class="stack">${p.lang.map(g => `<div><dt>${esc(g.k)}</dt><dd>${g.v.map(v => `<span class="chip">${esc(v)}</span>`).join("")}</dd></div>`).join("")}</dl>
          <div class="btns">${p.links.map(l => `<a class="btn${l.main ? " btn--main" : ""}" href="${esc(l.url)}"${ext(l.url)}>${esc(l.label)}<i>↗</i></a>`).join("")}</div>
        </div>
      </div>
    </article>`).join("");
  document.querySelectorAll(".pick__img img").forEach(img => img.addEventListener("error", () => img.closest(".pick__img").classList.add("noimg")));

  $("#list").innerHTML = O.map(o => `
    <li class="rv${o.feat ? " ot--feat" : ""}">${o.feat ? scene("auto", "ot__ill") : ""}<p class="ot__h"><i>${esc(o.cat)}</i><b>${esc(o.title)}</b><small>${esc(o.sub)}</small></p>
      <p class="ot__t">${esc(o.text)}</p>
      <p class="ot__u"><span>使用</span>${o.use.map(u => `<em>${esc(u)}</em>`).join("")}</p></li>`).join("");

  /* ---------- how I work ---------- */
  $("#howIll").innerHTML = SCENE.path;
  $("#sklIll").innerHTML = SCENE.tools;
  $("#steps").innerHTML = D.steps.map((s, i) => `<li class="rv">${icon(s.icon)}<span class="n">${pad(i + 1)}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("");

  /* ---------- career ---------- */
  $("#jobs").innerHTML = D.jobs.map(j => `
    <li class="job rv">
      <div class="job__ill">${icon(j.icon)}</div>
      <div class="job__body">
        <p class="job__p">${esc(j.period)}<span>${esc(j.type)}</span></p>
        <h3>${esc(j.company)}</h3>
        <p class="job__r">${esc(j.role)}</p>
        <ul>${j.points.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        ${j.use ? `<p class="job__u"><span>使用</span>${j.use.map(u => `<em>${esc(u)}</em>`).join("")}</p>` : ""}
        <p class="job__g"><b>得たもの</b>${esc(j.gain)}</p>
      </div>
    </li>`).join("");
  $("#awards").innerHTML = D.awards.map(a => `
    <div class="aw-card rv${a.gold ? " aw-card--gold" : ""}"><span class="aw-card__r"><b>${esc(a.rank)}</b>${a.sub ? `<small>${esc(a.sub)}</small>` : ""}</span>
    <div><p class="aw-card__d">${esc(a.date)}</p><p class="aw-card__t">${esc(a.title)}</p></div></div>`).join("");
  $("#edu").innerHTML = D.education.map(e => `<li><time>${esc(e.y)}</time><p>${esc(e.t)}</p></li>`).join("");

  /* ---------- skills ---------- */
  $("#skillsBox").innerHTML = D.skills.map((g, i) => `
    <li class="sk rv"><div class="sk__top">${icon(g.icon)}<span class="sk__n">${pad(i + 1)}</span></div>
      <p class="sk__en">${esc(g.en)}</p><h3>${esc(g.group)}</h3><p class="sk__note">${esc(g.note)}</p>
      <ul>${g.items.map(t => `<li>${esc(t)}</li>`).join("")}</ul></li>`).join("");
  const all = D.skills.flatMap(g => g.items).map(t => `<span>${esc(t)}</span><i>✳︎</i>`).join("");
  $("#sklMarq").innerHTML = all + all;

  /* ---------- contact ---------- */
  const mail = D.contact.email;
  $("#mail").href = `mailto:${mail}`; $("#mailTxt").textContent = mail;
  $("#copy").addEventListener("click", async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(mail); b.textContent = "コピーしました ✓"; } catch { b.textContent = mail; }
    setTimeout(() => (b.textContent = "アドレスをコピー"), 2000);
  });
  $("#yr").textContent = new Date().getFullYear();

  /* ---------- menu (SP) ---------- */
  const btn = $("#menuBtn");
  const setMenu = on => { document.body.classList.toggle("menu-open", on); btn.setAttribute("aria-expanded", on); };
  btn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $("#nav").addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  /* ---------- reveal / nav / count-up ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".rv, .lead, .facts").forEach(el => { el.classList.add("rv"); io.observe(el); });
  const links = [...document.querySelectorAll("#nav a")];
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach(s => so.observe(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    if (reduce) return;
    const el = e.target, to = +el.dataset.to, t0 = performance.now();
    const tick = t => { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  document.querySelectorAll(".cnt").forEach(el => co.observe(el));

  requestAnimationFrame(() => setTimeout(() => document.body.classList.add("ready"), 60));
})();
