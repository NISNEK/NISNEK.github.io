/* =========================================================
   Kenshin Kawagoe — Portfolio
   掲載内容はすべてこのファイルで編集できます
   （履歴書・職務経歴書の内容をもとに作成）
   ========================================================= */
window.DATA = {
  profile: {
    nameJa: "川越 謙臣", nameKana: "かわごえ けんしん", nameEn: "Kenshin Kawagoe",
    role: "Engineer / Designer / App Developer",
    photo: "assets/img/portrait.jpg",
    birth: "2003-05-08", // 年齢は自動計算
    from: "広島県", base: "岐阜県",
    likes: ["コーヒー", "旅行", "ランニング", "料理"],
    catch: "課題を見つけて、\n自分の手で形にする。",
    goal: "AIや自動化の技術で、企業の業務効率化と課題解決に貢献できる DXエンジニア を目指しています。",
    // 職務要約より
    intro: "接客・店舗運営、Web運用・マーケティング、システム運用・保守と、異なる分野で実務経験を積んできました。どの仕事でも大切にしてきたのは、与えられた業務をこなすだけでなく、その目的や課題を理解し、自ら考えてより良い結果につなげることです。",
  },

  news: { date: "2026.11.11", text: "個人開発アプリ MAKURIX を App Store で公開しました", url: "https://apps.apple.com/jp/app/makurix-3d%E7%AB%B6%E8%BC%AA%E3%83%AC%E3%83%BC%E3%82%B9%E3%82%B2%E3%83%BC%E3%83%A0/id6830153708" },

  /* ---------- 強み（自己PRより） ---------- */
  strengths: [
    { icon: "spark", title: "課題を見つけ、形にする", text: "目の前の課題に自分は何ができるかを考え、必要な技術は自ら学び、実際に動くものになるまでやり切ります。" },
    { icon: "people", title: "相手と事業の視点で考える", text: "接客・Web運用の経験から、技術の導入そのものではなく「使う人が何に困っているか」から考えます。" },
    { icon: "flag", title: "最後まで責任を持つ", text: "完成させて終わりにせず、届けて、公開後も改善を続ける。任された仕事は最後までやり遂げます。" },
  ],

  /* ---------- 代表作 ---------- */
  picks: [
    {
      tag: "個人開発", featured: true, badge: "App Store 配信中",
      title: "MAKURIX",
      sub: "iOS向け 3Dオンライン競輪レースゲーム",
      text: "「自分のアイデアを、本当に誰かが遊べるサービスとして世の中に届けたい」。その一心で、企画・設計から3Dレースとオンライン対戦の実装、テスト、App Storeでの公開まで、すべて一人でやり切りました。初めて扱う技術にも何度もぶつかりましたが、そのたびに調べ、試し、検証を重ねて乗り越えています。公開後もユーザーの声をもとに改善を続け、公式サイトも自分で制作・運用しています。",
      image: "https://makurix.app/assets/img/ogp.jpg?v=20261110", // 公式サイトのOGP画像
      imageLink: "https://makurix.app/",
      lang: [
        { k: "ゲーム本体（iOSアプリ）", v: ["Unity", "C#"] },
        { k: "公式サイト makurix.app", v: ["HTML", "CSS", "JavaScript"] },
        { k: "リリース・運営", v: ["App Store Connect", "SNS運用", "動画制作"] },
      ],
      links: [
        { label: "App Storeで見る", url: "https://apps.apple.com/jp/app/makurix-3d%E7%AB%B6%E8%BC%AA%E3%83%AC%E3%83%BC%E3%82%B9%E3%82%B2%E3%83%BC%E3%83%A0/id6830153708", main: true },
        { label: "公式サイトを見る", url: "https://makurix.app/" },
      ],
    },
    {
      tag: "Web", award: "金賞（最優秀賞）",
      title: "大高緑地 観光Webサイト",
      sub: "三大都市（名古屋・大阪・東京）合同 Webコンペ　金賞＝最優秀賞",
      text: "「四季によって姿を変える」公園の魅力を、写真の羅列ではなく体験として伝えるサイト。オープニング演出とスクロールアニメーションで訪れる前のワクワク感を演出し、施設情報はカードで整理して迷わない導線にしました。",
      image: "assets/img/works/odaka-site.jpg",
      imageLink: "works/odaka/index.html",
      lang: [{ k: "使用言語", v: ["HTML", "CSS", "JavaScript", "jQuery"] }],
      links: [{ label: "サイトを見る", url: "works/odaka/index.html", main: true }],
    },
    {
      tag: "デザイン", contain: true,
      title: "かき氷 店頭看板",
      sub: "飲食店の販促ツール（株式会社mela）",
      text: "通りがかった人が一瞬で「食べたい」と思う看板に。シズル感のある写真を大きく使い、「夏限定」の帯で季節感と限定感を演出。価格も一目で分かる情報設計にしました。",
      image: "assets/img/works/kakigori.jpg",
      imageLink: "assets/img/works/kakigori-full.jpg",
      lang: [{ k: "使用ツール", v: ["Photoshop", "Illustrator"] }],
      links: [{ label: "原寸で見る", url: "assets/img/works/kakigori-full.jpg", main: true }],
    },
  ],

  /* ---------- ほかの作品（厳選。feat: true は大きく表示）
     use: 使用ツール / text: 取り組み ---------- */
  others: [
    { cat: "業務改善", feat: true, title: "生成AIによる業務効率化ツール", sub: "システム運用・保守の現場で自主的に企画・制作",
      use: ["生成AI", "プロンプト設計", "Excel", "PowerPoint", "Word", "業務フロー整理"],
      text: "毎日くり返される手作業と、人によってやり方が違う確認作業。それを「仕方ない」で終わらせたくありませんでした。業務フローをすべて書き出して課題を洗い出し、生成AIとOfficeツールを組み合わせて、手順そのものを仕組みに置き換えるツールを自主的に企画・制作。業務時間外にも新しい技術を学び、現場で試しては直すを何度も重ね、作業の手間と属人化を減らすことに挑みました。「決められた業務をこなす」から「業務そのものを良くする」へ。今のわたしの軸になった取り組みです。" },
    { cat: "Web", title: "クライアントサイトの運用・改善", sub: "株式会社mela", use: ["WordPress", "アクセス解析", "コンテンツ企画", "取材・執筆"],
      text: "作って終わりにせず、アクセス数やユーザーの反応から改善点を洗い出し、次の施策へ。社内インタビュー記事は取材から執筆まで担当し、相手の想いを読み手に届く言葉にすることにこだわりました。" },
    { cat: "Web", title: "ホテル ブランドサイト", sub: "Webサイト制作", use: ["HTML", "CSS", "Webデザイン"],
      text: "上質さを画面の中でどう感じてもらうか。黒とゴールドの配色、余白の量まで何度も調整し、写真と文章でホテルの魅力をストーリーとして伝える構成にしました。" },
    { cat: "Web", title: "DIY用品 ECサイト", sub: "Webサイト制作", use: ["HTML", "CSS", "UI設計"],
      text: "初めてDIYをする人でも迷わないことを最優先に。検索・アカウント・カートを常に見える位置に置き、商品と出会ってから購入するまでの道のりを短く設計しました。" },
    { cat: "Design", title: "Be ブランドキービジュアル", sub: "株式会社mela", use: ["Photoshop", "Illustrator"],
      text: "「なりたいを叶える」というブランドの想いを一目で。モノクロ写真にブランドモチーフを花びらのように散らし、凛とした強さとやわらかさを両立させました。" },
    { cat: "Design", title: "企業ビジョンマップ", sub: "株式会社mela", use: ["Illustrator"],
      text: "会社のビジョンと価値観を、1枚で伝わるかたちに。読む順番まで設計し、初めて見る人でも迷わず理解できるようにしました。" },
    { cat: "Design", title: "行動指針ビジュアル", sub: "株式会社mela", use: ["Illustrator", "Photoshop"],
      text: "毎日目に入る場所に掲示されるからこそ、記憶に残る力強さを。質感のある背景と大きな文字で仕上げました。" },
  ],

  /* ---------- 仕事の進め方 ---------- */
  steps: [
    { icon: "search", t: "見つける", d: "現場の不便や非効率に目を向け、何が課題かを言葉にする。" },
    { icon: "book", t: "学ぶ", d: "必要な技術は自分で調べ、試しながら身につける。" },
    { icon: "code", t: "つくる", d: "設計して、実際に動くもの・使えるものとして形にする。" },
    { icon: "plane", t: "届ける", d: "使う人の手元まで届けて、はじめて完成と考える。" },
    { icon: "loop", t: "改善する", d: "反応や数値を見て、公開後も良くし続ける。" },
  ],

  /* ---------- 職務経歴（職務経歴書より・新しい順） ---------- */
  jobs: [
    {
      icon: "server", period: "2025.08 — 2026.09", company: "株式会社エイジェック", type: "正社員",
      role: "社内システム運用・保守（NTTドコモソリューションズ常駐）",
      points: ["稼働監視・定常運用、夜間のシステム更新", "遠隔地拠点でのシステム検証、障害時の一次対応", "生成AIとOfficeツールで業務効率化ツールを自主的に企画・制作し、手作業と属人化の削減に挑戦"],
      use: ["生成AI", "プロンプト設計", "Excel", "PowerPoint", "Word"],
      gain: "手順を守る正確さと、現場の課題を技術で解決する主体性。",
    },
    {
      icon: "browser", period: "2023.10 — 2025.07", company: "株式会社mela", type: "アルバイト → インターン → 契約社員",
      role: "Web運用・マーケティング・デザイン",
      points: ["クライアントサイトの運用、数値に基づく改善", "社内インタビュー記事の取材・制作", "ロゴ・店頭ポスターのデザイン、提案資料の作成補助"],
      use: ["WordPress", "Photoshop", "Illustrator", "PowerPoint", "アクセス解析"],
      gain: "制作物の先にある、事業の目的と課題から考える視点。",
    },
    {
      icon: "cup", period: "2022.05 — 2024.12", company: "スターバックス コーヒー ジャパン", type: "パート・アルバイト",
      role: "リザーブストアでの接客・販売",
      points: ["専用抽出機器の社内資格を取得", "トレーナーとして新人パートナーを育成", "SSV（時間帯責任者）としてチームを統括"],
      gain: "相手の立場で考え、伝え方を工夫する力。",
    },
  ],

  /* ---------- スキル（活かせる経験・知識より） ---------- */
  skills: [
    { en: "AI & Automation", group: "AI・業務効率化", icon: "spark", note: "現場で自主的に企画・制作", items: ["生成AIの業務活用", "プロンプト設計", "Excel", "PowerPoint", "Word", "業務改善ツール制作", "業務フロー整理", "課題抽出・改善策の検討"] },
    { en: "Development", group: "開発", icon: "code", note: "iOSアプリを1人でリリース", items: ["Unity", "C#", "HTML", "CSS", "JavaScript", "jQuery", "WordPress", "App Store リリース"] },
    { en: "Operation", group: "システム運用・保守", icon: "server", note: "実務 1年以上", items: ["稼働監視・定常運用", "夜間システム更新", "システム検証", "障害一次対応", "報告・情報共有"] },
    { en: "Web & Marketing", group: "Web・マーケティング", icon: "browser", note: "実務 約2年", items: ["サイト運用・改善", "アクセス解析", "記事の取材・執筆", "提案資料の作成補助", "SNS・動画の企画"] },
    { en: "Design", group: "デザイン", icon: "pen", note: "Webコンペ 金賞（最優秀賞）", items: ["Photoshop", "Illustrator", "ロゴ・ポスター", "Webデザイン", "情報設計"] },
    { en: "Communication", group: "コミュニケーション", icon: "people", note: "接客 約3年", items: ["接客・顧客対応", "新人育成（トレーナー）", "時間帯責任者（SSV）", "インタビュー"] },
  ],

  awards: [
    { rank: "金賞", sub: "最優秀賞", date: "2024.03", title: "三大都市（名古屋・大阪・東京）合同大会 Webコンペティション", gold: true },
    { rank: "銅賞", sub: "", date: "2023.12", title: "学内大会 チーム開発プロジェクト" },
  ],

  education: [
    { y: "2022.03", t: "享栄高等学校 卒業" },
    { y: "2022.04", t: "HAL名古屋 基本情報処理学科 入学" },
    { y: "2024.11", t: "同校 中途退学（Web・マーケティングの実務に専念するため）" },
  ],

  contact: { email: "nisnek0508@gmail.com" },
};
