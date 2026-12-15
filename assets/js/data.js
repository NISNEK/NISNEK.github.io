/* =========================================================
   KENSHIN KAWAGOE — Portfolio
   掲載内容はすべてこのファイルで編集できます。
   内容は職務経歴書と、各作品の README・説明資料から確認できた事実だけを載せています。
   ========================================================= */
window.DATA = {
  profile: {
    nameJa: "川越 謙臣", nameKana: "かわごえ けんしん", nameEn: "Kenshin Kawagoe",
    role: "Web Designer / Front-end Developer",
    photo: "assets/img/portrait.jpg",
    birth: "2003-05-08", // 年齢は自動計算
    from: "広島県", base: "岐阜県",
    likes: ["コーヒー", "旅行", "ランニング", "料理"],
    goal: "Webデザイナー／フロントエンドエンジニア",
    eyebrow: "Web Design / Frontend Development",
    catch: "デザインと技術の両面から、\n課題を解決する。",
    lead: "企画・設計からデザイン、実装、公開後の改善まで担当します。React・TypeScript の Webアプリケーションと、HTML・CSS・JavaScript の Webサイトを制作しています。",
    // ファーストビューの要点（採用担当者が最初に知りたいこと）
    points: [
      { k: "実務", v: "Webサイトの運用・改善とデザイン制作／システム運用・保守" },
      { k: "制作", v: "Webアプリ・Webサイト 8点（React・TypeScript／HTML・CSS・JavaScript）" },
      { k: "受賞", v: "三大都市合同 Webコンペ 金賞（最優秀賞）" },
    ],
    intro: [
      "Webデザインとフロントエンド開発を中心に、Webサイト・Webアプリケーションを制作しています。見た目を整えるだけでなく、「使う人が迷わず目的を果たせるか」を軸に、画面の設計から実装、動作確認までを自分で進めてきました。",
      "株式会社melaでは、クライアントのWebサイトの更新・改善と、ロゴや店頭ポスターのデザインを担当しました。アクセス数を見ながら更新内容を考えるなかで、デザインは使われて成果につながってはじめて意味があると実感しています。その後のシステム運用・保守の仕事では、手順を一つずつ確かめる慎重さと、異常があればすぐに事実を整理して共有する姿勢を身につけました。",
      "個人では、予約管理システムやタスク管理アプリ、iPhone ゲームなどを、企画から公開まで自分で進めています。",
    ],
  },

  /* ---------- 強み ---------- */
  strengths: [
    { icon: "spark", title: "デザインと実装を行き来できる", text: "配色・書体・レイアウトの設計から、React・TypeScript や JavaScript での実装までを担当。デザインの意図を崩さずに、動く画面に落とし込めます。" },
    { icon: "people", title: "使う人の手順から画面を考える", text: "予約を段階に分ける、選べない枠には理由を表示する、エラーには直し方まで書く。接客の現場で身につけた「相手がどこで迷うか」を先に考える視点を、画面設計に活かしています。" },
    { icon: "flag", title: "品質と運用まで考える", text: "自動テストで動作を確かめてから公開し、公開後も手直しを続けます。システム運用・保守の経験から、安定して使い続けられることを重視しています。" },
  ],

  /* ---------- 代表作（3点） ----------
     目的・課題・担当・使用技術・工夫・実現したことを、作品の説明資料から確認できる範囲で記載 */
  picks: [
    {
      title: "大高緑地", titleJa: "公園の公式サイト（公開サイト＋管理画面）",
      kind: "個人制作", award: "金賞（最優秀賞）のデザインを発展", year: "2023 → 2026",
      image: "assets/img/works/park", alt: "大高緑地 公式サイトのトップページ。竹林を見上げた写真に「大高緑地」のタイトル",
      role: "デザイン（2023）／設計・実装（2026）",
      purpose: "学生時代に金賞を受賞した観光サイトのデザインを引き継ぎ、実際の公園で運用できる公式サイトにする。",
      problem: "静的なサイトのままでは、施設やイベントの情報を更新するたびに HTML を直接書き換える必要があった。",
      design: ["受賞時のデザイン（ローディング演出・縦書きのリード・施設スライダー）を引き継ぎ", "施設案内を種類で絞り込めるようにし、園内マップ・イベントへ迷わず移動できる構成に"],
      impl: ["管理画面（ログイン・画像アップロード・お問い合わせ管理）から施設やイベントを更新でき、HTML の書き換えが不要に。Node.js 組み込みの SQLite で動作", "パスワードのハッシュ化・CSRF 対策・SQL のプレースホルダなどの安全対策と、管理操作までを確かめる自動テスト"],
      stack: ["Node.js", "SQLite", "HTML", "CSS", "JavaScript", "jQuery"],
      links: [
        { label: "デモを見る", url: "https://nisnek.github.io/portfolio/works/park/index.html", main: true },
        { label: "受賞時のサイト（2023）", url: "https://nisnek.github.io/works/odaka/index.html" },
        { label: "ソースコード", url: "https://github.com/NISNEK/NISNEK.github.io/tree/main/portfolio/works/park", code: true },
      ],
      note: "公開中のデモは静的版です。管理画面はサーバー版（Node.js）で動作します。",
    },
    {
      title: "Maison Lueur", titleJa: "美容室の予約・受付管理システム",
      kind: "個人制作", year: "2026",
      image: "assets/img/works/lueur", alt: "Maison Lueur のお客様向けトップページ。「光をまとう、私だけの髪へ。」のコピーとサロンの写真",
      role: "業務設計／UIデザイン／実装／テスト",
      purpose: "「予約 → 確認・確定 → 変更・キャンセル → 来店 → カルテ記録」という美容室の業務の流れを、そのまま画面にする。",
      problem: "日付・時間・スタッフ・営業時間・メニューの所要時間が絡む予約枠を、重複なく正しく判定すること。",
      design: ["予約済み・休業日・スタッフの休みを表示し分け、選べない理由が分かるカレンダー", "入力エラーは項目の直下に、直し方まで書いて表示"],
      impl: ["お客様向けの5ステップ予約と、スタッフ向けの管理画面（予約一覧・カレンダー・顧客カルテ）を1つのデータで連動", "予約枠の判定を1つの関数に集約し、予約画面・管理画面・確定直前の再チェックが同じ判定を通る構成。予約ルール 20 項目などを自動テストで確認"],
      stack: ["React", "TypeScript", "Tailwind CSS", "esbuild", "D3"],
      links: [
        { label: "デモを見る", url: "https://nisnek.github.io/portfolio/works/lueur/index.html", main: true },
        { label: "ソースコード", url: "https://github.com/NISNEK/NISNEK.github.io/tree/main/portfolio/works/lueur", code: true },
      ],
      note: "管理画面は、ログイン画面に表示しているデモ用アカウントで試せます。",
    },
    {
      title: "TEKOBA DIY", titleJa: "DIY支援Webサービス",
      kind: "個人制作", year: "2026",
      image: "assets/img/works/tekoba", alt: "TEKOBA のトップページ。「つくる時間を、暮らしの楽しみに。」のコピーと木工の写真",
      role: "企画／UIデザイン／実装",
      purpose: "DIY を始めたい人が「作品選び → 寸法・材料 → 買い出し → 制作 → 完成」まで迷わず進めるようにする。",
      problem: "レシピを読むだけでは買い物や作業の段取りにつながらず、計算ツールもばらばらに使うことになりがちなこと。",
      design: ["「選ぶ → 決める → 買う → 作る → 記録する」の流れを各ページに表示し、次のページへ迷わず進める構成", "入力エラー・保存完了・削除の取り消しなど、操作の結果が分かる表示を全機能でそろえた"],
      impl: ["木取り図メーカー：寸法から必要な木材の本数・費用を計算し、3つの配置パターンを比較。図は SVG を JavaScript で生成", "寸法・買い物・工程の保存データを1か所の計算から共有し、どのページでも材料費と進み具合が一致"],
      stack: ["HTML", "CSS", "JavaScript", "SVG", "localStorage"],
      links: [
        { label: "デモを見る", url: "https://nisnek.github.io/portfolio/works/tekoba/index.html", main: true },
        { label: "ソースコード", url: "https://github.com/NISNEK/NISNEK.github.io/tree/main/portfolio/works/tekoba", code: true },
      ],
    },
  ],

  /* ---------- その他の作品：Webサイト・Webアプリ（個人制作） ---------- */
  webWorks: [
    { title: "Tasklane", sub: "タスク・プロジェクト管理アプリ", stack: ["React", "TypeScript", "Tailwind CSS", "Playwright"],
      text: "ダッシュボード・ボード・カレンダー・分析を1つにまとめたタスク管理アプリ。削除しても「元に戻す」で戻せます。Playwright で E2E テスト 39 項目。",
      url: "https://nisnek.github.io/portfolio/works/tasklane/index.html" },
    { title: "LUMINA CINEMAS", sub: "映画館の公式サイト", stack: ["HTML", "CSS", "JavaScript", "SVG"],
      text: "作品 → 上映日 → 上映回 → 座席 → 券種 → 確認の6ステップで進むチケット購入と、7日分の上映スケジュール。",
      url: "https://nisnek.github.io/portfolio/works/lumina/index.html" },
    { title: "THE ROYAL", sub: "ホテルの公式サイト", stack: ["HTML", "CSS", "JavaScript"],
      text: "見た目中心だった学校課題のサイトを、空室検索から予約・確認・キャンセルまで操作できるサイトに作り直しました。",
      url: "https://nisnek.github.io/portfolio/works/royal/index.html" },
    { title: "KASANE", sub: "アパレルブランドの ECサイト", stack: ["HTML", "CSS", "JavaScript"],
      text: "写真と余白で世界観を伝えるページと、操作しやすさを優先する一覧・購入手続きで、デザインの強弱を切り替えました。",
      url: "https://nisnek.github.io/portfolio/works/kasane/index.html" },
    { title: "ハルノキ", sub: "コーヒー店の公式サイト", stack: ["HTML", "CSS", "JavaScript", "Python"],
      text: "メニュー・今日の営業・混み具合と豆の通販を1ページに。写真のクレジット管理などを Python で自動化しました。",
      url: "https://nisnek.github.io/portfolio/works/harunoki/index.html" },
  ],

  /* ---------- 実務での制作・取り組み ---------- */
  jobWorks: [
    { feat: true, cat: "業務改善", title: "生成AIを活用した業務改善ツール", sub: "株式会社エイジェック（システム運用・保守）", use: ["生成AI", "Excel", "PowerPoint"],
      text: "社内システムの運用・保守で、毎日の繰り返し作業に手間がかかっていることに気づき、生成AIを活用した業務改善ツールを、自主的に企画・制作しました。" },
    { cat: "Web", title: "クライアントサイトの更新・改善", sub: "株式会社mela", use: ["WordPress", "アクセス解析"],
      text: "Webサイトのコンテンツ企画・更新と、アクセス数などの数値に基づく改善。社内メンバーへのインタビュー記事の取材・制作も担当しました。" },
    { cat: "Design", title: "かき氷の店頭看板", sub: "株式会社mela", use: ["Photoshop", "Illustrator"], url: "assets/img/works/kakigori-full.jpg", urlLabel: "看板を見る",
      text: "通りがかった人に一目で伝わるよう、商品写真を大きく使い、季節限定であることと価格がすぐ分かる構成にしました。" },
    { cat: "Design", title: "ロゴ・ポスター・社内ビジュアル", sub: "株式会社mela", use: ["Photoshop", "Illustrator"],
      text: "ブランドのキービジュアル、会社のビジョンマップ、行動指針のポスターなどのデザイン制作と、提案資料の作成補助を担当しました。" },
  ],

  /* ---------- 個人開発：iOS ゲーム ---------- */
  makurix: {
    title: "MAKURIX", sub: "iOS向け 3Dオンライン対戦レースゲーム（2026年11月 App Store 公開）",
    text: "企画・開発から、App Store への申請・公開、公開後のアップデートまでを一人で担当しました。公式サイトも HTML・CSS・JavaScript で制作しています。",
    image: "https://makurix.app/assets/img/ogp.jpg?v=20261110",
    stack: [{ k: "ゲーム", v: ["Unity", "C#"] }, { k: "公式サイト", v: ["HTML", "CSS", "JavaScript"] }],
    links: [
      { label: "App Store", url: "https://apps.apple.com/jp/app/makurix-3d%E7%AB%B6%E8%BC%AA%E3%83%AC%E3%83%BC%E3%82%B9%E3%82%B2%E3%83%BC%E3%83%A0/id6830153708", main: true },
      { label: "公式サイト", url: "https://makurix.app/" },
    ],
  },

  /* ---------- 仕事の進め方 ---------- */
  steps: [
    { icon: "search", t: "課題・目的を理解する", d: "誰が、何のために使うのかを最初に決めます。Maison Lueur では、予約から来店後のカルテ記録までの店舗業務の流れを書き出すところから始めました。" },
    { icon: "book", t: "情報を整理し、設計する", d: "ページ構成と画面の流れ、データの形を決めます。TEKOBA では「選ぶ → 決める → 買う → 作る → 記録する」の流れに沿って全15ページを組み立てました。" },
    { icon: "code", t: "デザイン・実装", d: "配色・書体・余白のルールを先に決め、デザインの意図を崩さずに実装します。PC とスマートフォンでは操作方法まで切り替えます。" },
    { icon: "check", t: "動作を確かめる", d: "入力エラーや空の状態など、うまくいかない場合の表示まで確認します。Tasklane では Playwright で 39 項目の E2E テストを書きました。" },
    { icon: "loop", t: "公開・改善", d: "GitHub Pages で公開し、気づいた点を直し続けます。運用・保守の経験から、公開後も安定して使えることを重視しています。" },
  ],

  /* ---------- 職務経歴（職務経歴書より・新しい順） ---------- */
  careerNote: "経験社数 3社 ／ システム運用・保守 1年2か月・Web運用・デザイン 1年10か月・接客・販売 2年8か月（期間は一部重複）",
  personal: [
    { y: "2026", t: "Webアプリケーション・Webサイト 8点を制作し、GitHub Pages で公開", d: "React・TypeScript、HTML・CSS・JavaScript、Node.js（上の Works に掲載）" },
    { y: "2026.11", t: "iPhone ゲーム MAKURIX を App Store で公開", d: "Unity・C#。企画から公開後のアップデートまで一人で担当" },
  ],
  jobs: [
    {
      icon: "server", period: "2025.08 — 2026.09", company: "株式会社エイジェック", type: "正社員",
      role: "システム運用・保守（NTTドコモソリューションズ株式会社に常駐）",
      points: ["社内システムの稼働監視・定常運用、夜間のシステム更新、遠隔地拠点での検証", "障害発生時の一次対応と、関係者への報告・情報共有", "繰り返し作業の課題を見つけ、生成AIを活用した業務改善ツールを自主的に制作"],
      use: ["生成AI", "Excel", "PowerPoint"],
      gain: "手順を一つずつ確かめる慎重さは、公開前の動作確認や自動テストを書く習慣に。気づいた課題を自分で形にする姿勢は、個人での制作につながっています。",
    },
    {
      icon: "browser", period: "2023.10 — 2025.07", company: "株式会社mela", type: "アルバイト → インターン → 契約社員",
      role: "Web運用・マーケティング・デザイン",
      points: ["クライアントのWebサイトのコンテンツ企画・更新と、アクセス数などの数値に基づく改善", "社内メンバーへのインタビュー記事の取材・制作", "ロゴ・店頭ポスターなどのデザイン制作、提案資料の作成補助"],
      use: ["WordPress", "Photoshop", "Illustrator", "アクセス解析"],
      gain: "アクセス数を見ながら更新内容を考えた経験から、見た目だけでなく「使われて成果につながるか」を基準に画面を考えています。",
    },
    {
      icon: "cup", period: "2022.05 — 2024.12", company: "スターバックス コーヒー ジャパン株式会社", type: "パート・アルバイト",
      role: "リザーブストアでの接客・販売、トレーナー、時間帯責任者（SSV）",
      points: ["専門性の高いコーヒーの知識を活かした商品提案", "トレーナーとして新人の育成", "SSV としてスタッフの配置・休憩・役割分担を判断し、店舗運営とトラブルに対応"],
      gain: "お客様がどこで迷うかを先に考える接客の経験が、予約や購入の手順を段階に分けるなどの画面設計に活きています。",
    },
  ],

  /* ---------- スキル
     lv: 実務＝仕事で使用 / 個人制作＝個人の制作・開発で使用 / 学校＝専門学校の課題・コンペで使用 ---------- */
  skills: [
    { en: "Web Design", group: "Webデザイン", icon: "pen",
      task: "サイトのコンセプト設計、配色・書体・レイアウトの決定、PC・スマートフォン両方の画面デザイン、バナーやポスターなどのグラフィック制作",
      items: [
        { name: "Web・UI デザイン", lv: ["個人制作", "学校"], can: "予約や購入を段階に分ける、選べない理由を表示するなど、迷わない手順を設計します。" },
        { name: "レスポンシブデザイン", lv: ["個人制作"], can: "画面幅に合わせて、レイアウトだけでなく操作方法まで切り替えます。" },
        { name: "Photoshop / Illustrator", lv: ["実務"], can: "ロゴ・店頭ポスター・キービジュアルを制作しました（株式会社mela）。" },
      ] },
    { en: "Frontend", group: "フロントエンド開発", icon: "code",
      task: "デザインをもとにしたコーディング、動きのある UI、絞り込み・検索・カート・入力チェックなどの画面機能の実装",
      items: [
        { name: "HTML / CSS", lv: ["個人制作", "学校"], can: "意味の通るマークアップと、座席表や予約カレンダーのように状態がひと目で分かる UI を作れます。" },
        { name: "JavaScript", lv: ["個人制作", "学校"], can: "フレームワークなしで、データからの画面描画やブラウザへの保存を実装できます。" },
        { name: "jQuery", lv: ["学校"], can: "金賞を受賞した観光サイトのスライダーや演出で使用しました。" },
      ] },
    { en: "Web Application", group: "Webアプリケーション制作", icon: "spark",
      task: "業務の流れを整理した画面設計、状態管理を含むアプリの実装、管理画面とデータベースの構築、自動テスト",
      items: [
        { name: "React / TypeScript", lv: ["個人制作"], can: "画面を部品に分け、型で守りながら予約システムやタスク管理アプリを実装しました。" },
        { name: "Tailwind CSS", lv: ["個人制作"], can: "色・余白・書体をデザイントークンとして決め、見た目を統一しています。" },
        { name: "Node.js / SQLite", lv: ["個人制作"], can: "管理画面とデータベースを構築し、パスワードのハッシュ化や CSRF 対策も実装しました。" },
        { name: "Playwright", lv: ["個人制作"], can: "登録・編集・削除などの操作を自動で確かめる E2E テストを書いています。" },
      ] },
    { en: "Operation", group: "運用・改善", icon: "server",
      task: "Webサイトの更新と数値に基づく改善、システムの監視・定常運用と障害時の一次対応、繰り返し作業の効率化",
      items: [
        { name: "Webサイトの更新・改善", lv: ["実務"], can: "コンテンツの企画・更新と、アクセス数などの数値に基づく改善を担当しました（WordPress）。" },
        { name: "システム運用・保守", lv: ["実務"], can: "稼働監視・夜間のシステム更新・障害時の一次対応と報告を担当しました。" },
        { name: "生成AI・自動化", lv: ["実務", "個人制作"], can: "生成AIを使った業務改善ツールの制作や、Python による画像・クレジットの一括生成をしました。" },
        { name: "Git / GitHub", lv: ["個人制作"], can: "ソースを管理し、全作品のデモを GitHub Pages で公開しています。" },
      ] },
  ],
  skillsOther: "そのほか：Unity / C#（iPhone ゲーム MAKURIX の開発）",

  awards: [
    { rank: "金賞", sub: "最優秀賞", date: "2024.03", title: "三大都市（名古屋・大阪・東京）合同大会 Webコンペティション", note: "大高緑地の観光サイトで受賞。このデザインを引き継いで公式サイトに発展させました。", gold: true },
    { rank: "銅賞", sub: "", date: "2023.12", title: "学内大会 チーム開発プロジェクト" },
  ],

  education: [
    { y: "2022.03", t: "享栄高等学校 卒業" },
    { y: "2022.04", t: "HAL名古屋 基本情報処理学科 入学" },
    { y: "2024.11", t: "同校 中途退学（Web・マーケティングの実務に専念するため）" },
  ],

  contact: {
    email: "nisnek0508@gmail.com",
    subject: "【ポートフォリオを見て】お問い合わせ",
    purposes: ["採用に関するご連絡", "カジュアル面談のご依頼", "Web制作のご相談"],
    github: "https://github.com/NISNEK",
  },
};
