/* =========================================================
   FIELD SPEC — content data
   作品・スキル・経歴はここを編集すると全体に反映されます。
   ========================================================= */
(function () {
  'use strict';

  /** サイト全体の設定 */
  var SITE = {
    name: '川越 謙臣',
    nameEn: 'Kawagoe Kenshin',
    email: 'nisnek0508@gmail.com',
    // 作品の「デモを開く」リンクのベース（このフォルダから見た既存作品の位置）
    demoBase: 'works/'
  };

  /** カテゴリー定義（絞り込みボタンの順番） */
  var CATEGORIES = [
    { id: 'all', label: 'すべて' },
    { id: 'app', label: 'Web アプリ' },
    { id: 'site', label: 'Web サイト' },
    { id: 'game', label: 'ゲーム' }
  ];

  /**
   * 作品データ
   * img: assets/img/works/ 内のファイル名（1枚目がカバー）
   */
  var WORKS = [
    {
      id: 'makurix',
      no: '01',
      title: 'MAKURIX',
      titleJa: 'マクリクス',
      category: 'game',
      year: '2026',
      featured: true,
      summary: 'iOS 向け 3D オンライン競輪レースゲーム。企画から App Store リリース、運営まで一人で担当。',
      role: '企画 / 設計 / 開発 / テスト / リリース / 運営 / マーケティング',
      stack: ['Unity', 'C#', 'iOS', 'オンライン対戦', '生成AI活用'],
      status: '2026年11月 App Store にて公開中',
      overview: '「自分のアイデアを、実際にユーザーが遊べるサービスとして世の中に届ける」ことを目標に、ゲームシステムの企画・設計からプログラミング、3D レースの実装、オンライン対戦機能、テスト、App Store での公開までをすべて一人で担当しました。',
      features: [
        '3D レースの実装とゲームシステム設計',
        'オンライン対戦機能の開発',
        'App Store の審査対応・リリース',
        'リリース後のフィードバックに基づく改善・不具合修正',
        '公式 Web サイト・TikTok・X の運用、動画コンテンツの企画制作'
      ],
      img: ['makurix-01.webp', 'makurix-02.webp'],
      coverAlt: 'MAKURIX の App Store 用プロモーション画像。競輪選手がバンクを駆け抜けるイラストに「残り半周。」「前には、8人。」「外から、捲れ。」のコピー'
    },
    {
      id: 'lumina',
      no: '02',
      title: 'LUMINA CINEMAS',
      titleJa: '映画館 公式サイト（ルミナシネマズ港灯）',
      category: 'site',
      year: '2026',
      summary: '8スクリーンの映画館を想定した公式サイト。上映スケジュールから座席指定のチケット購入、フードの事前注文までを操作できる。',
      role: 'ブランド設計 / デザイン / 実装',
      stack: ['HTML', 'CSS', 'JavaScript', 'SVG', 'localStorage', 'Python'],
      overview: '「光が、物語の席に座る。」をコンセプトに、暗い客席に差し込む映写の光をモチーフにした映画館のサイトです。実在の映画40作品の情報をもとに、上映スケジュール、座席指定のチケット購入、フードの事前注文までをフロントエンドだけで再現しました。サーバー不要で、index.html を開くだけで動作します。',
      features: [
        '作品 → 上映日 → 上映回 → 座席 → 券種 → 確認の6ステップで進むチケット購入（座席表で空席・予約済み・プレミアム・車いす席を表示）',
        '7日分の上映スケジュール（形式・字幕／吹替・時間帯での絞り込み）',
        'サイズや味の選択で価格が変わるフード・ドリンクのカートと注文確認',
        '上映作品のジャンル絞り込み・キーワード検索・お気に入り登録',
        '会員サービスのおトク額シミュレーター、劇場案内の FAQ 検索とオリジナルの案内図',
        '作品ごとの配色から生成したオリジナルのポスター画像（Python で自動生成）'
      ],
      demo: 'lumina/index.html',
      img: ['lumina-01.webp', 'lumina-02.webp', 'lumina-03.webp', 'lumina-04.webp', 'lumina-05.webp', 'lumina-06.webp', 'lumina-07.webp']
    },
    {
      id: 'tasklane',
      no: '03',
      title: 'Tasklane',
      titleJa: 'タスク・プロジェクト管理アプリ',
      category: 'app',
      year: '2026',
      summary: 'ダッシュボード・ボード・カレンダー・分析の6画面で、日々の作業から振り返りまでを扱う管理アプリ。',
      role: '設計 / UI デザイン / 実装 / テスト',
      stack: ['React', 'TypeScript', 'Tailwind CSS', 'esbuild', 'D3', 'Playwright'],
      overview: 'チームのタスクとプロジェクトを1つの画面で管理する Web アプリです。サンプルデータ入りで、開いた瞬間から主要機能を確認できるようにしています。',
      features: [
        'ドラッグ＆ドロップのボード（スマートフォンはつまみで操作）',
        '全角半角・大文字小文字を区別しない AND 検索と複合絞り込み',
        '削除・ステータス変更は「元に戻す」付きのトースト通知',
        '直近14日の進捗推移・担当者別の未完了など分析レポート',
        'ライト／ダーク／システム連動テーマ、JSON でのバックアップと復元'
      ],
      demo: 'tasklane/index.html',
      img: ['tasklane-01.webp', 'tasklane-02.webp', 'tasklane-03.webp', 'tasklane-04.webp', 'tasklane-05.webp']
    },
    {
      id: 'lueur',
      no: '04',
      title: 'Maison Lueur',
      titleJa: '美容室 予約・受付管理システム',
      category: 'app',
      year: '2026',
      summary: 'お客様向け予約サイトと、スタッフ向け管理画面を備えたヘアサロンの業務システム。',
      role: '業務設計 / UI デザイン / 実装',
      stack: ['React', 'TypeScript', 'Tailwind CSS', 'esbuild', 'D3'],
      overview: '「予約 → 確認・確定 → 変更・キャンセル → 来店 → カルテ記録」までの店舗業務の流れを、フロントエンドだけで再現しました。単なるフォームのサンプルではなく、実際の業務フローを画面設計に落とし込むことを目的にしています。',
      features: [
        '5ステップの Web 予約と、◎△× で示す空き状況カレンダー',
        '日付・時間・スタッフ・営業時間が絡む予約枠判定を1つの共通ロジックに集約',
        '予約番号と電話番号が両方一致した場合のみ予約を表示',
        '管理画面：ダッシュボード、予約一覧（CSV 出力）、月・週・日カレンダー',
        '顧客カルテ、確認メールのプレビュー、主要機能を案内する「デモの見どころ」'
      ],
      demo: 'lueur/index.html',
      img: ['lueur-01.webp', 'lueur-02.webp', 'lueur-03.webp', 'lueur-04.webp', 'lueur-05.webp', 'lueur-06.webp']
    },
    {
      id: 'royal',
      no: '05',
      title: 'THE ROYAL',
      titleJa: 'ラグジュアリーホテル 公式サイト',
      category: 'site',
      year: '2026',
      summary: '学校課題のホテルサイトを、宿泊予約まで完結する公式サイトとしてリニューアル。',
      role: 'リニューアル設計 / デザイン / 実装',
      stack: ['HTML', 'CSS', 'JavaScript', 'localStorage'],
      overview: '既存サイトのブランド名・ロゴ・コピーを引き継ぎながら、空室検索から予約完了、予約確認・キャンセルまで操作できるサイトに作り直しました。サーバー不要で index.html を開くだけで動作します。',
      features: [
        '定員・在庫・プラン条件をチェックする宿泊予約と料金の自動計算',
        '客室の絞り込み・並び替えと写真ギャラリー付き詳細モーダル',
        '館内施設のホテル別タブ、お知らせのカテゴリ絞り込み',
        'FAQ のキーワード検索・アコーディオン',
        '多言語 UI の切り替え'
      ],
      demo: 'royal/index.html',
      img: ['royal-01.webp', 'royal-02.webp', 'royal-03.webp', 'royal-04.webp', 'royal-05.webp']
    },
    {
      id: 'kasane',
      no: '06',
      title: 'KASANE',
      titleJa: 'アパレルブランド EC サイト',
      category: 'site',
      year: '2026',
      summary: '静かなレイヤードを提案するアパレルブランドの EC。商品一覧から購入手続きまで。',
      role: 'ブランド設計 / デザイン / 実装',
      stack: ['HTML', 'CSS', 'JavaScript', 'localStorage'],
      overview: '「Layers of Quiet」をコンセプトに、余白と写真で世界観を伝える EC サイトです。商品・ルック・ニュースはデータファイルで管理し、追加や変更をしやすくしています。',
      features: [
        'ショップ一覧の絞り込みと商品詳細',
        'カート・お気に入り（LocalStorage）とチェックアウトの入力検証',
        'ルックブック、ジャーナル、FAQ、返品・配送ページ',
        'サイト内検索、トースト通知、ローディング演出'
      ],
      demo: 'kasane/index.html',
      img: ['kasane-01.webp', 'kasane-02.webp']
    },
    {
      id: 'harunoki',
      no: '07',
      title: 'ハルノキ',
      titleJa: '暮らしと珈琲 ハルノキ 公式サイト',
      category: 'site',
      year: '2026',
      summary: '下北沢・池ノ上のコーヒー店を想定した、1ページ構成の公式サイトと豆の通販。',
      role: 'デザイン / 実装 / 画像管理の仕組みづくり',
      stack: ['HTML', 'CSS', 'JavaScript', 'Python'],
      overview: 'スターバックス リザーブストアで3年間働いた経験から、「コーヒー店のサイトに本当に必要な情報」を考えて設計しました。縦書きのコピーと深い緑で、ゆっくりした時間の流れを表現しています。',
      features: [
        'メニュー56品・ショップ17商品をデータから描画',
        '営業日・臨時休業を反映した「本日の営業」表示',
        '画像一覧から images.js・ダウンロードスクリプト・クレジットを一括生成する Python ツール',
        '画像の保存前でもオンラインなら配信画像に自動で切り替え'
      ],
      note: '掲載のスクリーンショットは写真の読み込み前の状態です。',
      demo: 'harunoki/index.html',
      img: ['harunoki-01.webp', 'harunoki-02.webp', 'harunoki-03.webp']
    },
    {
      id: 'tekoba',
      no: '08',
      title: 'TEKOBA DIY',
      titleJa: 'DIY レシピ & ツールサイト',
      category: 'app',
      year: '2026',
      summary: '作品選びから材料の買い出し、制作当日までを支える DIY のレシピとツール群。',
      role: '企画 / UI デザイン / 実装',
      stack: ['HTML', 'CSS', 'JavaScript', 'SVG', 'localStorage'],
      overview: 'DIY 初心者がつまずく「何を作るか」「何を買うか」「どう進めるか」を、それぞれツールで解決するサイトです。サーバーやデータベースを使わず、HTML・CSS・JavaScript だけで作っています。',
      features: [
        '寸法を変えると図が変わる木取り図メーカー',
        '持っている工具から作れる作品を探す機能',
        '購入済みチェックと進捗率つきの買い物リスト',
        '工程表示とタイマーの制作モード、おすすめ診断、作品比較'
      ],
      demo: 'tekoba/index.html',
      img: ['tekoba-01.webp', 'tekoba-02.webp', 'tekoba-03.webp', 'tekoba-04.webp']
    },
    {
      id: 'park',
      no: '09',
      title: '大高緑地',
      titleJa: '公園公式サイト（公開サイト＋管理画面）',
      category: 'app',
      year: '2023 → 2026',
      summary: '学内コンテで制作した観光サイトを、データベースと管理画面を備えた公式サイトへ発展。',
      role: 'デザイン（2023）/ 設計・バックエンド実装（2026）',
      stack: ['Node.js', 'SQLite', 'HTML', 'CSS', 'JavaScript', 'jQuery'],
      overview: '2023年の学内コンテ作品のデザイン・画像・アニメーションを引き継ぎ、実際の公園で運用できる Web サービスへ拡張しました。外部パッケージに頼らず、Node.js の組み込み SQLite だけで動きます。',
      features: [
        '施設案内・園内マップ・イベント・お知らせを管理画面から更新',
        'ログイン、CSRF 対策、画像アップロード',
        'お問い合わせの受付と管理',
        '一時データベースで公開ページから管理操作までを確認する自動テスト',
        'サーバー不要で閲覧できる静的版の書き出し'
      ],
      demo: 'park/index.html',
      img: ['park-01.webp', 'park-02.webp', 'park-03.webp', 'park-04.webp']
    }
  ];

  /** スキル（used: 使用した作品の id。クリックで作品を絞り込み） */
  var SKILLS = [
    {
      group: 'Frontend',
      ja: 'フロントエンド',
      items: [
        { name: 'HTML / CSS', note: 'セマンティックなマークアップ、レスポンシブ、アニメーション', tech: 'HTML' },
        { name: 'JavaScript', note: 'DOM 操作、状態管理、localStorage、フォーム検証', tech: 'JavaScript' },
        { name: 'TypeScript', note: 'strict モードでの型設計', tech: 'TypeScript' },
        { name: 'React', note: 'コンポーネント設計、自作ストア', tech: 'React' },
        { name: 'Tailwind CSS', note: '@theme によるデザイントークン', tech: 'Tailwind CSS' }
      ]
    },
    {
      group: 'Backend & Tools',
      ja: 'バックエンド・開発環境',
      items: [
        { name: 'Node.js', note: 'サーバー、管理画面、セッション', tech: 'Node.js' },
        { name: 'SQLite', note: '組み込み DB でのデータ設計', tech: 'SQLite' },
        { name: 'esbuild', note: '1ファイル HTML へのバンドル', tech: 'esbuild' },
        { name: 'Playwright', note: 'E2E テストと画面確認の自動化', tech: 'Playwright' },
        { name: 'Python', note: '画像・クレジットの一括生成ツール', tech: 'Python' }
      ]
    },
    {
      group: 'Game & App',
      ja: 'ゲーム・アプリ開発',
      items: [
        { name: 'Unity', note: '3D レース、ゲームシステム', tech: 'Unity' },
        { name: 'C#', note: 'ゲームロジック、オンライン対戦', tech: 'C#' },
        { name: 'iOS リリース', note: 'App Store の公開と運営', tech: 'iOS' }
      ]
    },
    {
      group: 'Design & Ops',
      ja: 'デザイン・運用',
      items: [
        { name: 'Photoshop / Illustrator', note: 'ロゴ、ポスター、広告バナー' },
        { name: 'Web 運用・解析', note: 'アクセス解析に基づくコンテンツ改善' },
        { name: 'システム運用・保守', note: '稼働監視、夜間更新、障害一次対応' },
        { name: '生成 AI 活用', note: '業務改善ツールの企画・制作', tech: '生成AI活用' }
      ]
    }
  ];

  /** 経歴 */
  var TIMELINE = [
    { date: '2026.11', title: 'MAKURIX を App Store でリリース', body: '個人開発の iOS 向け 3D オンライン競輪レースゲーム。企画から運営まで一人で担当。' },
    { date: '2025.08 — 2026.09', title: '株式会社エイジェック（正社員）', body: 'NTT ドコモソリューションズに常駐し、社内システムの運用・保守を担当。現場の非効率に気づき、生成 AI を使った業務改善ツールを自主的に制作。' },
    { date: '2023.10 — 2025', title: '株式会社 mela', body: 'Web 運用・マーケティング・グラフィックデザイン。サイトの企画・更新、アクセス解析、広告制作、インタビュー記事、提案資料の作成補助。2024年12月より契約社員。' },
    { date: '2024.03', title: '三大都市合同 Web コンペティション 金賞', body: '名古屋・大阪・東京の合同大会で最優秀賞を受賞。' },
    { date: '2023.12', title: '学内大会 チーム開発プロジェクト 銅賞', body: 'チームでの開発プロジェクトに参加。' },
    { date: '2022.05 — 2025', title: 'スターバックス リザーブストア', body: '接客・販売に加え、社内トレーナーとして新人を育成。SSV として時間帯責任者を務め、配置やトラブル対応を担当。' },
    { date: '2022.04', title: 'HAL 名古屋 基本情報処理学科', body: 'プログラミングと情報処理を学ぶ。' }
  ];


  /**
   * 趣味（写真つき）。text は本文。
   * 文章は本人の言葉に合わせて自由に書き換えてください。
   */
  var HOBBIES = [
    { id: 'travel', title: '旅行', place: 'Travel', img: 'hobby-travel.webp', alt: '青空の下で大きくジャンプする川越謙臣', feature: true,
      text: '知らない景色の中に身を置くのが好きです。旅先で知り合った海外の方と友達になることもよくあります。' },
    { id: 'dogs', title: '実家の犬', place: 'Family', img: 'hobby-dogs.webp', alt: '満開の桜の下で抱きかかえられた実家の2匹の小型犬',
      text: '実家で暮らす2匹。帰省して会えるのが、いつも楽しみです。' },
    { id: 'hiroshima', title: '地元・広島', place: 'Hiroshima', img: 'hobby-hiroshima.webp', alt: '広島駅の新幹線ホームと駅名標',
      text: '出身は広島です。新幹線のホームで駅名標を見ると、帰ってきたなと感じます。' },
    { id: 'fireworks', title: '窓から見る夏の花火', place: 'Night', img: 'hobby-fireworks.webp', alt: '家の窓から見える、夜の水辺に打ち上がる花火',
      text: '家の窓から、夏に1週間続くロングランの花火が見えます。気づけば、毎年の楽しみになりました。' },
    { id: 'whisky', title: 'お酒・ウイスキー', place: 'Tasting', img: 'hobby-whisky.webp', alt: '山崎と右田のウイスキーのボトル',
      text: '蒸留所に足を運ぶほどのお酒好きです。山崎や右田など、つくり手ごとに違う香りや味を楽しんでいます。' }
  ];

  /** 写真のない「いちばんの好き」（文字で大きく見せる） */
  var HOBBY_FEATURE = {
    title: 'コーヒー',
    lead: 'いちばん長く向き合ってきた「好き」',
    text: 'スターバックス リザーブストアで約3年。バリスタの資格を持ち、専門性の高いコーヒーの知識を活かして、お客様一人ひとりに合う一杯を提案してきました。',
    facts: [{ k: '経験', v: '約3年' }, { k: '資格', v: 'バリスタ' }, { k: '役割', v: 'トレーナー・SSV' }]
  };

  /** そのほかの好きなこと */
  var HOBBY_TAGS = ['動画制作', '美術', 'Webデザイン', '料理', '映画鑑賞', '読書', 'ゲーム', '水族館', '車', '買い物', 'ガジェット', '時計', '掃除'];

  window.FS_DATA = { SITE: SITE, CATEGORIES: CATEGORIES, WORKS: WORKS, SKILLS: SKILLS, TIMELINE: TIMELINE, HOBBIES: HOBBIES, HOBBY_FEATURE: HOBBY_FEATURE, HOBBY_TAGS: HOBBY_TAGS };
})();

/* 画像サイズ（レイアウトのずれ防止用・tools で自動生成） */
window.FS_IMG_SIZE = {"tasklane-01.webp":[1440,1600],"tasklane-02.webp":[1440,900],"tasklane-03.webp":[1440,1425],"tasklane-04.webp":[1440,1600],"tasklane-05.webp":[375,825],"lueur-01.webp":[1440,900],"lueur-02.webp":[1440,900],"lueur-03.webp":[1440,900],"lueur-04.webp":[1440,900],"lueur-05.webp":[1440,900],"lueur-06.webp":[600,1299],"royal-01.webp":[1440,900],"royal-02.webp":[1440,900],"royal-03.webp":[1440,900],"royal-04.webp":[1440,900],"royal-05.webp":[600,1298],"kasane-01.webp":[1440,900],"kasane-02.webp":[600,1298],"harunoki-01.webp":[1440,900],"harunoki-02.webp":[1440,900],"harunoki-03.webp":[600,1298],"tekoba-01.webp":[1440,900],"tekoba-02.webp":[1440,900],"tekoba-03.webp":[1440,900],"tekoba-04.webp":[600,1298],"park-01.webp":[1440,900],"park-02.webp":[1440,900],"park-03.webp":[1440,900],"park-04.webp":[600,1298],"lumina-01.webp":[1440,900],"lumina-02.webp":[1440,900],"lumina-03.webp":[1440,900],"lumina-04.webp":[1440,900],"lumina-05.webp":[1440,900],"lumina-06.webp":[1440,900],"lumina-07.webp":[600,1298],"makurix-01.webp":[844,554],"makurix-02.webp":[473,423]};
