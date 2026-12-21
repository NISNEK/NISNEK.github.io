#!/usr/bin/env node
/* =========================================================
   assets/js/data.js から次のファイルを生成するビルドスクリプト
     index.html               … トップページ（1ページ構成）
     case/<id>/index.html     … 代表作の詳細ページ
     sitemap.xml / robots.txt
   使い方：node tools/build.js
   ・本文はすべて HTML に書き出すので、JavaScript が無効でも読めます
   ・assets/js/main.js はメニュー開閉・表示演出・コピーなどの補助だけを担当
   ========================================================= */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const root = path.join(__dirname, "..");
const ver = f => crypto.createHash("md5").update(fs.readFileSync(path.join(root, f))).digest("hex").slice(0, 8);
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "assets/js/data.js"), "utf8"), ctx);
const D = ctx.window.DATA, P = D.profile, S = D.site, C = D.contact;

/* ---------- 小さな道具 ---------- */
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const br = s => esc(s).replace(/\n/g, "<br>");
const pad = n => String(n).padStart(2, "0");
const isExt = u => /^https?:/.test(u);
const ext = u => isExt(u) ? ' target="_blank" rel="noopener"' : "";
const newTab = u => isExt(u) ? '<span class="sr">（新しいタブで開きます）</span>' : "";
const svg = d => `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW = svg("M4 12L12 4M5.5 4H12v6.5"), DOWN = svg("M8 3v10M3.5 8.5L8 13l4.5-4.5"), RIGHT = svg("M3 8h10M8.5 3.5L13 8l-4.5 4.5"), LEFT = svg("M13 8H3M7.5 3.5L3 8l4.5 4.5");
const MAIL_ARROW = svg("M2 8h12M9 3.5L13.5 8 9 12.5");
const mailHref = `mailto:${C.email}?subject=${encodeURIComponent(C.subject)}`;

/* 実務・個人制作・チーム制作の区別（掲載作品に該当する種類だけ凡例に出す） */
const KIND = { "実務": "job", "個人受注": "job", "個人制作": "own", "チーム制作": "team", "個人開発": "own" };
const KIND_NOTE = { "実務": "実務での制作", "個人制作": "個人制作", "チーム制作": "チーム制作" };
const kindTag = k => `<em class="kind kind--${KIND[k]}">${esc(k)}</em>`;

/* 画像：PC 画面は 760w / 1440w、スマートフォン画面は 520w。URL にファイルの更新番号を付ける */
const asset = (base, f) => `${base}${f}?v=${ver(f)}`;
const shot = (base, f) => asset(base, "assets/img/shots/" + f);
const pc = (base, name, alt, sizes, eager = false) =>
  `<img src="${shot(base, name + "-760.webp")}" srcset="${shot(base, name + "-760.webp")} 760w, ${shot(base, name + "-1440.webp")} 1440w" sizes="${sizes}" width="1440" height="900" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const phone = (base, name, alt, eager = false) =>
  `<img src="${shot(base, name + "-520.webp")}" width="520" height="1125" alt="${esc(alt)}" ${eager ? "" : 'loading="lazy"'} decoding="async">`;

/* 仕事の進め方のアイコン（自作の線画） */
const SW = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  search: `<circle ${SW} cx="34" cy="34" r="18"/><path ${SW} d="M47 47l18 18"/>`,
  book: `<path ${SW} d="M40 22c-8-5-18-6-28-5v44c10-1 20 0 28 5 8-5 18-6 28-5V17c-10-1-20 0-28 5z"/><path ${SW} d="M40 22v44"/>`,
  code: `<rect ${SW} x="8" y="14" width="64" height="48" rx="6"/><path ${SW} d="M30 34l-8 8 8 8M50 34l8 8-8 8M43 30l-6 24"/>`,
  check: `<rect ${SW} x="14" y="10" width="50" height="62" rx="6"/><path ${SW} d="M24 30l5 5 9-10M24 52l5 5 9-10M46 32h8M46 54h8"/>`,
  loop: `<path ${SW} d="M62 32A24 24 0 0 0 18 30"/><path ${SW} d="M18 48a24 24 0 0 0 44 2"/><path ${SW} d="M62 18v14H48M18 62V48h14"/>`,
};

const FONTS = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap";
/* ---------- 全ページ共通：head・ヘッダー・スクリプト ---------- */
const head = ({ base, title, desc, url, type = "website", ld, preload }) => `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="KENSHIN KAWAGOE Portfolio">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${S.url}assets/img/ogp.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="ja_JP">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#F5F1EA">
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${base}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
  <script>document.documentElement.classList.add("js")</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="${FONTS}">
  <link href="${FONTS}" rel="stylesheet" media="print" onload="this.media='all'">
  <noscript><link href="${FONTS}" rel="stylesheet"></noscript>
  ${preload ? `<link rel="preload" as="image" ${preload} type="image/webp" fetchpriority="high">` : ""}
  <link rel="stylesheet" href="${asset(base, "assets/css/style.css")}">
</head>`;

const NAV = [["about", "About"], ["works", "Works"], ["process", "Process"], ["career", "Career"], ["skills", "Skills"]];
const header = (base, home) => `
<body${home ? "" : ' class="is-case"'}>
  <a class="skip" href="#main">本文へ移動</a>
  <header class="hd" id="hd">
    <span class="hd__progress" aria-hidden="true"></span>
    <a href="${home ? "#top" : base}" class="hd__logo">KENSHIN KAWAGOE<i aria-hidden="true"></i><span class="sr">（${home ? "ページの先頭へ" : "トップページへ"}）</span></a>
    <nav class="hd__nav" id="nav" aria-label="メニュー">
      ${NAV.map(([id, label], i) => `<a href="${home ? "" : base}#${id}"><b>${pad(i + 1)}</b>${label}</a>`).join("\n      ")}
      <a href="${home ? "" : base}#contact" class="hd__cta">Contact</a>
    </nav>
    <button class="hd__btn" id="menuBtn" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="nav"><span></span><span></span></button>
  </header>
`;
const footerScripts = base => `
  <script src="${asset(base, "assets/js/main.js")}" defer></script>
</body>
</html>
`;
const nextLink = (href, en, ja) => `<a class="next" href="${href}"><span class="next__k">Next</span><span class="next__en">${en}</span><span class="next__ja">${ja}</span>${DOWN}</a>`;
const demoOf = p => p.links.find(l => l.main).url;
const subLinks = p => p.links.filter(l => !l.main).map(l => `<a class="tlink" href="${esc(l.url)}"${ext(l.url)}>${esc(l.label)}${ARROW}${newTab(l.url)}</a>`).join("");

/* =========================================================
   トップページ
   ========================================================= */
const B = "";
const kindsUsed = Object.keys(KIND_NOTE).filter(k => [...D.picks.map(p => p.kind), ...D.others.map(o => o.kind || "個人制作"), ...D.jobWorks.map(() => "実務")].includes(k));

const caseMeta = p => `
        <dl class="case__meta">
          <div><dt>目的</dt><dd>${esc(p.purpose)}</dd></div>
          <div><dt>対象</dt><dd>${esc(D.cases[p.id].users)}</dd></div>
          <div><dt>担当</dt><dd>${esc(p.role)}</dd></div>
          ${p.points.map(x => `<div><dt>${esc(x.k)}</dt><dd>${esc(x.v)}</dd></div>`).join("\n          ")}
          <div><dt>技術</dt><dd class="case__stack">${p.stack.map(esc).join("<i>/</i>")}</dd></div>
        </dl>`;
const caseLinks = p => `
        <p class="case__links"><a class="btn btn--main" href="case/${p.id}/">制作内容・詳細を見る${RIGHT}<span class="sr">：${esc(p.title)}</span></a><a class="tlink" href="${esc(demoOf(p))}"${ext(demoOf(p))}>デモサイトを見る${ARROW}${newTab(demoOf(p))}</a>${subLinks(p)}</p>`;
const caseHead = (p, i) => `
        <p class="case__no"><span>${pad(i + 1)}</span>${esc(p.year)}${kindTag(p.kind)}</p>
        <h3 class="case__title" id="case-${p.id}">${esc(p.title)}</h3>
        <p class="case__type">${esc(p.type)}</p>
        ${p.badge ? `<p class="case__badge">${esc(p.badge)}</p>` : ""}
        ${p.lead ? `<p class="case__lead">${esc(p.lead)}</p>` : ""}`;

const cases = D.picks.map((p, i) => {
  const s = p.shots;
  const mainShot = sizes => `<a class="shot shot--main" href="case/${p.id}/" tabindex="-1" aria-hidden="true">${pc(B, s.main[0], s.main[1], sizes)}</a>`;
  const ph = `<figure class="shot shot--phone">${phone(B, s.phone[0], s.phone[1])}</figure>`;
  if (p.layout === "wide") return `
    <article class="case case--wide rv" aria-labelledby="case-${p.id}">
      <div class="case__visual">
        ${mainShot("92vw")}
        ${ph}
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
        ${mainShot("(max-width: 900px) 92vw, 70vw")}
        <figure class="shot shot--sub">${pc(B, s.sub[0], s.sub[1], "(max-width: 900px) 70vw, 36vw")}</figure>
        ${ph}
      </div>
    </article>`;
  return `
    <article class="case case--mosaic rv" aria-labelledby="case-${p.id}">
      <div class="case__visual">
        ${mainShot("(max-width: 900px) 92vw, 70vw")}
        ${ph}
        <figure class="shot shot--sub">${pc(B, s.sub[0], s.sub[1], "(max-width: 900px) 92vw, 34vw")}</figure>
      </div>
      <div class="case__body">
        <div class="case__headcol">${caseHead(p, i)}${caseLinks(p)}
        </div>
        ${caseMeta(p)}
      </div>
    </article>`;
}).join("\n");

/* その他の作品：画面を大きく見せるギャラリー（1段目は2点を大きく、2段目は3点） */
const others = D.others.map((o, i) => {
  const [a, b, ph] = o.screens;
  const fig = (x, cls, sizes) => `<figure class="ow__f ${cls}">${x[2] === "phone" ? phone(B, x[0], `${o.title}：${x[1]}`) : pc(B, x[0], `${o.title}：${x[1]}`, sizes)}<figcaption>${esc(x[1])}</figcaption></figure>`;
  return `
        <article class="ow ow--${o.layout}${i % 2 ? " ow--rev" : ""} rv" id="ow-${o.id}" aria-labelledby="owt-${o.id}">
          <div class="ow__media">
            ${fig(a, "ow__f--a", o.layout === "pair" ? "(max-width: 900px) 92vw, 34vw" : "(max-width: 900px) 92vw, 46vw")}
            ${fig(b, "ow__f--b", o.layout === "pair" ? "(max-width: 900px) 92vw, 34vw" : "(max-width: 900px) 60vw, 24vw")}
            ${ph ? fig(ph, "ow__f--ph") : ""}
          </div>
          <div class="ow__body">
            <p class="case__no"><span>${pad(i + 4)}</span>${esc(o.year)}${kindTag(o.kind || "個人制作")}</p>
            <h4 class="ow__title" id="owt-${o.id}">${esc(o.title)}</h4>
            <p class="case__type">${esc(o.type)}</p>
            <p class="ow__text">${esc(o.text)}</p>
            <dl class="ow__dl"><div><dt>対象</dt><dd>${esc(o.target)}</dd></div><div><dt>デザイン</dt><dd>${esc(o.design)}</dd></div><div><dt>技術</dt><dd>${esc(o.stack)}</dd></div></dl>
            <a class="tlink" href="${esc(o.url)}"${ext(o.url)}>デモサイトを見る${ARROW}${newTab(o.url)}</a>
          </div>
        </article>`;
}).join("");

const jobWorks = D.jobWorks.map(w => `
            <li class="rv"><p class="jw__org">${kindTag(w.kind || "実務")}${esc(w.org)}</p><h4 class="jw__t">${esc(w.title)}</h4><p class="jw__d">${esc(w.text)}</p>${w.url ? `<a class="tlink" href="${esc(w.url)}">${esc(w.urlLabel)}${ARROW}</a>` : ""}</li>`).join("");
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
const lvTag = s => s.split("・").map(l => `<span class="lv lv--${KIND[l]}">${esc(l)}</span>`).join("");
const skills = D.skills.map((g, i) => `
          <li class="sk rv" style="--i:${i % 2}">
            <div class="sk__head"><p class="sk__no">${pad(i + 1)}</p><h3 class="sk__en">${esc(g.en)}</h3><p class="sk__ja">${esc(g.group)}</p></div>
            <div class="sk__body">
              <p class="sk__task">${esc(g.task)}</p>
              <ul class="sk__items">${g.items.map(([n, l]) => `<li><span>${esc(n)}</span><span class="sk__lv">${lvTag(l)}</span></li>`).join("")}</ul>
              ${g.works ? `<div class="sk__works" aria-label="この分野の制作例">${g.works.map(([n, cap, t]) => `<figure class="sk__w${t === "phone" ? " sk__w--ph" : ""}">${t === "phone" ? phone(B, n, cap) : `<img src="${shot(B, n + "-760.webp")}" width="760" height="475" alt="${esc(cap)}" loading="lazy" decoding="async">`}<figcaption>${esc(cap)}</figcaption></figure>`).join("")}</div>` : ""}
            </div>
          </li>`).join("");

const ldHome = { "@context": "https://schema.org", "@type": "Person", name: P.nameJa, alternateName: P.nameEn, jobTitle: P.goal.replace("／", " / "), url: S.url, sameAs: [C.github], knowsAbout: ["Webデザイン", "UI/UXデザイン", "Figma", "HTML", "CSS", "JavaScript", "TypeScript", "React"] };

const home = head({ base: B, title: S.title, desc: S.description, url: S.url, ld: ldHome, preload: `imagesrcset="${shot(B, "park-01-760.webp")} 760w, ${shot(B, "park-01-1440.webp")} 1440w" imagesizes="(max-width: 900px) 92vw, 50vw"` }) + header(B, true) + `
  <main id="main">
    <!-- ============ HERO ============ -->
    <section class="hero" id="top" aria-label="はじめに">
      <div class="hero__grid">
        <div class="hero__copy">
          <p class="hero__meta">Portfolio 2026 ／ 岐阜県</p>
          <h1 class="hero__name"><span class="sr">${esc(P.nameJa)}　</span><span aria-hidden="true">Kenshin<br>Kawagoe<i class="dot"></i></span></h1>
          <p class="hero__role">Webデザイン・フロントエンド開発</p>
          <p class="hero__catch">${br(P.catch)}</p>
          <p class="hero__lead">${esc(P.lead)}</p>
          <ul class="hero__tags" aria-label="できること・実績">${P.tags.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          <p class="hero__btns"><a href="#works" class="btn btn--main">作品を見る${DOWN}</a><a href="#contact" class="tlink">連絡する${ARROW}</a></p>
        </div>
        <div class="hero__stage">
          <a class="hv hv--a" href="case/park/">${pc(B, "park-01", "大高緑地 公式サイトのトップ画面", "(max-width: 900px) 92vw, 50vw", true)}<span class="hv__cap">大高緑地　公園の公式サイト</span></a>
          <a class="hv hv--b" href="case/lueur/">${pc(B, "lueur-01", "Maison Lueur のトップ画面", "(max-width: 900px) 60vw, 30vw", true)}<span class="hv__cap">Maison Lueur</span></a>
          <a class="hv hv--c" href="#ow-harunoki">${phone(B, "harunoki-sp", "暮らしと珈琲 ハルノキのスマートフォン画面", true)}<span class="hv__cap">暮らしと珈琲 ハルノキ</span></a>
        </div>
      </div>
      <nav class="hero__index" aria-label="掲載作品">
        <p class="hero__index-k">掲載作品　8点</p>
        <ol>${[...D.picks.map(p => [p.title, p.shots.main[0], "#case-" + p.id]), ...D.others.map(o => [o.title, o.screens[0][0], "#ow-" + o.id])].map(([t, img, h], i) => `<li><a href="${h}"><img src="${shot(B, img + "-760.webp")}" width="760" height="475" alt="" loading="lazy" decoding="async"><span><b>${pad(i + 1)}</b>${esc(t)}</span></a></li>`).join("")}</ol>
      </nav>
    </section>

    <!-- ============ ABOUT ============ -->
    <section class="sec" id="about" aria-labelledby="h-about">
      <h2 class="sec__label" id="h-about"><b>01</b>About<small>プロフィール</small></h2>
      <div class="sec__body">
        <p class="about__lead rv">${esc(P.intro[0])}</p>
        <div class="about__row rv">
          <img class="about__photo" src="${asset(B, P.photo)}" width="320" height="320" alt="${esc(P.nameJa)}の写真" loading="lazy" decoding="async">
          <div>
            <p class="about__p">${esc(P.intro[1])}</p>
            ${P.intro[2] ? `<p class="about__p">${esc(P.intro[2])}</p>` : ""}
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
      ${nextLink("#works", "Works", "制作実績")}
    </section>

    <!-- ============ WORKS ============ -->
    <section class="works" id="works" aria-labelledby="h-works">
      <div class="works__head">
        <h2 class="sec__label" id="h-works"><b>02</b>Works<small>制作実績</small></h2>
        <div class="works__intro">
          <p class="works__lead">デザインから実装まで手がけた Webサイト・Webアプリケーション。代表作 3点は、制作の背景・課題・デザインの意図・実装を詳細ページで紹介しています。</p>
          <ul class="kinds" aria-label="作品の種類">${kindsUsed.map(k => `<li><em class="kind kind--${KIND[k]}">${KIND_NOTE[k]}</em></li>`).join("")}</ul>
        </div>
      </div>
${cases}

      <div class="works__more">
        <h3 class="sub-h">その他の制作実績<small>すべてデモサイトを公開しています</small></h3>
        <div class="ows">${others}
        </div>

        <div class="works__cols">
          <div>
            <h3 class="sub-h">実務経験<small>実務で担当した制作・業務</small></h3>
            <ul class="jw">${jobWorks}
            </ul>
          </div>
          <div>
            <h3 class="sub-h">個人開発</h3>
            <div class="pa rv">
              <p class="jw__org">${kindTag("個人開発")}${esc(A.type)}・${esc(A.year)}</p>
              <h4 class="jw__t">${esc(A.title)}</h4>
              <p class="jw__d">${esc(A.text)}</p>
            </div>
          </div>
        </div>
      </div>
      ${nextLink("#process", "Process", "制作の進め方")}
    </section>

    <!-- ============ PROCESS ============ -->
    <section class="sec sec--dark" id="process" aria-labelledby="h-process">
      <h2 class="sec__label" id="h-process"><b>03</b>Process<small>制作の進め方</small></h2>
      <div class="sec__body">
        <p class="big rv">目的を整理し、<br>使える形に仕上げる。</p>
        <p class="process__lead rv">まず利用する人と目的を整理し、必要な情報や機能を設計します。デザイン・実装・動作確認を順に進め、実際に使う場面を想定しながら完成度を高めていきます。</p>
        <ol class="steps">${steps}
        </ol>
      </div>
      ${nextLink("#career", "Career", "職務経歴")}
    </section>
` + careerSkillsContact() + `
  </main>
` + footerScripts(B);

/* Career・Skills・Contact は既存の構成のまま（Skills は 2列で読みやすく） */
function careerSkillsContact() {
  return `
    <!-- ============ CAREER ============ -->
    <section class="sec" id="career" aria-labelledby="h-career">
      <h2 class="sec__label" id="h-career"><b>04</b>Career<small>職務経歴</small></h2>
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
      ${nextLink("#skills", "Skills", "スキル")}
    </section>

    <!-- ============ SKILLS ============ -->
    <section class="sec" id="skills" aria-labelledby="h-skills">
      <h2 class="sec__label" id="h-skills"><b>05</b>Skills<small>スキル</small></h2>
      <div class="sec__body">
        <ul class="lv-legend" aria-label="表示の見かた"><li><span class="lv lv--job">実務</span>仕事で使用</li><li><span class="lv lv--own">個人制作</span>個人の制作・開発で使用</li></ul>
        <ol class="skills">${skills}
        </ol>
      </div>
      ${nextLink("#contact", "Contact", "お問い合わせ")}
    </section>

    <!-- ============ CONTACT ============ -->
    <section class="contact" id="contact" aria-labelledby="h-contact">
      <h2 class="sec__label" id="h-contact"><b>06</b>Contact<small>お問い合わせ</small></h2>
      <p class="contact__title">ご連絡・ご相談は<br>こちらから。</p>
      <p class="contact__txt">採用に関するご連絡やWeb制作のご相談など、ご用件に合わせて以下からお選びください。件名が入った状態でメールが開きます。</p>
      <ul class="routes">${C.routes.map(r => `
        <li><a class="route" href="mailto:${C.email}?subject=${encodeURIComponent(r.subject)}"><span class="route__k">${esc(r.k)}</span><span class="route__d">${esc(r.d)}</span>${MAIL_ARROW}</a></li>`).join("")}
      </ul>
      <p class="contact__addr">メールアドレス：<a href="${esc(mailHref)}">${esc(C.email)}</a></p>
      <p class="contact__sub">
        <button class="cbtn" id="copy" type="button" data-email="${esc(C.email)}" hidden>アドレスをコピー</button>
        <a class="cbtn" href="${esc(C.github)}" target="_blank" rel="noopener">GitHub<span class="sr">（新しいタブで開きます）</span></a>
        <span class="contact__msg" id="copyMsg" role="status" aria-live="polite"></span>
      </p>
      <footer class="ft"><span>© 2026 Kenshin Kawagoe</span><span>Designed &amp; built with HTML / CSS / JavaScript</span><a href="#top">Top ↑</a></footer>
    </section>`;
}

fs.writeFileSync(path.join(root, "index.html"), home);
const report = ["index.html " + Buffer.byteLength(home) + " bytes"];

/* =========================================================
   代表作の詳細ページ（case/<id>/index.html）
   ========================================================= */
const CB = "../../";
D.picks.forEach((p, i) => {
  const c = D.cases[p.id];
  const url = `${S.url}case/${p.id}/`;
  const prev = D.picks[(i + D.picks.length - 1) % D.picks.length], next = D.picks[(i + 1) % D.picks.length];
  const demo = demoOf(p);
  const list = a => `<ul class="dots">${a.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
  const fig = ([n, cap, t], sizes) => `
            <figure class="cs-fig${t === "phone" ? " cs-fig--phone" : ""} rv"><span class="cs-fig__img">${t === "pc" ? pc(CB, n, `${p.title}：${cap}`, sizes) : phone(CB, n, `${p.title}：${cap}`)}</span><figcaption>${esc(cap)}</figcaption></figure>`;
  const ld = { "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: c.summary, url, dateCreated: p.year, creator: { "@type": "Person", name: P.nameJa, url: S.url }, keywords: p.stack.join(", ") };
  const sec = (n, id, title, body) => `
      <section class="cs-sec rv" aria-labelledby="cs-${id}">
        <h2 class="cs-sec__h" id="cs-${id}"><b>${n}</b>${title}</h2>
        <div class="cs-sec__body">${body}
        </div>
      </section>`;

  const html = head({ base: CB, title: `${p.title}｜${p.type} — 川越 謙臣 ポートフォリオ`, desc: c.summary, url, type: "article", ld, preload: `imagesrcset="${shot(CB, p.shots.main[0] + "-760.webp")} 760w, ${shot(CB, p.shots.main[0] + "-1440.webp")} 1440w" imagesizes="(max-width: 1440px) 94vw, 1360px"` }) + header(CB, false) + `
  <main id="main" class="cs">
    <div id="top"></div>
    <nav class="crumb" aria-label="パンくずリスト"><ol><li><a href="${CB}">トップ</a></li><li><a href="${CB}#works">Works</a></li><li><span aria-current="page">${esc(p.title)}</span></li></ol></nav>

    <header class="cs-hero">
      <div class="cs-hero__main">
        <p class="case__no"><span>${pad(i + 1)}</span>${esc(p.year)}${kindTag(p.kind)}</p>
        <h1 class="cs-hero__title">${esc(p.title)}</h1>
        <p class="case__type">${esc(p.type)}</p>
        ${p.badge ? `<p class="case__badge">${esc(p.badge)}</p>` : ""}
      </div>
      <div class="cs-hero__side">
        <p class="cs-hero__summary">${esc(c.summary)}</p>
        <dl class="cs-facts">
          <div><dt>担当</dt><dd>${esc(p.role)}</dd></div>
          <div><dt>制作</dt><dd>${esc(p.year)}年・${esc(p.kind)}</dd></div>
          <div><dt>技術</dt><dd class="case__stack">${p.stack.map(esc).join("<i>/</i>")}</dd></div>
        </dl>
        <p class="case__links"><a class="btn btn--main" href="${esc(demo)}"${ext(demo)}>デモサイトを見る${ARROW}${newTab(demo)}</a>${subLinks(p)}</p>
        ${p.note ? `<p class="case__note">※${esc(p.note)}</p>` : ""}
      </div>
    </header>

    <div class="cs-cover">
      <figure class="cs-cover__pc">${pc(CB, p.shots.main[0], p.shots.main[1], "(max-width: 1440px) 94vw, 1360px", true)}</figure>
      <figure class="cs-cover__ph">${phone(CB, p.shots.phone[0], p.shots.phone[1], true)}</figure>
    </div>


    <nav class="cs-toc" aria-label="このページの目次"><ol>
      <li><a href="#cs-bg">制作の背景</a></li><li><a href="#cs-problem">解決したい課題</a></li><li><a href="#cs-design">設計・デザイン</a></li><li><a href="#cs-features">主な機能</a></li><li><a href="#cs-impl">技術・実装</a></li><li><a href="#cs-screens">完成画面</a></li>
    </ol></nav>

    <div class="cs-body">${sec("01", "bg", "制作の背景", `
          <p class="cs-lead">${esc(c.background)}</p>
          <dl class="cs-def"><div><dt>目的</dt><dd>${esc(p.purpose)}</dd></div><div><dt>対象</dt><dd>${esc(c.users)}</dd></div></dl>`)}
      ${sec("02", "problem", "解決したい課題", `
          <p class="cs-problem">${esc(c.problem)}</p>`)}
      ${sec("03", "design", "設計・デザイン", `
          ${list(c.design)}`)}
      ${sec("04", "features", "主な機能", `
          ${list(c.features)}`)}
      ${sec("05", "impl", "技術・実装", `
          <p class="cs-lead">${esc(c.implLead)}</p>
          ${list(c.impl)}
          <p class="cs-stack"><b>使用技術</b>${p.stack.map(t => `<span>${esc(t)}</span>`).join("")}</p>`)}
    </div>

    <section class="scenes" aria-labelledby="cs-screens">
      <h2 class="scenes__h" id="cs-screens"><b>06</b>完成画面・画面一覧</h2>${c.scenes.map((sc, k) => `
      <figure class="scene scene--${sc.layout} rv">
        <div class="scene__media">${sc.items.map(([n, t]) => `<span class="scene__f scene__f--${t}">${t === "phone" ? phone(CB, n, `${p.title}：${sc.title}`) : pc(CB, n, `${p.title}：${sc.title}`, sc.layout === "wide" ? "(max-width: 1440px) 94vw, 1360px" : "(max-width: 900px) 94vw, 60vw")}</span>`).join("")}</div>
        <figcaption class="scene__cap"><b>${pad(k + 1)}</b><span class="scene__t">${esc(sc.title)}</span><span class="scene__n">${esc(sc.note)}</span></figcaption>
      </figure>`).join("")}
    </section>

    <section class="cs-end" aria-label="ほかの作品へ">
      <p class="cs-end__cta"><a class="btn btn--main" href="${esc(demo)}"${ext(demo)}>${esc(p.title)} のデモサイトを見る${ARROW}${newTab(demo)}</a><a class="tlink tlink--back" href="${CB}#works">${LEFT}作品一覧へ戻る</a></p>
      <nav class="pager" aria-label="前後の代表作">
        <a class="pager__a" href="${CB}case/${prev.id}/" rel="prev"><span class="pager__k">${LEFT}前の作品</span><span class="pager__t">${esc(prev.title)}</span><span class="pager__s">${esc(prev.type)}</span></a>
        <a class="pager__a pager__a--next" href="${CB}case/${next.id}/" rel="next"><span class="pager__k">次の作品${RIGHT}</span><span class="pager__t">${esc(next.title)}</span><span class="pager__s">${esc(next.type)}</span></a>
      </nav>
    </section>

    <section class="contact contact--mini" aria-labelledby="h-contact">
      <h2 class="sec__label" id="h-contact"><b>Contact</b>お問い合わせ</h2>
      <p class="contact__txt">採用に関するご連絡やWeb制作のご相談は、こちらのメールアドレスまでお願いいたします。</p>
      <a class="contact__mail" href="${esc(mailHref)}"><span>${esc(C.email)}</span>${MAIL_ARROW}</a>
      <footer class="ft"><span>© 2026 Kenshin Kawagoe</span><a href="${CB}">トップページへ</a><a href="#top">Top ↑</a></footer>
    </section>
  </main>
` + footerScripts(CB);
  fs.mkdirSync(path.join(root, "case", p.id), { recursive: true });
  fs.writeFileSync(path.join(root, "case", p.id, "index.html"), html);
  report.push(`case/${p.id}/index.html ` + Buffer.byteLength(html) + " bytes");
});

/* ---------- sitemap.xml / robots.txt ---------- */
const today = new Date().toISOString().slice(0, 10);
const urls = [S.url, ...D.picks.map(p => `${S.url}case/${p.id}/`)];
fs.writeFileSync(path.join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(root, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${S.url}sitemap.xml\n`);
report.push("sitemap.xml / robots.txt");
console.log(report.join("\n"));
