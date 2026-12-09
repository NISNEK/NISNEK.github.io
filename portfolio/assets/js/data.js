/* =========================================================
   Portfolio of Kawagoe Kenshin — content data
   作品・スキル・経歴はここを編集すると全体に反映されます。
   内容は各作品の README・説明資料、履歴書・職務経歴書から確認できたものだけを載せています。
   ========================================================= */
(function () {
  'use strict';

  /** サイト全体の設定 */
  var SITE = {
    name: '川越 謙臣',
    nameEn: 'Kawagoe Kenshin',
    email: 'nisnek0508@gmail.com',
    // 「デモを開く」リンクのベース（このフォルダから見た作品の位置。公開版では works/ に書き換え）
    demoBase: 'works/',
    // 公開中のデモ・ソース
    webBase: 'https://nisnek.github.io/portfolio/works/',
    githubBase: 'https://github.com/NISNEK/NISNEK.github.io/tree/main/portfolio/works/'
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
   * shots: [画像ファイル, 説明]（1枚目がカバー。縦長の画像はスマートフォン表示として扱う）
   * web:   true なら GitHub Pages で公開中（webBase + id）
   */
  var WORKS = [
    {
      id: 'makurix', no: '01', title: 'MAKURIX', titleJa: 'マクリクス｜3D オンライン競輪レースゲーム',
      category: 'game', year: '2026', featured: true,
      summary: 'iPhone 向けの 3D オンライン競輪レースゲーム。企画・開発から App Store での公開、リリース後の改善まで一人で担当。',
      role: '企画 / ゲームデザイン / Unity 開発 / オンライン機能 / テスト / リリース / 運営',
      stack: ['Unity', 'C#', 'iOS', 'オンライン対戦', '生成AI活用'],
      status: '2026年11月 App Store で公開中',
      purpose: '自分のアイデアを、実際にユーザーが遊べるサービスとして世の中に届けること。',
      users: 'iPhone で手軽にオンライン対戦を楽しみたい人',
      problem: '3D レースやオンライン対戦など初めて扱う技術を、一人で企画から公開・運営まで形にすること。',
      features: [
        '3D レースとゲームシステムの設計・実装',
        'オンライン対戦機能（9人で走るレース）',
        'App Store での公開と、リリース後のフィードバックに基づく機能改善・不具合修正',
        '公式 Web サイト・SNS（TikTok・X）の運用、動画コンテンツの企画・制作'
      ],
      design: [
        'App Store 用の画像は「残り半周。」「前には、8人。」のような短いコピーで、レース終盤の緊張感を伝える構成に',
        'アプリアイコンは4案を作って並べて比較し、決定'
      ],
      impl: [
        '分からない技術はその都度調べ、学習・実装・検証を小さく繰り返して解決',
        '生成 AI・AI 開発支援ツールを、調査や問題の切り分け、実装の効率化に活用'
      ],
      shots: [['makurix-01.webp', 'キービジュアル'], ['makurix-02.webp', 'App Store 用の画像'], ['makurix-03.webp', 'キービジュアル（落車）'], ['makurix-04.webp', 'アプリアイコン']],
      coverAlt: 'MAKURIX のキービジュアル。競輪選手たちがスタジアムのバンクを駆け抜けるイラスト',
      note: 'ソースコードは非公開です。'
    },
    {
      id: 'lumina', no: '02', title: 'LUMINA CINEMAS', titleJa: '映画館 公式サイト（ルミナシネマズ港灯）',
      category: 'site', year: '2026',
      summary: '8スクリーンの映画館を想定した公式サイト。上映スケジュールから座席指定のチケット購入、フードの事前注文までを操作できる。',
      role: 'ブランド設計 / デザイン / 実装',
      stack: ['HTML', 'CSS', 'JavaScript', 'SVG', 'localStorage', 'Python'],
      purpose: '映画館の「作品を調べる → 上映回を選ぶ → 座席を予約する」までを、1つのサイトで迷わず完結させる。',
      users: '上映作品と時間を調べ、座席を指定して予約したい来場者',
      problem: '作品・日時・上映形式・座席・券種と選ぶものが多く、予約までの手順が長く分かりにくくなりがちなこと。',
      features: [
        '作品 → 上映日 → 上映回 → 座席 → 券種 → 確認の6ステップで進むチケット購入。座席表で空席・予約済み・プレミアム・車いす席を区別',
        '7日分の上映スケジュール（形式・字幕／吹替・時間帯での絞り込み）',
        'サイズや味の選択で価格が変わるフード・ドリンクのカートと注文確認',
        '上映作品のジャンル絞り込み・キーワード検索・お気に入り登録',
        '会員特典のおトク額シミュレーター、劇場案内の FAQ 検索、オリジナルの案内図'
      ],
      design: [
        'コンセプトは「光が、物語の席に座る。」。暗い客席に差し込む映写の光をモチーフに配色を決定',
        '深い紫（#17121f）の背景に、映写光のアンバーと座席の赤を合わせ、見出しは明朝・本文はゴシック',
        '映写レンズから広がる光がスクリーンに届く形のロゴマーク'
      ],
      impl: [
        'index.html を開くだけで動くよう、ES Modules や fetch を使わず、データは JS ファイルで読み込む構成',
        '上映スケジュールを決まったルールで7日分自動生成し、予約済み席も上映回ごとに再現できる形で生成',
        'localStorage が使えない環境でも、メモリ上で動作を続ける',
        '公式ポスターが読み込めない場合は、作品の配色から Python で生成したオリジナルのポスターを表示'
      ],
      demo: 'lumina/index.html', web: true,
      shots: [['lumina-01.webp', 'トップ'], ['lumina-02.webp', '上映中のおすすめ'], ['lumina-03.webp', '上映スケジュール'], ['lumina-04.webp', 'チケット購入（作品の選択）'], ['lumina-05.webp', 'フード・ドリンク'], ['lumina-06.webp', '劇場案内'], ['lumina-07.webp', 'スマートフォン：トップ'], ['lumina-08.webp', 'スマートフォン：チケット購入']],
      note: 'ポートフォリオ掲載の画面は、公式ポスターの代わりにオリジナルのポスターで撮影しています。'
    },
    {
      id: 'tasklane', no: '03', title: 'Tasklane', titleJa: 'タスク・プロジェクト管理アプリ',
      category: 'app', year: '2026',
      summary: 'ダッシュボード・ボード・カレンダー・分析など、日々の作業から振り返りまでを扱うタスク管理アプリ。',
      role: '設計 / UI デザイン / 実装 / テスト',
      stack: ['React', 'TypeScript', 'Tailwind CSS', 'esbuild', 'D3', 'Playwright'],
      purpose: 'チームのタスクとプロジェクトを1つの画面で管理し、進捗の把握から振り返りまでを支える。',
      users: 'チームでタスクの担当・期限・進み具合を共有したい人',
      problem: 'タスクの状態や期限がばらばらに管理され、全体の進み具合や遅れに気づきにくいこと。',
      features: [
        'ダッシュボード：件数・進捗率・期限切れ／今日／7日以内・直近14日の推移',
        'ドラッグ＆ドロップのボード（スマートフォンはつまみで操作）',
        '全角半角・大文字小文字を区別しない AND 検索と、ステータス・優先度・担当などの複合絞り込み',
        'カレンダー、分析レポート、プロジェクト管理、JSON でのバックアップと復元'
      ],
      design: [
        '削除やステータス変更は「元に戻す」付きの通知で、操作ミスを怖がらずに使える',
        'ライト／ダーク／システム連動のテーマ',
        '1280px 未満ではタスク一覧をカード表示、1024px 未満ではサイドバーをドロワーに切り替え'
      ],
      impl: [
        'React と TypeScript（strict）で実装し、集計はすべて純粋関数にまとめて画面間で数値がずれない構成',
        '保存データはバージョン番号を付けて保存し、読み込み時に形式を検証',
        'ダイアログの中のフォーカス移動やメニューの矢印キー操作など、キーボード操作に対応',
        'Playwright による E2E テスト 39 項目（登録・編集・削除と元に戻す・検索・並び替えなど）'
      ],
      demo: 'tasklane/index.html', web: true, ghNote: 'ビルド後のファイル',
      shots: [['tasklane-01.webp', 'ダッシュボード'], ['tasklane-02.webp', 'ボード'], ['tasklane-03.webp', '分析・レポート'], ['tasklane-04.webp', 'カレンダー'], ['tasklane-05.webp', 'スマートフォン：タスク一覧'], ['tasklane-06.webp', 'スマートフォン：ダッシュボード']],
      note: 'データはブラウザ内に保存されます。ファイルを直接開いた場合、ブラウザの仕様で保存内容が消えることがあるため、アプリ上部に注意を表示しています。'
    },
    {
      id: 'lueur', no: '04', title: 'Maison Lueur', titleJa: '美容室 予約・受付管理システム',
      category: 'app', year: '2026',
      summary: 'お客様向けの予約サイトと、スタッフ向けの管理画面を備えたヘアサロンの業務システム。',
      role: '業務設計 / UI デザイン / 実装 / テスト',
      stack: ['React', 'TypeScript', 'Tailwind CSS', 'esbuild', 'D3'],
      purpose: '「予約 → 確認・確定 → 変更・キャンセル → 来店 → カルテ記録」という店舗業務の流れを、画面に落とし込む。',
      users: 'お客様（Web 予約・予約の照会）と、店舗スタッフ（受付・予約管理・顧客管理）',
      problem: '日付・時間・スタッフ・営業時間・メニューの所要時間が絡む予約枠を、重複なく正しく判定すること。',
      features: [
        '5ステップの Web 予約と、◎△× で空き状況を示すカレンダー',
        '予約番号と電話番号が両方一致した場合のみ予約を表示し、変更・キャンセルに対応',
        '管理画面：ダッシュボード、予約一覧（検索・絞り込み・CSV 出力）、月・週・日のカレンダー',
        '顧客カルテ、確認メールのプレビュー、主要機能を案内する「デモの見どころ」'
      ],
      design: [
        '予約内容を常に右側に表示し、スマートフォンでは「次へ」ボタンを画面下に固定',
        '予約済みは打ち消し線、休業日は「休」、スタッフの休みは「－」と、選べない理由が分かる表示',
        '入力エラーは項目の直下に、直し方まで書いて表示',
        'アイボリー × インク × シャンパンゴールドの配色と、明朝・ゴシック・欧文セリフの組み合わせをデザイントークンで統一'
      ],
      impl: [
        '予約枠の判定を checkSlot() 1つに集約し、予約サイト・管理画面・確定直前の再チェックがすべて同じ判定を通る',
        '予約の重なりは区間の交差で判定し、120分のメニューの途中の枠も確実に予約不可に',
        '照会画面では、予約番号と電話番号のどちらが違うかを明かさないエラー文',
        '予約ルール 20 項目と追加機能 48 項目の自動テスト'
      ],
      demo: 'lueur/index.html', web: true, ghNote: 'ビルド後のファイル',
      shots: [['lueur-01.webp', 'お客様向けトップ'], ['lueur-02.webp', 'Web 予約'], ['lueur-03.webp', '予約の確認・変更・キャンセル'], ['lueur-04.webp', '管理画面：ダッシュボード'], ['lueur-05.webp', '管理画面：カレンダー（週表示）'], ['lueur-06.webp', '管理画面：予約一覧'], ['lueur-07.webp', 'スマートフォン：トップ'], ['lueur-08.webp', 'スマートフォン：Web 予約']],
      note: '管理画面のログインはデモ用です（ログイン画面にデモ用アカウントを表示しています）。'
    },
    {
      id: 'royal', no: '05', title: 'THE ROYAL', titleJa: 'ラグジュアリーホテル 公式サイト',
      category: 'site', year: '2026',
      summary: '学校課題のホテルサイトを、空室検索から予約完了まで操作できる公式サイトとしてリニューアル。',
      role: 'リニューアル設計 / デザイン / 実装',
      stack: ['HTML', 'CSS', 'JavaScript', 'localStorage'],
      purpose: '見た目中心だった学校課題のサイトを、実際に「泊まる」ところまで進められる公式サイトにする。',
      users: '宿泊先を比較し、客室やプランを選んで予約したい旅行者',
      problem: '元のサイトには、客室を選んで予約するための導線がなかったこと。',
      features: [
        '空室検索バーと、定員・在庫・プラン条件をチェックする宿泊予約（料金の自動計算、予約番号の発行）',
        '予約の確認・キャンセル',
        '客室の絞り込み・並び替えと、写真ギャラリー付きの客室詳細',
        '宿泊プラン、館内施設（ホテル別タブ）、お知らせ、FAQ のキーワード検索'
      ],
      design: [
        '既存サイトのブランド名・ロゴ・キャッチコピーを引き継ぎ、世界観を保ったままリニューアル',
        '予約を「条件 → 客室・プラン → お客様情報 → 確認 → 完了」の段階に分け、各段階で入力を確認'
      ],
      impl: [
        'ホテル・客室・プランなどの情報を data.js に分離し、画面はデータから描画',
        '予約データを localStorage に保存し、予約の確認・キャンセルまで再現',
        'サーバー不要で、index.html を開くだけで動作'
      ],
      demo: 'royal/index.html', web: true,
      shots: [['royal-01.webp', 'トップ（空室検索）'], ['royal-02.webp', 'コンセプト'], ['royal-03.webp', '特長'], ['royal-04.webp', '施設一覧'], ['royal-05.webp', 'スマートフォン：トップ']]
    },
    {
      id: 'kasane', no: '06', title: 'KASANE', titleJa: 'アパレルブランド EC サイト',
      category: 'site', year: '2026',
      summary: '「Layers of Quiet」を掲げるアパレルブランドの EC サイト。商品一覧から購入手続きまで。',
      role: 'ブランド設計 / デザイン / 実装',
      stack: ['HTML', 'CSS', 'JavaScript', 'localStorage'],
      purpose: 'ブランドの静かな世界観を伝えながら、商品を探して買うまでを迷わず進められる EC サイトにする。',
      users: 'ブランドの世界観に惹かれて服を探す人',
      problem: '写真と余白で世界観を見せることと、一覧や購入手続きの操作しやすさを両立すること。',
      features: [
        'ショップ一覧の絞り込みと、色・サイズを選べる商品詳細',
        'カート・お気に入り（ブラウザに保存）と、入力チェック付きのチェックアウト',
        'ルックブック、ジャーナル、FAQ、返品・配送ページ',
        'サイト内検索、通知表示、読み込み時の演出'
      ],
      design: [
        'トップやルックブックは写真と余白を大きく取り、一覧や購入手続きは操作性を優先するなど、ページの役割でデザインの強弱を切り替え'
      ],
      impl: [
        '商品・ルック・ニュースをデータファイルで管理し、追加や変更をしやすい構成',
        '全ページ共通のヘッダー・フッター、カート、検索を共通スクリプトにまとめて管理'
      ],
      demo: 'kasane/index.html', web: true,
      shots: [['kasane-01.webp', 'トップ'], ['kasane-02.webp', 'ショップ一覧'], ['kasane-03.webp', '商品詳細'], ['kasane-04.webp', 'ルックブック'], ['kasane-05.webp', 'スマートフォン：トップ'], ['kasane-06.webp', 'スマートフォン：ショップ一覧']],
      note: '購入・お問い合わせはデモのため、実際の注文や送信は行われません。'
    },
    {
      id: 'harunoki', no: '07', title: 'ハルノキ', titleJa: '暮らしと珈琲 ハルノキ 公式サイト',
      category: 'site', year: '2026',
      summary: '下北沢・池ノ上のコーヒー店を想定した、1ページ構成の公式サイトと豆の通販。',
      role: 'デザイン / 実装 / 画像管理の仕組みづくり',
      stack: ['HTML', 'CSS', 'JavaScript', 'Python'],
      purpose: 'コーヒー店のサイトで来店前に知りたいこと（メニュー・営業状況・混み具合）と、豆の購入を1ページにまとめる。',
      users: '来店前にメニューや営業状況を確かめたい人と、コーヒー豆を買いたい人',
      problem: 'メニュー56品・商品17点・写真71枚と情報量が多く、更新や写真のクレジット管理で漏れが出やすいこと。',
      features: [
        'メニュー（検索・並べ替え）と、豆と道具のお店（焙煎度と味わいのグラフ、カート）',
        'コーヒー診断、杯数・濃さから豆とお湯の量を計算する抽出タイマー',
        '営業時間・臨時休業を反映した「今日の営業」と、時間帯別の混み具合',
        '定休日を選べない予約フォームと、確認画面のあるお問い合わせフォーム'
      ],
      design: [
        '縦書きのコピーと深い緑で、ゆっくりした時間の流れを表現',
        'スマートフォンでは縦長の写真に切り替えるメインビジュアル'
      ],
      impl: [
        '写真の一覧から images.js・ダウンロード用スクリプト・クレジットを Python で一括生成し、更新を1コマンドに',
        '写真を保存する前でも、オンラインなら配信画像に自動で切り替え',
        'キーボード操作、エラーの読み上げ、動きを減らす設定への対応'
      ],
      demo: 'harunoki/index.html', web: true,
      shots: [['harunoki-01.webp', 'トップ'], ['harunoki-02.webp', 'お店の紹介'], ['harunoki-03.webp', '季節のメニュー'], ['harunoki-04.webp', 'スマートフォン：トップ']],
      note: '掲載の画面は写真の読み込み前の状態です。公開中のデモでは写真が表示されます。'
    },
    {
      id: 'tekoba', no: '08', title: 'TEKOBA DIY', titleJa: 'DIY レシピ & ツールサイト',
      category: 'app', year: '2026',
      summary: '作品選びから材料の買い出し、制作当日までを支える DIY のレシピとツールのサイト（全14ページ）。',
      role: '企画 / UI デザイン / 実装',
      stack: ['HTML', 'CSS', 'JavaScript', 'SVG', 'localStorage', 'Python'],
      purpose: 'DIY を始めたい人が「作品選び → 計画 → 買い出し → 制作 → 完成」まで迷わず進めるようにする。',
      users: 'DIY に興味はあるが何から始めればいいか分からない初心者／材料の量や費用を事前に知りたい人',
      problem: 'レシピを読むだけでは、実際の買い物や作業の段取りにつながらないこと。',
      features: [
        '寸法を変えると図が変わる木取り図メーカー（PNG で保存可能）',
        '持っている工具から作れる作品を探す機能、おすすめ診断、作品比較',
        '購入済みチェックと進捗率つきの買い物リスト（木取り図の寸法がそのまま反映）',
        '工程表示とタイマーの制作モード'
      ],
      design: [
        '利用者の行動の流れ（選ぶ → 計画する → 買う → 作る）に合わせて、次に必要なページへ必ず移動できる構成'
      ],
      impl: [
        'フレームワークを使わず、木取り図は SVG を JavaScript で動的に生成し、Canvas で画像として保存',
        'タイマー音は Web Audio API',
        '各ページのヘッダー・フッターは Python で埋め込んで書き出し、JavaScript が動かない環境でもナビゲーションを表示',
        'fetch が file:// で動かないブラウザに備え、データは JavaScript ファイルとして読み込み'
      ],
      demo: 'tekoba/index.html', web: true,
      shots: [['tekoba-01.webp', 'トップ'], ['tekoba-02.webp', '木取り図メーカー'], ['tekoba-03.webp', '工具から作品を探す'], ['tekoba-04.webp', '制作モード'], ['tekoba-05.webp', 'スマートフォン：トップ'], ['tekoba-06.webp', 'スマートフォン：木取り図メーカー']]
    },
    {
      id: 'park', no: '09', title: '大高緑地', titleJa: '公園 公式サイト（公開サイト＋管理画面）',
      category: 'app', year: '2023 → 2026',
      summary: '三大都市合同 Web コンペで金賞を受賞した観光サイトを、データベースと管理画面を備えた公式サイトへ発展。',
      role: 'デザイン（2023）/ 設計・バックエンド実装（2026）',
      stack: ['Node.js', 'SQLite', 'HTML', 'CSS', 'JavaScript', 'jQuery'],
      purpose: '学生時代の観光サイトのデザインを引き継ぎ、実際の公園で運用できる公式サイトにする。',
      users: '施設・イベント・園内マップを調べる来園者と、情報を更新する公園の管理者',
      problem: '静的なサイトのままでは、情報を更新するたびに HTML を直接書き換える必要があること。',
      features: [
        '施設案内（種類で絞り込み）・園内マップ・イベント・お知らせ',
        '管理画面からの更新（ログイン、画像アップロード、お問い合わせの管理）',
        'サーバー不要で閲覧できる静的版の書き出し'
      ],
      design: [
        '金賞を受賞したデザイン（ローディング演出・縦書きのリード・施設スライダー）を引き継ぎ'
      ],
      impl: [
        '外部パッケージを使わず、Node.js 組み込みの SQLite だけで動作',
        'パスワードのハッシュ化、CSRF 対策、出力のエスケープ、SQL のプレースホルダ、画像の形式チェック',
        '一時的なデータベースで、公開ページから管理操作までを確認する自動テスト'
      ],
      demo: 'park/index.html', web: true,
      shots: [['park-01.webp', 'トップ'], ['park-02.webp', '施設案内'], ['park-03.webp', 'イベント'], ['park-04.webp', '園内マップ'], ['park-05.webp', 'スマートフォン：トップ'], ['park-06.webp', 'スマートフォン：園内マップ']],
      note: '公開中のデモは静的版です。管理画面はサーバー版（Node.js）で動作します。'
    }
  ];

  /**
   * スキル
   * tech：作品の stack と一致させると「使った作品」に絞り込めます。evidence は作品以外の使用実績。
   */
  var SKILLS = [
    {
      group: 'Frontend', ja: 'フロントエンド',
      items: [
        { name: 'HTML / CSS', note: 'セマンティックなマークアップ、レスポンシブ、アニメーション', tech: 'HTML' },
        { name: 'JavaScript', note: 'フレームワークなしでの画面描画・状態管理・フォーム検証', tech: 'JavaScript' },
        { name: 'TypeScript', note: 'strict モードでの型設計', tech: 'TypeScript' },
        { name: 'React', note: 'コンポーネント設計、ストア、ハッシュルーティング', tech: 'React' },
        { name: 'Tailwind CSS', note: 'デザイントークンによるスタイル管理', tech: 'Tailwind CSS' }
      ]
    },
    {
      group: 'Design', ja: 'デザイン',
      items: [
        { name: 'UI / UX デザイン', note: '予約・購入などの手順設計、エラーの伝え方、状態の見せ方', works: ['lueur', 'tasklane', 'lumina', 'tekoba'] },
        { name: 'Web デザイン', note: '作品ごとのコンセプト・配色・書体の設計', works: ['lumina', 'royal', 'kasane', 'harunoki', 'park'] },
        { name: 'レスポンシブデザイン', note: 'PC・タブレット・スマートフォンでの表示確認', works: ['lumina', 'tasklane', 'lueur', 'royal', 'kasane', 'harunoki', 'tekoba', 'park'] },
        { name: 'Photoshop / Illustrator', note: '株式会社 mela でロゴ・店頭ポスターなどを制作', evidence: '実務' }
      ]
    },
    {
      group: 'Development', ja: '開発',
      items: [
        { name: 'Unity / C#', note: '3D レース、ゲームシステム、オンライン対戦', tech: 'Unity' },
        { name: 'Node.js / SQLite', note: 'サーバー、管理画面、データ設計', tech: 'Node.js' },
        { name: 'Python', note: '画像・ポスター・共通部品の一括生成ツール', tech: 'Python' },
        { name: 'iOS アプリの公開', note: 'App Store での公開と運営', tech: 'iOS' }
      ]
    },
    {
      group: 'Tools', ja: 'ツール',
      items: [
        { name: 'Git / GitHub', note: 'ソース管理、GitHub Pages での公開（このサイトと作品デモ）', evidence: '使用中' },
        { name: 'esbuild', note: 'TypeScript / React のバンドル', tech: 'esbuild' },
        { name: 'Playwright', note: 'E2E テスト、画面確認の自動化', tech: 'Playwright' },
        { name: '生成 AI・AI 開発支援ツール', note: '調査、問題の切り分け、実装の効率化、業務改善ツールの制作', tech: '生成AI活用' }
      ]
    }
  ];

  /** 職務経歴（職務経歴書の記載内容） */
  var CAREER = [
    {
      period: '2025.08 — 2026.09', company: '株式会社エイジェック', type: '正社員',
      place: 'NTT ドコモソリューションズ株式会社に常駐',
      role: 'システム運用・保守',
      points: ['社内システムの稼働監視・定常運用、夜間のシステム更新、遠隔地拠点での検証', '障害発生時の一次対応と、関係者への報告・情報共有', '繰り返し作業の課題を見つけ、生成 AI を活用した業務改善ツールを自主的に制作']
    },
    {
      period: '2023.10 — 2025.07', company: '株式会社 mela', type: 'アルバイト → インターン → 契約社員',
      place: '',
      role: 'Web 運用・マーケティング・デザイン',
      points: ['クライアントの Web サイトのコンテンツ企画・更新と、アクセス数などの数値に基づく改善', '社内メンバーへのインタビュー記事の取材・制作', 'ロゴ・店頭ポスターなどのデザイン制作、提案資料の作成補助']
    },
    {
      period: '2022.05 — 2024.12', company: 'スターバックス コーヒー ジャパン株式会社', type: 'パート・アルバイト',
      place: 'スターバックス リザーブストア',
      role: '接客・販売、トレーナー、時間帯責任者（SSV）',
      points: ['専門性の高いコーヒーの知識を活かした商品提案', 'トレーナーとして新人の育成', 'SSV としてスタッフの配置・休憩・役割分担を判断し、店舗運営とトラブルに対応']
    }
  ];

  /** 学歴・受賞・資格 */
  var EDUCATION = [
    { date: '2022.03', text: '享栄高等学校 卒業' }
  ];
  var AWARDS = [
    { date: '2024.03', text: '名古屋・大阪・東京 三大都市合同 Web コンペティション 金賞' },
    { date: '2023.12', text: '学内大会 チーム開発プロジェクト 銅賞' }
  ];
  var CERTS = ['マルチメディア検定 ベーシック', 'バリスタ（スターバックス社内資格）'];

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

  window.FS_DATA = { SITE: SITE, CATEGORIES: CATEGORIES, WORKS: WORKS, SKILLS: SKILLS, CAREER: CAREER, EDUCATION: EDUCATION, AWARDS: AWARDS, CERTS: CERTS, HOBBIES: HOBBIES, HOBBY_FEATURE: HOBBY_FEATURE, HOBBY_TAGS: HOBBY_TAGS };
})();

/* 画像サイズ（レイアウトのずれ防止用・自動生成） */
window.FS_IMG_SIZE = {"lumina-cover-800.webp":[800,500],"lumina-cover-1600.webp":[1600,1000],"lumina-01.webp":[1800,1125],"lumina-02.webp":[1800,1125],"lumina-03.webp":[1800,1125],"lumina-04.webp":[1800,1125],"lumina-05.webp":[1800,1125],"lumina-06.webp":[1800,1125],"lumina-07.webp":[780,1688],"lumina-08.webp":[780,1688],"tasklane-cover-800.webp":[800,500],"tasklane-cover-1600.webp":[1600,1000],"tasklane-01.webp":[1800,1125],"tasklane-02.webp":[1800,1125],"tasklane-03.webp":[1800,1125],"tasklane-04.webp":[1800,1125],"tasklane-05.webp":[780,1688],"tasklane-06.webp":[780,1688],"lueur-cover-800.webp":[800,500],"lueur-cover-1600.webp":[1600,1000],"lueur-01.webp":[1800,1125],"lueur-02.webp":[1800,1125],"lueur-03.webp":[1800,1125],"lueur-04.webp":[1800,1125],"lueur-05.webp":[1800,1125],"lueur-06.webp":[1800,1125],"lueur-07.webp":[780,1688],"lueur-08.webp":[780,1688],"royal-cover-800.webp":[800,500],"royal-cover-1600.webp":[1600,1000],"royal-01.webp":[1800,1125],"royal-02.webp":[1800,1125],"royal-03.webp":[1800,1125],"royal-04.webp":[1800,1125],"royal-05.webp":[780,1688],"kasane-cover-800.webp":[800,500],"kasane-cover-1600.webp":[1600,1000],"kasane-01.webp":[1800,1125],"kasane-02.webp":[1800,1125],"kasane-03.webp":[1800,1125],"kasane-04.webp":[1800,1125],"kasane-05.webp":[780,1688],"kasane-06.webp":[780,1688],"harunoki-cover-800.webp":[800,500],"harunoki-cover-1600.webp":[1600,1000],"harunoki-01.webp":[1800,1125],"harunoki-02.webp":[1800,1125],"harunoki-03.webp":[1800,1125],"harunoki-04.webp":[780,1688],"tekoba-cover-800.webp":[800,500],"tekoba-cover-1600.webp":[1600,1000],"tekoba-01.webp":[1800,1125],"tekoba-02.webp":[1800,1125],"tekoba-03.webp":[1800,1125],"tekoba-04.webp":[1800,1125],"tekoba-05.webp":[780,1688],"tekoba-06.webp":[780,1688],"park-cover-800.webp":[800,500],"park-cover-1600.webp":[1600,1000],"park-01.webp":[1800,1125],"park-02.webp":[1800,1125],"park-03.webp":[1800,1125],"park-04.webp":[1800,1125],"park-05.webp":[780,1688],"park-06.webp":[780,1688],"makurix-cover-800.webp":[800,500],"makurix-cover-1600.webp":[1600,1000],"makurix-01.webp":[1672,941],"makurix-02.webp":[844,554],"makurix-03.webp":[1672,941],"makurix-04.webp":[800,800]};
