#!/usr/bin/env node
/* =========================================================
   index.html を assets/js/data.js から生成するビルドスクリプト
   使い方：node tools/build.js
   ・本文はすべて HTML に書き出すので、JavaScript が無効でも読めます
   ・assets/js/main.js はメニュー開閉・表示演出・コピーなどの補助だけを担当
   ========================================================= */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ver = f => require("crypto").createHash("md5").update(fs.readFileSync(path.join(root, f))).digest("hex").slice(0, 8);
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "assets/js/data.js"), "utf8"), ctx);
const D = ctx.window.DATA, P = D.profile, S = D.site;

const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const br = s => esc(s).replace(/\n/g, "<br>");
const pad = n => String(n).padStart(2, "0");
const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "";
const newTab = u => /^https?:/.test(u) ? '<span class="sr">（新しいタブで開きます）</span>' : "";
const arrow = '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* 画像：PC 画面は 760w / 1440w、スマートフォン画面は 520w */
const img = f => `assets/img/shots/${f}?v=${ver("assets/img/shots/" + f)}`;
const pc = (name, alt, sizes, { eager = false, cls = "" } = {}) =>
  `<img class="${cls}" src="${img(name + "-760.webp")}" srcset="${img(name + "-760.webp")} 760w, ${img(name + "-1440.webp")} 1440w" sizes="${sizes}" width="1440" height="900" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const phone = (name, alt, { eager = false } = {}) =>
  `<img src="${img(name + "-520.webp")}" width="520" height="1125" alt="${esc(alt)}" ${eager ? "" : 'loading="lazy"'} decoding="async">`;

/* 仕事の進め方のアイコン（自作の線画） */
const SW = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  search: `<circle ${SW} cx="34" cy="34" r="18"/><path ${SW} d="M47 47l18 18"/>`,
  book: `<path ${SW} d="M40 22c-8-5-18-6-28-5v44c10-1 20 0 28 5 8-5 18-6 28-5V17c-10-1-20 0-28 5z"/><path ${SW} d="M40 22v44"/>`,
  code: `<rect ${SW} x="8" y="14" width="64" height="48" rx="6"/><path ${SW} d="M30 34l-8 8 8 8M50 34l8 8-8 8M43 30l-6 24"/>`,
  check: `<rect ${SW} x="14" y="10" width="50" height="62" rx="6"/><path ${SW} d="M24 30l5 5 9-10M24 52l5 5 9-10M46 32h8M46 54h8"/>`,
  loop: `<path ${SW} d="M62 32A24 24 0 0 0 18 30"/><path ${SW} d="M18 48a24 24 0 0 0 44 2"/><path ${SW} d="M62 18v14H48M18 62V48h14"/>`,
};

/* ---------- 代表作 ---------- */
const caseMeta = p => `
        <dl class="case__meta">
          <div><dt>目的</dt><dd>${esc(p.purpose)}</dd></div>
          <div><dt>担当</dt><dd>${esc(p.role)}</dd></div>
          ${p.points.map(x => `<div><dt>${esc(x.k)}</dt><dd>${esc(x.v)}</dd></div>`).join("\n          ")}
          <div><dt>技術</dt><dd class="case__stack">${p.stack.map(esc).join("<i>/</i>")}</dd></div>
        </dl>`;
const caseLinks = p => `
        <p class="case__links">${p.links.map(l => l.main
  ? `<a class="btn btn--main" href="${esc(l.url)}"${ext(l.url)}>${esc(l.label)}${arrow}${newTab(l.url)}</a>`
  : `<a class="tlink" href="${esc(l.url)}"${ext(l.url)}>${esc(l.label)}${arrow}${newTab(l.url)}</a>`).join("")}</p>
        ${p.note ? `<p class="case__note">※${esc(p.note)}</p>` : ""}`;
const caseHead = (p, i) => `
        <p class="case__no"><span>${pad(i + 1)}</span>${esc(p.year)}<em class="kind">${esc(p.kind)}</em></p>
        <h3 class="case__title" id="case-${p.id}">${esc(p.title)}</h3>
        <p class="case__type">${esc(p.type)}</p>
        ${p.badge ? `<p class="case__badge">${esc(p.badge)}</p>` : ""}`;

const cases = D.picks.map((p, i) => {
  const s = p.shots, demo = p.links.find(l => l.main).url;
  const mainShot = `<a class="shot shot--main" href="${esc(demo)}"${ext(demo)} aria-label="${esc(p.title)} のデモを開く（新しいタブ）">${pc(s.main[0], s.main[1], "(max-width: 900px) 92vw, 70vw")}</a>`;
  if (p.layout === "wide") return `
    <article class="case case--wide rv" aria-labelledby="case-${p.id}">
      <div class="case__visual">
        ${mainShot.replace("70vw", "92vw")}
        <figure class="shot shot--phone">${phone(s.phone[0], s.phone[1])}</figure>
      </div>
      <div class="case__body">
        <div class="case__headcol">${caseHead(p, i)}${caseLinks(p)}
        </div>
        ${caseMeta(p)}
      </div>
    </article>`;
  if (p.layout === "split") return `
    <article class="case case--split rv" aria-labelledby="case-${p.id}">
      <div class="case__body">${caseHead(p, i)}${caseMeta(p)}${caseLinks(p)}
      </div>
      <div class="case__visual">
        ${mainShot}
        <figure class="shot shot--sub">${pc(s.sub[0], s.sub[1], "(max-width: 900px) 70vw, 36vw")}</figure>
        <figure class="shot shot--phone">${phone(s.phone[0], s.phone[1])}</figure>
      </div>
    </article>`;
  return `
    <article class="case case--mosaic rv" aria-labelledby="case-${p.id}">
      <div class="case__visual">
        ${mainShot}
        <figure class="shot shot--phone">${phone(s.phone[0], s.phone[1])}</figure>
        <figure class="shot shot--sub">${pc(s.sub[0], s.sub[1], "(max-width: 900px) 92vw, 34vw")}</figure>
      </div>
      <div class="case__body">
        <div class="case__headcol">${caseHead(p, i)}${caseLinks(p)}
        </div>
        ${caseMeta(p)}
      </div>
    </article>`;
}).join("\n");

const others = D.others.map((o, i) => `
        <li class="rv" style="--i:${i}"><a class="idx" href="${esc(o.url)}"${ext(o.url)}>
          <span class="idx__no">${pad(i + 4)}</span>
          <span class="idx__thumb"><img src="${img(o.id + "-thumb.webp")}" width="720" height="450" alt="${esc(o.alt)}" loading="lazy" decoding="async"></span>
          <span class="idx__main"><span class="idx__title">${esc(o.title)}</span><span class="idx__type">${esc(o.type)}<em class="kind">個人制作</em></span><span class="idx__text">${esc(o.text)}</span></span>
          <span class="idx__stack">${esc(o.stack)}</span>
          <span class="idx__year">${esc(o.year)}</span>
          <span class="idx__go">デモ${arrow}${newTab(o.url)}</span>
        </a></li>`).join("");

const jobWorks = D.jobWorks.map(w => `
          <li class="rv"><p class="jw__org"><em class="kind kind--job">実務</em>${esc(w.org)}</p><h4 class="jw__t">${esc(w.title)}</h4><p class="jw__d">${esc(w.text)}</p>${w.url ? `<a class="tlink" href="${esc(w.url)}">${esc(w.urlLabel)}${arrow}</a>` : ""}</li>`).join("");

const A = D.personalApp;
const steps = D.steps.map((s, i) => `
          <li class="rv" style="--i:${i}"><svg class="step__ico" viewBox="0 0 80 80" aria-hidden="true">${ICON[s.icon]}</svg><span class="step__n">${pad(i + 1)}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("");

const jobs = D.jobs.map(j => `
          <li class="job rv">
            <p class="job__period">${esc(j.period)}<span>${esc(j.type)}</span></p>
            <div class="job__main">
              <h4 class="job__co">${esc(j.company)}</h4>
              <p class="job__role">${esc(j.role)}</p>
              <ul class="job__pts">${j.points.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
              <p class="job__gain"><b>今の制作に活きていること</b>${esc(j.gain)}</p>
            </div>
          </li>`).join("");
const rows = (a, k1, k2) => a.map(e => `<li><span class="row__y">${esc(e[k1])}</span><span class="row__t">${esc(e[k2])}</span></li>`).join("");
const awards = D.awards.map(a => `<li><span class="row__y">${esc(a.date)}</span><span class="row__t"><b class="award__rank">${esc(a.rank)}</b>${esc(a.title)}${a.note ? `<small>${esc(a.note)}</small>` : ""}</span></li>`).join("");

const lvTag = s => s.split("・").map(l => `<span class="lv lv--${{ "実務": "job", "個人制作": "own" }[l]}">${esc(l)}</span>`).join("");
const skills = D.skills.map((g, i) => `
          <li class="sk rv" style="--i:${i}">
            <p class="sk__no">${pad(i + 1)}</p>
            <h3 class="sk__en">${esc(g.en)}</h3>
            <p class="sk__ja">${esc(g.group)}</p>
            <p class="sk__task">${esc(g.task)}</p>
            <ul class="sk__items">${g.items.map(([n, l]) => `<li><span>${esc(n)}</span><span class="sk__lv">${lvTag(l)}</span></li>`).join("")}</ul>
          </li>`).join("");

const C = D.contact, mailHref = `mailto:${C.email}?subject=${encodeURIComponent(C.subject)}`;
const ld = { "@context": "https://schema.org", "@type": "Person", name: P.nameJa, alternateName: P.nameEn, jobTitle: P.goal.replace("／", " / "), url: S.url, sameAs: [C.github], knowsAbout: ["Webデザイン", "UI/UXデザイン", "HTML", "CSS", "JavaScript", "TypeScript", "React"] };

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(S.title)}</title>
  <meta name="description" content="${esc(S.description)}">
  <link rel="canonical" href="${S.url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="KENSHIN KAWAGOE Portfolio">
  <meta property="og:title" content="${esc(S.title)}">
  <meta property="og:description" content="${esc(P.eyebrow)}。${esc(P.catch.replace("\n", ""))}">
  <meta property="og:url" content="${S.url}">
  <meta property="og:image" content="${S.url}assets/img/ogp.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="ja_JP">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#F5F1EA">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2323211F'/%3E%3Ccircle cx='44' cy='20' r='8' fill='%23CF4510'/%3E%3C/svg%3E">
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
  <script>document.documentElement.classList.add("js")</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="preload" as="image" href="assets/img/shots/lueur-01-760.webp" type="image/webp">
  <link rel="stylesheet" href="assets/css/style.css?v=${ver("assets/css/style.css")}">
</head>
<body>
  <a class="skip" href="#main">本文へ移動</a>
  <header class="hd" id="hd">
    <span class="hd__progress" aria-hidden="true"></span>
    <a href="#top" class="hd__logo">KENSHIN KAWAGOE<i aria-hidden="true"></i><span class="sr">（ページの先頭へ）</span></a>
    <nav class="hd__nav" id="nav" aria-label="メニュー">
      <a href="#about"><b>01</b>About</a>
      <a href="#works"><b>02</b>Works</a>
      <a href="#process"><b>03</b>Process</a>
      <a href="#career"><b>04</b>Career</a>
      <a href="#skills"><b>05</b>Skills</a>
      <a href="#contact" class="hd__cta">Contact</a>
    </nav>
    <button class="hd__btn" id="menuBtn" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="nav"><span></span><span></span></button>
  </header>

  <main id="main">
    <!-- ============ HERO ============ -->
    <section class="hero" id="top" aria-label="はじめに">
      <div class="hero__meta"><span>Portfolio 2026</span><span>Gifu, Japan</span></div>
      <h1 class="hero__name"><span class="sr">${esc(P.nameJa)}　</span><span class="ln" aria-hidden="true">Kenshin</span><span class="ln" aria-hidden="true">Kawagoe<i class="dot"></i></span></h1>
      <div class="hero__row">
        <div class="hero__copy">
          <p class="hero__eyebrow">${esc(P.eyebrow)}</p>
          <p class="hero__catch">${br(P.catch)}</p>
          <p class="hero__lead">${esc(P.lead)}</p>
          <p class="hero__btns"><a href="#works" class="btn btn--main">作品を見る<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a href="#contact" class="tlink">連絡する${arrow}</a></p>
        </div>
        <div class="hero__visual" aria-label="代表作の画面">
          <a class="hv hv--a" href="#case-lueur">${pc("lueur-01", "Maison Lueur のトップ画面", "(max-width: 900px) 80vw, 40vw", { eager: true })}<span class="hv__cap">Maison Lueur</span></a>
          <a class="hv hv--b" href="#case-tekoba">${pc("tekoba-02", "TEKOBA の木取り図メーカー", "(max-width: 900px) 50vw, 24vw", { eager: true })}<span class="hv__cap">TEKOBA DIY</span></a>
          <a class="hv hv--c" href="#case-park">${phone("park-06", "大高緑地のスマートフォン画面", { eager: true })}<span class="hv__cap">大高緑地</span></a>
        </div>
      </div>
    </section>

    <!-- ============ ABOUT ============ -->
    <section class="sec" id="about" aria-labelledby="h-about">
      <h2 class="sec__label" id="h-about"><b>01</b>About<small>どんな人か</small></h2>
      <div class="sec__body">
        <p class="about__lead rv">${esc(P.intro[0])}</p>
        <div class="about__row rv">
          <img class="about__photo" src="${P.photo}" width="720" height="720" alt="${esc(P.nameJa)}の写真" loading="lazy" decoding="async">
          <div>
            <p class="about__p">${esc(P.intro[1])}</p>
            <dl class="facts">
              <div><dt>名前</dt><dd>${esc(P.nameJa)}（${esc(P.nameKana)}）</dd></div>
              <div><dt>拠点</dt><dd>${esc(P.base)}</dd></div>
              <div><dt>目指す職種</dt><dd>${esc(P.goal)}</dd></div>
              <div><dt>好きなこと</dt><dd>${esc(P.likes)}</dd></div>
            </dl>
          </div>
        </div>
        <ol class="str">${D.strengths.map((s, i) => `
          <li class="rv" style="--i:${i}"><span class="str__n">${pad(i + 1)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("")}
        </ol>
      </div>
      <a class="next" href="#works"><span class="next__k">Next</span><span class="next__en">Works</span><span class="next__ja">つくってきたもの</span><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    </section>

    <!-- ============ WORKS ============ -->
    <section class="works" id="works" aria-labelledby="h-works">
      <div class="works__head">
        <h2 class="sec__label" id="h-works"><b>02</b>Works<small>つくってきたもの</small></h2>
        <p class="works__lead">デザインから実装まで手がけた Webサイト・Webアプリケーション。どの作品も、実際に操作できるデモを公開しています。</p>
      </div>
${cases}

      <div class="works__more">
        <h3 class="sub-h">Other Works<small>その他の Web 作品（個人制作）</small></h3>
        <ul class="idx-list">${others}
        </ul>

        <div class="works__cols">
          <div>
            <h3 class="sub-h">At Work<small>実務での制作</small></h3>
            <ul class="jw">${jobWorks}
            </ul>
          </div>
          <div>
            <h3 class="sub-h">Personal<small>個人開発</small></h3>
            <div class="pa">
              <p class="jw__org"><em class="kind">個人開発</em>${esc(A.type)}・${esc(A.year)}</p>
              <h4 class="jw__t">${esc(A.title)}</h4>
              <p class="jw__d">${esc(A.text)}</p>
              <a class="tlink" href="${esc(A.url)}"${ext(A.url)}>App Store で見る${arrow}${newTab(A.url)}</a>
            </div>
          </div>
        </div>
      </div>
      <a class="next" href="#process"><span class="next__k">Next</span><span class="next__en">Process</span><span class="next__ja">どう進めるか</span><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    </section>

    <!-- ============ PROCESS ============ -->
    <section class="sec sec--dark" id="process" aria-labelledby="h-process">
      <h2 class="sec__label" id="h-process"><b>03</b>Process<small>どう進めるか</small></h2>
      <div class="sec__body">
        <p class="big rv">作って終わり、<br>にしない。</p>
        <p class="process__lead rv">見た目だけでなく、使う人にとっての分かりやすさと、公開後の改善まで考えて進めます。</p>
        <ol class="steps">${steps}
        </ol>
      </div>
      <a class="next" href="#career"><span class="next__k">Next</span><span class="next__en">Career</span><span class="next__ja">どこで身につけたか</span><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    </section>

    <!-- ============ CAREER ============ -->
    <section class="sec" id="career" aria-labelledby="h-career">
      <h2 class="sec__label" id="h-career"><b>04</b>Career<small>どこで身につけたか</small></h2>
      <div class="sec__body">
        <h3 class="sub-h">職務経歴<small>実務</small></h3>
        <p class="note">${esc(D.careerNote)}</p>
        <ol class="jobs">${jobs}
        </ol>
        <div class="career__cols">
          <div><h3 class="sub-h">個人開発</h3><ul class="rows">${rows(D.personal, "y", "t")}</ul></div>
          <div><h3 class="sub-h">受賞</h3><ul class="rows">${awards}</ul></div>
          <div><h3 class="sub-h">学歴</h3><ul class="rows">${rows(D.education, "y", "t")}</ul></div>
        </div>
      </div>
      <a class="next" href="#skills"><span class="next__k">Next</span><span class="next__en">Skills</span><span class="next__ja">何ができるか</span><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    </section>

    <!-- ============ SKILLS ============ -->
    <section class="sec" id="skills" aria-labelledby="h-skills">
      <h2 class="sec__label" id="h-skills"><b>05</b>Skills<small>何ができるか</small></h2>
      <div class="sec__body">
        <ul class="lv-legend" aria-label="表示の見かた"><li><span class="lv lv--job">実務</span>仕事で使用</li><li><span class="lv lv--own">個人制作</span>個人の制作・開発で使用</li></ul>
        <ol class="skills">${skills}
        </ol>
      </div>
      <a class="next" href="#contact"><span class="next__k">Next</span><span class="next__en">Contact</span><span class="next__ja">お気軽にご連絡ください</span><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    </section>

    <!-- ============ CONTACT ============ -->
    <section class="contact" id="contact" aria-labelledby="h-contact">
      <h2 class="sec__label" id="h-contact"><b>06</b>Contact<small>お問い合わせ</small></h2>
      <p class="contact__title">一緒に、<br>なにかつくりませんか。</p>
      <p class="contact__txt">${C.purposes.map(esc).join("・")}など、メールでお気軽にご連絡ください。</p>
      <a class="contact__mail" href="${esc(mailHref)}"><span>${esc(C.email)}</span><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M9 3.5L13.5 8 9 12.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
      <p class="contact__sub">
        <a class="cbtn" href="${esc(mailHref)}">メールを送る</a>
        <button class="cbtn" id="copy" type="button" data-email="${esc(C.email)}" hidden>アドレスをコピー</button>
        <a class="cbtn" href="${esc(C.github)}" target="_blank" rel="noopener">GitHub<span class="sr">（新しいタブで開きます）</span></a>
        <span class="contact__msg" id="copyMsg" role="status" aria-live="polite"></span>
      </p>
      <footer class="ft"><span>© 2026 Kenshin Kawagoe</span><span>Designed &amp; built with HTML / CSS / JavaScript</span><a href="#top">Top ↑</a></footer>
    </section>
  </main>

  <script src="assets/js/main.js?v=${ver("assets/js/main.js")}" defer></script>
</body>
</html>
`;
fs.writeFileSync(path.join(root, "index.html"), html);
console.log("index.html を生成しました（" + Buffer.byteLength(html) + " bytes）");
