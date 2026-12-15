/* =========================================================
   KENSHIN KAWAGOE — Portfolio / 掲載内容
   ここを編集したら `node tools/build.js` を実行すると index.html に反映されます。
   内容は職務経歴書と各作品の説明資料から確認できた事実だけを載せています。
   ========================================================= */
window.DATA = {
  site: {
    url: "https://nisnek.github.io/",
    title: "川越 謙臣｜Webデザイナー・フロントエンドエンジニア ポートフォリオ",
    description: "川越謙臣（かわごえ けんしん）のポートフォリオ。Webデザインを軸に、フロントエンドの実装まで担当します。Webサイト・Webアプリケーションの制作実績、職務経歴、スキルを掲載しています。",
  },

  profile: {
    nameJa: "川越 謙臣", nameKana: "かわごえ けんしん", nameEn: "Kenshin Kawagoe",
    photo: "assets/img/portrait.jpg",
    base: "岐阜県",
    goal: "Webデザイナー／フロントエンドエンジニア",
    likes: "コーヒー・旅行・ランニング・料理",
    eyebrow: "Web Design / Frontend Development",
    catch: "デザインと技術の両面から、\n課題を解決する。",
    lead: "使う人が迷わない画面を設計し、自分の手で実装まで仕上げます。企画・設計から公開後の改善まで担当します。",
    intro: [
      "Webデザインを軸に、Webサイト・Webアプリケーションを制作しています。見た目を整えるだけでなく、「使う人が迷わず目的を果たせるか」を基準に、画面の設計から実装、動作確認までを自分で進めてきました。",
      "株式会社melaではWebサイトの更新・改善とデザイン制作を、その後はシステムの運用・保守を担当しました。数値を見て改善する視点と、手順を確かめる慎重さは、今の制作の土台になっています。",
    ],
  },

  strengths: [
    { title: "デザインから実装まで", text: "配色・書体・レイアウトを決め、React・TypeScript や JavaScript で動く画面に仕上げます。" },
    { title: "使う人の手順から考える", text: "予約を段階に分ける、選べない理由を示す、エラーには直し方を書く。迷う場所を先に考えます。" },
    { title: "公開後まで責任を持つ", text: "自動テストで動作を確かめてから公開し、公開後も手直しを続けます。" },
  ],

  /* ---------- 代表作（3点）
     layout：wide（横長の大画面）／split（文章と画像を左右に）／mosaic（画像を組み合わせ） ---------- */
  picks: [
    {
      id: "park", layout: "wide",
      title: "大高緑地", type: "公園の公式サイト（公開サイト＋管理画面）", year: "2023 → 2026",
      badge: "Webコンペ 金賞（最優秀賞）のデザインを発展",
      role: "デザイン（2023）／設計・実装（2026）",
      purpose: "学生時代に金賞を受賞した観光サイトを、実際の公園で運用できる公式サイトにする。",
      points: [
        { k: "デザイン", v: "受賞時のデザイン（ローディング演出・縦書きのリード）を引き継ぎ、施設を種類で絞り込める構成に。" },
        { k: "実装", v: "管理画面から施設やイベントを更新できる仕組みを Node.js と SQLite で実装。ログインや CSRF 対策も。" },
      ],
      stack: ["Node.js", "SQLite", "HTML", "CSS", "JavaScript", "jQuery"],
      shots: {
        main: ["park-01", "大高緑地 公式サイトのトップ。竹林を見上げた写真に「大高緑地」のタイトル"],
        sub: ["park-02", "施設案内のページ。種類で絞り込めるボタンと施設のカード"],
        phone: ["park-06", "スマートフォンでの園内マップのページ"],
      },
      links: [
        { label: "デモを見る", url: "https://nisnek.github.io/portfolio/works/park/index.html", main: true },
        { label: "受賞時のサイト（2023）", url: "https://nisnek.github.io/works/odaka/index.html" },
        { label: "ソースコード", url: "https://github.com/NISNEK/NISNEK.github.io/tree/main/portfolio/works/park" },
      ],
      note: "公開中のデモは静的版です。管理画面はサーバー版で動作します。",
    },
    {
      id: "lueur", layout: "split",
      title: "Maison Lueur", type: "美容室の予約・受付管理システム", year: "2026",
      role: "業務設計／UIデザイン／実装／テスト",
      purpose: "予約から来店後のカルテ記録まで、美容室の業務の流れをそのまま画面にする。",
      points: [
        { k: "デザイン", v: "予約済み・休業日・スタッフの休みを表示し分け、選べない理由が分かる予約カレンダー。" },
        { k: "実装", v: "予約枠の判定を1つの関数に集約し、予約画面と管理画面で同じ判定を使う構成。ルールは自動テストで確認。" },
      ],
      stack: ["React", "TypeScript", "Tailwind CSS", "esbuild"],
      shots: {
        main: ["lueur-01", "Maison Lueur のお客様向けトップ。「光をまとう、私だけの髪へ。」のコピーとサロンの写真"],
        sub: ["lueur-04", "スタッフ向け管理画面のダッシュボード"],
        phone: ["lueur-08", "スマートフォンでの Web 予約。メニューを選ぶ画面"],
      },
      links: [
        { label: "デモを見る", url: "https://nisnek.github.io/portfolio/works/lueur/index.html", main: true },
        { label: "ソースコード", url: "https://github.com/NISNEK/NISNEK.github.io/tree/main/portfolio/works/lueur" },
      ],
      note: "管理画面は、ログイン画面に表示しているデモ用アカウントで試せます。",
    },
    {
      id: "tekoba", layout: "mosaic",
      title: "TEKOBA DIY", type: "DIY 支援 Web サービス", year: "2026",
      role: "企画／UIデザイン／実装",
      purpose: "DIY を始めたい人が、作品選びから材料の買い出し、制作、完成まで迷わず進めるようにする。",
      points: [
        { k: "デザイン", v: "「選ぶ → 決める → 買う → 作る → 記録する」の流れを各ページに示し、次の行動へ迷わず進める構成。" },
        { k: "実装", v: "寸法から木材の本数と費用を計算し、3つの配置パターンを比べられる木取り図メーカー。図は SVG で描画。" },
      ],
      stack: ["HTML", "CSS", "JavaScript", "SVG"],
      shots: {
        main: ["tekoba-02", "木取り図メーカー。3つの配置パターンを費用・本数・使用率で比較する画面"],
        sub: ["tekoba-01", "TEKOBA のトップ。「つくる時間を、暮らしの楽しみに。」のコピーと木工の写真"],
        phone: ["tekoba-06", "スマートフォンでの木取り図メーカー"],
      },
      links: [
        { label: "デモを見る", url: "https://nisnek.github.io/portfolio/works/tekoba/index.html", main: true },
        { label: "ソースコード", url: "https://github.com/NISNEK/NISNEK.github.io/tree/main/portfolio/works/tekoba" },
      ],
    },
  ],

  /* ---------- その他の Web 作品（個人制作） ---------- */
  others: [
    { id: "tasklane", title: "Tasklane", type: "タスク管理アプリ", stack: "React / TypeScript", year: "2026",
      text: "ダッシュボード・ボード・カレンダーを1つに。削除しても「元に戻す」で戻せる安心感にこだわりました。",
      url: "https://nisnek.github.io/portfolio/works/tasklane/index.html", alt: "Tasklane のダッシュボード" },
    { id: "lumina", title: "LUMINA CINEMAS", type: "映画館の公式サイト", stack: "HTML / CSS / JavaScript", year: "2026",
      text: "作品選びから座席指定まで6ステップで進むチケット購入。映写の光をモチーフにした配色。",
      url: "https://nisnek.github.io/portfolio/works/lumina/index.html", alt: "LUMINA CINEMAS のトップ。映画館の客席の写真" },
    { id: "royal", title: "THE ROYAL", type: "ホテルの公式サイト", stack: "HTML / CSS / JavaScript", year: "2026",
      text: "学校課題のサイトを、空室検索から予約・キャンセルまで操作できるサイトに作り直しました。",
      url: "https://nisnek.github.io/portfolio/works/royal/index.html", alt: "THE ROYAL のトップ。ホテルのロビーの写真と空室検索" },
    { id: "kasane", title: "KASANE", type: "アパレルの EC サイト", stack: "HTML / CSS / JavaScript", year: "2026",
      text: "写真と余白で世界観を見せるページと、操作性を優先する一覧・購入手続きで強弱を切り替えました。",
      url: "https://nisnek.github.io/portfolio/works/kasane/index.html", alt: "KASANE のトップ。「Layers of Quiet.」のコピーとモデルの写真" },
    { id: "harunoki", title: "ハルノキ", type: "コーヒー店の公式サイト", stack: "HTML / CSS / JavaScript", year: "2026",
      text: "メニュー・今日の営業・混み具合と豆の通販を1ページに。縦書きのコピーと深い緑で落ち着いた時間を表現。",
      url: "https://nisnek.github.io/portfolio/works/harunoki/index.html", alt: "ハルノキのトップ。深い緑の背景に縦書きのコピー" },
  ],

  /* ---------- 実務での制作 ---------- */
  jobWorks: [
    { title: "Webサイトの更新・改善", org: "株式会社mela", text: "コンテンツの企画・更新と、アクセス数などの数値に基づく改善。インタビュー記事の取材・制作も担当。" },
    { title: "ロゴ・店頭ポスター・キービジュアル", org: "株式会社mela", text: "Photoshop・Illustrator でのデザイン制作と、提案資料の作成補助。", url: "assets/img/works/kakigori-full.jpg", urlLabel: "制作例：かき氷の店頭看板" },
    { title: "生成AIを活用した業務改善ツール", org: "株式会社エイジェック", text: "システム運用・保守の現場で、繰り返し作業の手間に気づき、自主的に企画・制作。" },
  ],

  /* ---------- 個人開発（簡潔に） ---------- */
  personalApp: {
    title: "MAKURIX", type: "iPhone 向けオンラインゲーム", year: "2026",
    text: "オンラインゲームを個人で企画・制作し、App Store で公開しました。自分で考えたものを、実際に人が使えるサービスとして形にした経験です。",
    url: "https://apps.apple.com/jp/app/makurix-3d%E7%AB%B6%E8%BC%AA%E3%83%AC%E3%83%BC%E3%82%B9%E3%82%B2%E3%83%BC%E3%83%A0/id6830153708",
  },

  /* ---------- 仕事の進め方 ---------- */
  steps: [
    { icon: "search", t: "課題・目的を理解する", d: "誰が、何のために使うのかを最初に決めます。Maison Lueur では、店舗業務の流れを書き出すところから始めました。" },
    { icon: "book", t: "情報を整理し、設計する", d: "ページ構成と画面の流れ、データの形を決めます。TEKOBA は利用者の行動の順に全15ページを組み立てました。" },
    { icon: "code", t: "デザイン・実装", d: "配色・書体・余白のルールを先に決め、その意図を崩さずに実装します。" },
    { icon: "check", t: "動作を確かめる", d: "エラーや空の状態まで確認します。Tasklane では 39 項目の E2E テストを書きました。" },
    { icon: "loop", t: "公開・改善", d: "GitHub Pages で公開し、気づいた点を直し続けます。" },
  ],

  /* ---------- 職務経歴（実務） ---------- */
  careerNote: "経験社数 3社 ／ システム運用・保守 1年2か月・Web運用・デザイン 1年10か月・接客・販売 2年8か月（期間は一部重複）",
  jobs: [
    {
      period: "2025.08 — 2026.09", company: "株式会社エイジェック", type: "正社員",
      role: "システム運用・保守（NTTドコモソリューションズ株式会社に常駐）",
      points: ["社内システムの稼働監視・定常運用、夜間のシステム更新", "障害時の一次対応と、関係者への報告・情報共有", "生成AIを活用した業務改善ツールを自主的に制作"],
      gain: "手順を確かめる慎重さは、公開前の動作確認や自動テストを書く習慣に活きています。",
    },
    {
      period: "2023.10 — 2025.07", company: "株式会社mela", type: "アルバイト → インターン → 契約社員",
      role: "Web運用・マーケティング・デザイン",
      points: ["クライアントの Webサイトのコンテンツ企画・更新と、数値に基づく改善", "インタビュー記事の取材・制作", "ロゴ・店頭ポスターなどのデザイン制作、提案資料の作成補助"],
      gain: "見た目だけでなく「使われて成果につながるか」を基準に画面を考えるようになりました。",
    },
    {
      period: "2022.05 — 2024.12", company: "スターバックス コーヒー ジャパン株式会社", type: "パート・アルバイト",
      role: "リザーブストアでの接客・販売、トレーナー、時間帯責任者（SSV）",
      points: ["コーヒーの専門知識を活かした商品提案", "トレーナーとして新人の育成", "SSV としてスタッフの配置と店舗運営を担当"],
      gain: "お客様がどこで迷うかを先に考える経験が、手順を段階に分ける画面設計に活きています。",
    },
  ],
  personal: [
    { y: "2026", t: "Webアプリケーション・Webサイト 8点を制作し、GitHub Pages で公開" },
    { y: "2026.11", t: "オンラインゲーム MAKURIX を個人で制作し、App Store で公開" },
  ],
  awards: [
    { date: "2024.03", rank: "金賞（最優秀賞）", title: "三大都市（名古屋・大阪・東京）合同大会 Webコンペティション", note: "大高緑地の観光サイトで受賞" },
    { date: "2023.12", rank: "銅賞", title: "学内大会 チーム開発プロジェクト" },
  ],
  education: [
    { y: "2022.03", t: "享栄高等学校 卒業" },
    { y: "2022.04", t: "HAL名古屋 基本情報処理学科 入学" },
    { y: "2024.11", t: "同校 中途退学（Web・マーケティングの実務に専念するため）" },
  ],

  /* ---------- スキル（対応できる業務ごと）
     lv：実務／個人制作／学校 ---------- */
  skills: [
    { en: "Web Design", group: "Webデザイン",
      task: "サイトのコンセプト設計、配色・書体・レイアウト、PC・スマートフォンの画面デザイン、グラフィック制作",
      items: [["Web・UI デザイン", "個人制作・学校"], ["レスポンシブデザイン", "個人制作"], ["Photoshop / Illustrator", "実務"]] },
    { en: "Frontend", group: "フロントエンド開発",
      task: "デザインをもとにしたコーディング、絞り込み・検索・カート・入力チェックなどの画面機能",
      items: [["HTML / CSS", "個人制作・学校"], ["JavaScript", "個人制作・学校"], ["jQuery", "学校"]] },
    { en: "Web Application", group: "Webアプリケーション制作",
      task: "業務の流れを整理した画面設計、状態管理を含むアプリの実装、管理画面とデータベース、自動テスト",
      items: [["React / TypeScript", "個人制作"], ["Tailwind CSS", "個人制作"], ["Node.js / SQLite", "個人制作"], ["Playwright", "個人制作"]] },
    { en: "Operation", group: "運用・改善",
      task: "Webサイトの更新と数値に基づく改善、システムの監視・定常運用と障害時の一次対応、作業の効率化",
      items: [["Webサイトの更新・改善", "実務"], ["システム運用・保守", "実務"], ["生成AI の活用", "実務・個人制作"], ["Git / GitHub", "個人制作"]] },
  ],

  contact: {
    email: "nisnek0508@gmail.com",
    subject: "【ポートフォリオを見て】お問い合わせ",
    purposes: ["採用に関するご連絡", "カジュアル面談のご依頼", "Web制作のご相談"],
    github: "https://github.com/NISNEK",
  },
};
