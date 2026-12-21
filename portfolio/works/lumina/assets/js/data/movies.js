/*
 * 上映作品データ（実在の映画作品）
 * ------------------------------------------------------------
 * 作品の基本情報（タイトル・原題・製作年・上映時間・日本公開日）は
 * 映画.com（eiga.com）の各作品ページで確認したものです（2026年12月確認）。
 * 監督・出演者は主要な人物のみ記載しています。
 * あらすじ・紹介文は当館スタッフが独自に書き下ろした文章です。
 *
 * 当館での「上映状況（status）」「当館上映開始日（theaterStart）」
 * 「上映形式」はデモ用の設定であり、実際の興行とは関係ありません。
 *
 * ポスター・メインビジュアルは映画.com掲載の画像をローカルに保存しています
 * （assets/images/posters-official/, assets/images/stills/、取得元は data/movie-images.js）。
 *
 * 作品を追加する場合は、この配列にオブジェクトを1つ追加し、
 * ポスターを assets/images/posters-official/作品ID.jpg に置いて data/movie-images.js に追記してください。
 * 画像がない場合は tools/make_posters.py で生成した代替SVG（assets/images/posters/）が表示されます。
 * ------------------------------------------------------------
 * status: "now" = 上映中 / "soon" = 公開予定 / "ended" = 上映終了
 */
window.LUMINA = window.LUMINA || {};
window.LUMINA.movies = [
  {
    id: "kokuho", title: "国宝", originalTitle: "国宝", year: 2025, release: "2025-06-06", runtime: 175,
    genres: ["ドラマ"], director: "李相日",
    cast: ["吉沢亮", "横浜流星", "高畑充希", "寺島しのぶ", "森七菜", "田中泯", "渡辺謙"],
    catch: "芸に人生を差し出した男の、五十年。",
    synopsis: "任侠の家に生まれ、抗争で父を失った少年・喜久雄。上方歌舞伎の名門に引き取られた彼は、跡取り息子の俊介と兄弟のように育ち、互いを磨き合いながら女形の道を極めていく。才能と血筋、友情と嫉妬が交錯するなか、二人の運命は大きく揺れ動いていく。",
    intro: "吉田修一の長編小説を李相日監督が映画化。歌舞伎の舞台場面は大スクリーンでこそ味わいたい迫力です。3時間近い上映時間ですが、当館のリクライニングシートでゆったりご覧いただけます。",
    official: null, source: "https://eiga.com/movie/101370/",
    status: "now", theaterStart: "2026-11-27", featured: true, weekly: true,
    formats: ["2D", "LUMINA MAX"], audio: ["日本語"], palette: ["#2b1a14", "#d9b26a", "#f3e6cc"], ageLimit: "PG12"
  },
  {
    id: "kimetsu-infinity", title: "劇場版「鬼滅の刃」無限城編 第一章 猗窩座再来", originalTitle: "Demon Slayer: Kimetsu no Yaiba Infinity Castle", year: 2025, release: "2025-07-18", runtime: 155,
    genres: ["アニメーション", "アクション"], director: "外崎春雄",
    cast: ["花江夏樹", "鬼頭明里", "下野紘", "松岡禎丞", "石田彰"],
    catch: "鬼の根城、無限城での最終決戦が始まる。",
    synopsis: "鬼舞辻無惨の策略により、鬼殺隊の剣士たちは異空間の城「無限城」へと落とされる。上下も左右も入り組んだ城内で、炭治郎たちは上弦の鬼との死闘に挑む。かつて煉獄杏寿郎の命を奪った猗窩座との因縁にも、ついに決着の時が迫る。",
    intro: "テレビアニメシリーズに続く最終章三部作の第一章。立体的に動き続ける城のアクションは、LUMINA MAXの大画面と音響で体感してください。",
    official: null, source: "https://eiga.com/movie/102014/",
    status: "now", theaterStart: "2026-12-04", featured: true, weekly: false,
    formats: ["2D", "LUMINA MAX"], audio: ["日本語"], palette: ["#140f1c", "#c9433f", "#f0e1c8"], ageLimit: "PG12"
  },
  {
    id: "godzilla-minus-one", title: "ゴジラ-1.0", originalTitle: "Godzilla Minus One", year: 2023, release: "2023-11-03", runtime: 125,
    genres: ["SF", "アクション", "ドラマ"], director: "山崎貴",
    cast: ["神木隆之介", "浜辺美波", "山田裕貴", "青木崇高", "吉岡秀隆", "安藤サクラ", "佐々木蔵之介"],
    catch: "焦土となった日本を、さらに絶望が襲う。",
    synopsis: "戦争から生きて帰った元特攻隊員の敷島は、焼け野原の東京で偶然出会った典子と、身寄りのない幼子とともに暮らし始める。ようやく取り戻しかけた日常。しかし海の向こうから、巨大な生物が姿を現し、戦後日本をふたたび無へと突き落とそうとしていた。",
    intro: "ゴジラ生誕70周年記念作品。アカデミー賞視覚効果賞を受賞した映像を、当館では特別アンコール上映として上映します。",
    official: null, source: "https://eiga.com/movie/98309/",
    status: "now", theaterStart: "2026-11-20", featured: true, weekly: true,
    formats: ["2D", "LUMINA MAX"], audio: ["日本語", "日本語字幕付き"], palette: ["#0f1418", "#8fb7c2", "#e8eef0"]
  },
  {
    id: "oppenheimer", title: "オッペンハイマー", originalTitle: "Oppenheimer", year: 2023, release: "2024-03-29", runtime: 180,
    genres: ["ドラマ"], director: "クリストファー・ノーラン",
    cast: ["キリアン・マーフィー", "エミリー・ブラント", "マット・デイモン", "ロバート・ダウニー・Jr.", "フローレンス・ピュー"],
    catch: "世界を変えた男は、何を背負ったのか。",
    synopsis: "第二次世界大戦下のアメリカ。理論物理学者J・ロバート・オッペンハイマーは、極秘の原子爆弾開発計画を率いることになる。科学者としての探求心と、その成果がもたらす結果への葛藤。戦後、彼は自らの過去と国家の思惑に追いつめられていく。",
    intro: "第96回アカデミー賞で作品賞を含む7部門を受賞。カラーとモノクロを行き来する構成を、高精細な映写でお楽しみください。",
    official: null, source: "https://eiga.com/movie/99887/",
    status: "now", theaterStart: "2026-11-13", featured: false, weekly: false,
    formats: ["2D", "LUMINA MAX"], audio: ["字幕"], palette: ["#1d1410", "#e07b39", "#f4e4d4"], ageLimit: "R15+"
  },
  {
    id: "dune-part-two", title: "デューン 砂の惑星 PART2", originalTitle: "Dune: Part Two", year: 2024, release: "2024-03-15", runtime: 166,
    genres: ["SF", "アクション"], director: "ドゥニ・ヴィルヌーヴ",
    cast: ["ティモシー・シャラメ", "ゼンデイヤ", "レベッカ・ファーガソン", "ハビエル・バルデム", "オースティン・バトラー"],
    catch: "砂の惑星で、伝説が目を覚ます。",
    synopsis: "一族を滅ぼされたポールは、砂漠の民フレメンとともに生きる道を選び、チャニとの絆を深めていく。復讐を胸に宿敵ハルコンネン家へ反撃を開始する彼の前に、宇宙の命運を左右する予言と、自らが見てしまった恐ろしい未来が立ちはだかる。",
    intro: "フランク・ハーバートの名作SF小説を映画化した二部作の後編。砂丘を渡る巨大なサンドワームの迫力は大画面向きの一本です。",
    official: null, source: "https://eiga.com/movie/96015/",
    status: "now", theaterStart: "2026-11-27", featured: true, weekly: false,
    formats: ["2D", "LUMINA MAX"], audio: ["字幕", "吹替"], palette: ["#2a1d12", "#e3a857", "#f6e9d2"]
  },
  {
    id: "f1", title: "F1®／エフワン", originalTitle: "F1", year: 2025, release: "2025-06-27", runtime: 155,
    genres: ["アクション", "ドラマ"], director: "ジョセフ・コシンスキー",
    cast: ["ブラッド・ピット", "ダムソン・イドリス", "ケリー・コンドン", "ハビエル・バルデム"],
    catch: "最下位チームで、もう一度だけ走る。",
    synopsis: "かつて将来を嘱望されながら、事故でF1の表舞台から去ったレーサーのソニー。旧友に誘われ、低迷するチームの一員として復帰した彼は、才能あふれる若手ドライバーと衝突しながらも、チームを勝利に導くため最後の挑戦に挑む。",
    intro: "実際のグランプリ会場で撮影されたレースシーンが見どころ。エンジン音の迫力を当館の音響システムで体感してください。",
    official: null, source: "https://eiga.com/movie/103590/",
    status: "now", theaterStart: "2026-12-04", featured: false, weekly: true,
    formats: ["2D", "LUMINA MAX"], audio: ["字幕", "吹替"], palette: ["#121212", "#d6372e", "#f1f1f1"]
  },
  {
    id: "sinners", title: "罪人たち", originalTitle: "Sinners", year: 2025, release: "2025-06-20", runtime: 137,
    genres: ["ホラー", "ドラマ"], director: "ライアン・クーグラー",
    cast: ["マイケル・B・ジョーダン", "ヘイリー・スタインフェルド", "マイルズ・ケイトン", "ジャック・オコンネル"],
    catch: "ブルースが鳴る夜、扉の外に何かがいる。",
    synopsis: "1930年代のアメリカ南部。故郷に戻った双子の兄弟は、地元の人々のための酒場を開く。開店の夜、若き歌い手の奏でるブルースが熱気を生むなか、招かれざる客が店の外に集まり始める。祝祭の夜は、生き延びるための戦いへと変わっていく。",
    intro: "音楽と恐怖が溶け合う異色のホラー。12歳未満の方は保護者の助言・指導が適当です（PG12）。",
    official: null, source: "https://eiga.com/movie/103795/",
    status: "now", theaterStart: "2026-11-27", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#1a0f0d", "#b8862f", "#efdcc0"], ageLimit: "PG12"
  },
  {
    id: "the-boy-and-the-heron", title: "君たちはどう生きるか", originalTitle: "The Boy and the Heron", year: 2023, release: "2023-07-14", runtime: 124,
    genres: ["アニメーション", "ファンタジー"], director: "宮崎駿",
    cast: ["山時聡真", "菅田将暉", "柴咲コウ", "あいみょん", "木村拓哉"],
    catch: "母を探す少年は、不思議な塔へ導かれる。",
    synopsis: "戦時中に母を亡くした少年・眞人は、父とともに疎開先の屋敷へ移り住む。新しい環境になじめずにいた彼の前に、言葉を話す一羽のアオサギが現れる。導かれるように古い塔へ足を踏み入れた眞人は、生と死が入り混じる不思議な世界へと迷い込んでいく。",
    intro: "宮崎駿監督による長編アニメーション。第96回アカデミー賞長編アニメーション賞受賞作をアンコール上映します。",
    official: null, source: "https://eiga.com/movie/98573/",
    status: "now", theaterStart: "2026-11-20", featured: false, weekly: false,
    formats: ["2D"], audio: ["日本語"], palette: ["#163028", "#8fc1a9", "#eef3e8"]
  },
  {
    id: "inside-out-2", title: "インサイド・ヘッド2", originalTitle: "Inside Out 2", year: 2024, release: "2024-08-01", runtime: 96,
    genres: ["アニメーション", "コメディ"], director: "ケルシー・マン",
    cast: ["エイミー・ポーラー", "マヤ・ホーク", "ケンジントン・トールマン", "フィリス・スミス"],
    catch: "思春期の頭の中に、新しい感情がやってきた。",
    synopsis: "13歳になったライリーの頭の中では、ヨロコビたち感情が平和に暮らしていた。ところが思春期を迎えた朝、シンパイをはじめとする見知らぬ感情たちが司令部に現れる。ライリーらしさを守るため、ヨロコビたちは心の奥へと大冒険に出る。",
    intro: "ご家族で楽しめるピクサー作品。吹替版は小さなお子さまにもおすすめです。",
    official: null, source: "https://eiga.com/movie/100829/",
    status: "now", theaterStart: "2026-12-04", featured: false, weekly: true,
    formats: ["2D", "3D"], audio: ["吹替", "字幕"], palette: ["#1d2147", "#f6c945", "#fbf3d8"]
  },
  {
    id: "spider-verse", title: "スパイダーマン:アクロス・ザ・スパイダーバース", originalTitle: "Spider-Man: Across the Spider-Verse", year: 2023, release: "2023-06-16", runtime: 140,
    genres: ["アニメーション", "アクション", "SF"], director: "ホアキン・ドス・サントス／ケンプ・パワーズ／ジャスティン・K・トンプソン",
    cast: ["シャメイク・ムーア", "ヘイリー・スタインフェルド", "オスカー・アイザック", "ジェイク・ジョンソン"],
    catch: "無数のスパイダーマンが、彼を止めに来る。",
    synopsis: "ブルックリンの少年マイルスは、親友グウェンと再会し、さまざまな次元のスパイダーマンが集う組織の存在を知る。ところが一人の人間を救うかどうかをめぐって、マイルスは仲間たちと対立。自分の運命は自分で決めると、彼は走り出す。",
    intro: "画風の異なる世界が次々に現れるアニメーション表現は、一度観ただけでは追いきれないほどの情報量です。",
    official: null, source: "https://eiga.com/movie/96269/",
    status: "now", theaterStart: "2026-11-20", featured: false, weekly: false,
    formats: ["2D", "3D"], audio: ["字幕", "吹替"], palette: ["#1b0e2e", "#e8487a", "#e9f0ff"]
  },
  {
    id: "parasite", title: "パラサイト 半地下の家族", originalTitle: "Parasite", year: 2019, release: "2020-01-10", runtime: 132,
    genres: ["サスペンス", "ドラマ"], director: "ポン・ジュノ",
    cast: ["ソン・ガンホ", "イ・ソンギュン", "チョ・ヨジョン", "チェ・ウシク", "パク・ソダム"],
    catch: "その家族は、少しずつ入り込んでいく。",
    synopsis: "半地下の部屋で暮らすキム一家は全員が失業中。ある日、長男ギウが友人の紹介で裕福なパク家の家庭教師の職を得たことをきっかけに、一家は身分を偽って次々とパク家に入り込んでいく。順調に思えた計画は、予想もしない事態へと転がり始める。",
    intro: "カンヌ国際映画祭パルムドールと、非英語作品として初のアカデミー賞作品賞を受賞。鑑賞後に誰かと語りたくなる一本です。",
    official: null, source: "https://eiga.com/movie/91131/",
    status: "now", theaterStart: "2026-11-27", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#1e2120", "#9fb36a", "#eef0e4"], ageLimit: "PG12"
  },
  {
    id: "perfect-days", title: "PERFECT DAYS", originalTitle: "Perfect Days", year: 2023, release: "2023-12-22", runtime: 124,
    genres: ["ドラマ"], director: "ヴィム・ヴェンダース",
    cast: ["役所広司", "柄本時生", "中野有紗", "アオイヤマダ", "麻生祐未", "石川さゆり", "田中泯", "三浦友和"],
    catch: "同じ毎日は、一日としてない。",
    synopsis: "東京・渋谷で公共トイレの清掃員として働く平山。夜明け前に起き、木々の写真を撮り、古いカセットテープを聴き、本を読んで眠る。静かに繰り返される日々のなかで、思いがけない人との出会いが、彼の過去と心の奥をそっと揺らしていく。",
    intro: "役所広司がカンヌ国際映画祭男優賞を受賞。年末のひとときに、静かに沁みる一本をどうぞ。",
    official: null, source: "https://eiga.com/movie/99306/",
    status: "now", theaterStart: "2026-12-04", featured: false, weekly: true,
    formats: ["2D"], audio: ["日本語"], palette: ["#1f2a2b", "#7fb2a8", "#eef2ec"]
  },
  {
    id: "monster", title: "怪物", originalTitle: "Monster", year: 2023, release: "2023-06-02", runtime: 125,
    genres: ["ドラマ", "サスペンス"], director: "是枝裕和",
    cast: ["安藤サクラ", "永山瑛太", "黒川想矢", "柊木陽太", "高畑充希", "田中裕子"],
    catch: "「怪物」は、だれだ。",
    synopsis: "大きな湖のある郊外の町。シングルマザーの早織は、小学生の息子・湊の様子がおかしいことに気づき、学校に抗議に向かう。しかし教師や子どもたちの言い分は食い違い、事態は思わぬ方向へと広がっていく。視点が変わるたびに、真実の輪郭が姿を変える。",
    intro: "脚本・坂元裕二、音楽・坂本龍一。カンヌ国際映画祭で脚本賞とクィア・パルム賞を受賞しました。",
    official: "https://gaga.ne.jp/kaibutsu-movie/", source: "https://eiga.com/movie/98367/",
    status: "now", theaterStart: "2026-11-27", featured: false, weekly: false,
    formats: ["2D"], audio: ["日本語", "日本語字幕付き"], palette: ["#1b2430", "#a7b8c9", "#eef1f4"]
  },
  {
    id: "poor-things", title: "哀れなるものたち", originalTitle: "Poor Things", year: 2023, release: "2024-01-26", runtime: 142,
    genres: ["ファンタジー", "コメディ", "SF"], director: "ヨルゴス・ランティモス",
    cast: ["エマ・ストーン", "マーク・ラファロ", "ウィレム・デフォー", "ラミー・ユセフ"],
    catch: "世界を知るために、彼女は旅に出る。",
    synopsis: "天才外科医によって新たな命を与えられた女性ベラ。大人の体と子どものような好奇心をあわせ持つ彼女は、世界をその目で見たいと、放蕩者の弁護士とともに大陸横断の旅に出る。偏見から自由な目で、ベラは社会のしくみと自分自身を学んでいく。",
    intro: "ヴェネチア国際映画祭金獅子賞受賞作。極彩色の美術と衣装は劇場でこそ。18歳未満の方はご鑑賞いただけません（R18+）。",
    official: null, source: "https://eiga.com/movie/99481/",
    status: "now", theaterStart: "2026-11-13", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#2b1830", "#e7a1b0", "#f8ecef"], ageLimit: "R18+"
  },
  {
    id: "everything-everywhere", title: "エブリシング・エブリウェア・オール・アット・ワンス", originalTitle: "Everything Everywhere All at Once", year: 2022, release: "2023-03-03", runtime: 139,
    genres: ["SF", "コメディ", "アクション"], director: "ダニエル・クワン／ダニエル・シャイナート",
    cast: ["ミシェル・ヨー", "キー・ホイ・クァン", "ステファニー・スー", "ジェイミー・リー・カーティス"],
    catch: "宇宙を救うのは、税金に追われる母だった。",
    synopsis: "コインランドリーを営むエヴリンは、税務署の監査と家族の問題で手いっぱい。そんな彼女の前に、別の宇宙から来た夫が現れ、マルチバースを脅かす存在と戦えるのはエヴリンしかいないと告げる。ありとあらゆる人生を行き来しながら、彼女の大冒険が始まる。",
    intro: "第95回アカデミー賞で作品賞を含む7部門を受賞。笑って泣ける、家族の物語でもあります。",
    official: null, source: "https://eiga.com/movie/96942/",
    status: "now", theaterStart: "2026-12-04", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#14181f", "#58c3b8", "#f2efe6"]
  },
  {
    id: "past-lives", title: "パスト ライブス／再会", originalTitle: "Past Lives", year: 2023, release: "2024-04-05", runtime: 106,
    genres: ["恋愛", "ドラマ"], director: "セリーヌ・ソン",
    cast: ["グレタ・リー", "ユ・テオ", "ジョン・マガロ"],
    catch: "24年後、ニューヨークでふたりは再会する。",
    synopsis: "ソウルで互いに想いを寄せていた12歳のナヨンとヘソン。ナヨンの家族の移住によって離ればなれになった二人は、12年後にオンラインで再会し、さらに12年後、ニューヨークで実際に顔を合わせる。選ばなかった人生と、いまの人生のあいだで揺れる7日間。",
    intro: "韓国系カナダ人のセリーヌ・ソン監督による長編デビュー作。静かで、忘れがたいラブストーリーです。",
    official: null, source: "https://eiga.com/movie/98820/",
    status: "now", theaterStart: "2026-11-27", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#1a2333", "#d3a6a0", "#f5ece8"]
  },
  {
    id: "anatomy-of-a-fall", title: "落下の解剖学", originalTitle: "Anatomy of a Fall", year: 2023, release: "2024-02-23", runtime: 152,
    genres: ["サスペンス", "ドラマ"], director: "ジュスティーヌ・トリエ",
    cast: ["ザンドラ・ヒュラー", "スワン・アルロー", "ミロ・マシャド・グラネール"],
    catch: "夫の死。妻は、殺人を疑われた。",
    synopsis: "人里離れた雪山の山荘で、男が転落死する。視覚障がいのある息子が発見したのは父の遺体だった。事故か、自殺か、それとも殺人か。妻であるベストセラー作家サンドラに疑いの目が向けられ、法廷では夫婦の秘密が一枚ずつ剥がされていく。",
    intro: "カンヌ国際映画祭パルムドール受賞。息をのむ法廷劇をお楽しみください。",
    official: null, source: "https://eiga.com/movie/99295/",
    status: "now", theaterStart: "2026-11-20", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#e8e4dc", "#2c3540", "#2c3540"], ageLimit: "G"
  },
  {
    id: "rrr", title: "RRR", originalTitle: "RRR", year: 2022, release: "2022-10-21", runtime: 179,
    genres: ["アクション", "ドラマ"], director: "S・S・ラージャマウリ",
    cast: ["N・T・ラーマ・ラオ・Jr.", "ラーム・チャラン", "アーリヤー・バット", "アジャイ・デーヴガン"],
    catch: "炎と水。ふたりの男が、友となる。",
    synopsis: "1920年、英国植民地時代のインド。連れ去られた村の少女を救うためにデリーへ来たビームと、英国政府の警察官として働くラーマ。正体を隠したまま出会った二人は、互いの素性を知らずに固い友情で結ばれる。しかし、それぞれの使命が二人を対決へと導く。",
    intro: "アカデミー賞歌曲賞を受賞した「ナートゥ・ナートゥ」のダンスシーンは必見。上映時間約3時間の大作です。",
    official: null, source: "https://eiga.com/movie/96903/",
    status: "now", theaterStart: "2026-12-04", featured: false, weekly: false,
    formats: ["2D", "LUMINA MAX"], audio: ["字幕"], palette: ["#2a120c", "#f08a2b", "#fbe8cf"], ageLimit: "PG12"
  },
  {
    id: "one-cut-of-the-dead", title: "カメラを止めるな!", originalTitle: "One Cut of the Dead", year: 2017, release: "2018-06-23", runtime: 96,
    genres: ["コメディ", "ホラー"], director: "上田慎一郎",
    cast: ["濱津隆之", "真魚", "しゅはまはるみ", "長屋和彰"],
    catch: "最後まで、席を立たないでください。",
    synopsis: "山奥の廃墟でゾンビ映画を撮影していた自主映画の撮影隊。本物のゾンビが現れても、監督はカメラを止めようとしない。37分ワンシーン・ワンカットで描かれるサバイバルの裏側には、誰も予想しなかったもう一つの物語が隠されていた。",
    intro: "2館からの公開が口コミで全国規模に広がった話題作。ホラーが苦手な方も安心して笑える一本です。",
    official: null, source: "https://eiga.com/movie/88047/",
    status: "now", theaterStart: "2026-11-27", featured: false, weekly: false,
    formats: ["2D"], audio: ["日本語"], palette: ["#151515", "#e2c84c", "#f5f1e0"]
  },
  {
    id: "the-holdovers", title: "ホールドオーバーズ 置いてけぼりのホリディ", originalTitle: "The Holdovers", year: 2023, release: "2024-06-21", runtime: 133,
    genres: ["コメディ", "ドラマ"], director: "アレクサンダー・ペイン",
    cast: ["ポール・ジアマッティ", "ダバイン・ジョイ・ランドルフ", "ドミニク・セッサ"],
    catch: "帰る場所のない3人の、冬休み。",
    synopsis: "1970年、ボストン近郊の全寮制高校。クリスマス休暇に家へ帰れない生徒の監督役を命じられた、生徒からも同僚からも嫌われ者の教師ハナム。反抗的な生徒アンガス、息子を亡くした料理長メアリーとともに過ごす2週間が、3人の心を少しずつ変えていく。",
    intro: "クリスマスシーズンにぴったりの、ほろ苦くあたたかい人間ドラマです。",
    official: null, source: "https://eiga.com/movie/100698/",
    status: "now", theaterStart: "2026-12-11", featured: false, weekly: true,
    formats: ["2D"], audio: ["字幕"], palette: ["#2a2620", "#c7a25b", "#f3ead8"], ageLimit: "PG12"
  },
  {
    id: "wicked", title: "ウィキッド ふたりの魔女", originalTitle: "Wicked", year: 2024, release: "2025-03-07", runtime: 161,
    genres: ["ファンタジー", "ミュージカル"], director: "ジョン・M・チュウ",
    cast: ["シンシア・エリヴォ", "アリアナ・グランデ", "ジョナサン・ベイリー", "ミシェル・ヨー"],
    catch: "やがて悪い魔女と呼ばれる少女の、はじまりの物語。",
    synopsis: "緑色の肌を持って生まれ、周囲から疎まれてきたエルファバ。魔法の大学で、人気者のガリンダと最悪の出会いを果たした彼女は、やがてかけがえのない友情を育んでいく。オズの国に隠された秘密を知ったとき、二人はそれぞれの道を選ぶことになる。",
    intro: "世界的なヒットミュージカルを映画化。歌唱シーンは大音響の劇場でこそ映えます。",
    official: null, source: "https://eiga.com/movie/102037/",
    status: "now", theaterStart: "2026-11-20", featured: false, weekly: false,
    formats: ["2D", "LUMINA MAX"], audio: ["字幕", "吹替"], palette: ["#0f2a1c", "#7ed37a", "#f7d9e6"]
  },

  /* ---------- 公開予定（当館での上映開始予定） ---------- */
  {
    id: "spirited-away", title: "千と千尋の神隠し", originalTitle: "Spirited Away", year: 2001, release: "2001-07-20", runtime: 125,
    genres: ["アニメーション", "ファンタジー"], director: "宮崎駿",
    cast: ["柊瑠美", "入野自由", "夏木マリ", "内藤剛志", "沢口靖子"],
    catch: "トンネルの向こうは、不思議の町でした。",
    synopsis: "引っ越し先へ向かう途中、両親とともに古いトンネルを抜けた10歳の千尋。たどり着いたのは、八百万の神々が疲れを癒やしにやってくる湯屋の町だった。豚に変えられた両親を救うため、千尋は「千」という名を与えられ、湯屋で働き始める。",
    intro: "公開25周年を記念した特別上映。初めてご覧になるお子さまにも、劇場で観たことのない方にもぜひ。",
    official: null, source: "https://eiga.com/movie/1639/",
    status: "soon", theaterStart: "2026-12-18", featured: true, weekly: false,
    formats: ["2D"], audio: ["日本語", "日本語字幕付き"], palette: ["#1c2a3a", "#e45d4b", "#f7e8d0"]
  },
  {
    id: "harry-potter-1", title: "ハリー・ポッターと賢者の石", originalTitle: "Harry Potter and the Sorcerer's Stone", year: 2001, release: "2001-12-01", runtime: 152,
    genres: ["ファンタジー"], director: "クリス・コロンバス",
    cast: ["ダニエル・ラドクリフ", "ルパート・グリント", "エマ・ワトソン", "リチャード・ハリス", "アラン・リックマン"],
    catch: "11歳の誕生日、一通の手紙がすべてを変えた。",
    synopsis: "親戚の家で冷遇されて育った少年ハリーのもとに、ホグワーツ魔法魔術学校から入学許可証が届く。自分が魔法使いであることを知ったハリーは、ロンやハーマイオニーと出会い、学校に隠された「賢者の石」をめぐる謎に挑んでいく。",
    intro: "日本公開から25年。冬休みの特別上映として、字幕版・吹替版の両方をご用意します。",
    official: null, source: "https://eiga.com/movie/1076/",
    status: "soon", theaterStart: "2026-12-18", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕", "吹替"], palette: ["#1d1626", "#c9a14a", "#f4ead2"]
  },
  {
    id: "la-la-land", title: "ラ・ラ・ランド", originalTitle: "La La Land", year: 2016, release: "2017-02-24", runtime: 128,
    genres: ["恋愛", "ミュージカル"], director: "デイミアン・チャゼル",
    cast: ["ライアン・ゴズリング", "エマ・ストーン", "ジョン・レジェンド", "J・K・シモンズ"],
    catch: "夢を追う人たちへ。",
    synopsis: "女優を目指してオーディションに落ち続けるミアと、自分の店でジャズを守りたいピアニストのセバスチャン。ロサンゼルスで出会った二人は、互いの夢を応援しながら恋に落ちる。しかし夢に近づくほど、二人のすれ違いは大きくなっていく。",
    intro: "映画公開10周年の特別上映。年明けのバレンタイン企画「ふたりシート」対象作品です。",
    official: null, source: "https://eiga.com/movie/82024/",
    status: "soon", theaterStart: "2027-01-08", featured: true, weekly: false,
    formats: ["2D", "LUMINA MAX"], audio: ["字幕"], palette: ["#1a1a3a", "#f2c14e", "#e9d8f2"]
  },
  {
    id: "interstellar", title: "インターステラー", originalTitle: "Interstellar", year: 2014, release: "2014-11-22", runtime: 169,
    genres: ["SF", "ドラマ"], director: "クリストファー・ノーラン",
    cast: ["マシュー・マコノヒー", "アン・ハサウェイ", "ジェシカ・チャステイン", "マイケル・ケイン"],
    catch: "父は、娘との約束を果たすため宇宙へ。",
    synopsis: "近未来、地球は深刻な食糧危機に陥り、人類は滅亡の危機に瀕していた。元宇宙飛行士のクーパーは、人類が移住できる星を探す極秘計画に参加し、幼い娘を残して宇宙へ旅立つ。重力と時間が交錯する宇宙の果てで、彼は想像を超える真実と向き合う。",
    intro: "LUMINA MAXでのアンコール上映。ブラックホールの描写と圧倒的な音楽を最大スクリーンで。",
    official: null, source: "https://eiga.com/movie/78321/",
    status: "soon", theaterStart: "2026-12-25", featured: false, weekly: false,
    formats: ["LUMINA MAX"], audio: ["字幕"], palette: ["#090d16", "#c8d3e0", "#eef2f7"]
  },
  {
    id: "the-first-slam-dunk", title: "THE FIRST SLAM DUNK", originalTitle: "The First Slam Dunk", year: 2022, release: "2022-12-03", runtime: 124,
    genres: ["アニメーション", "ドラマ"], director: "井上雄彦",
    cast: ["仲村宗悟", "笠間淳", "神尾晋一郎", "木村昴", "三宅健太"],
    catch: "あきらめない、あの夏の試合。",
    synopsis: "沖縄で生まれ育った宮城リョータは、3歳上の兄の背中を追ってバスケットボールを始めた。高校2年生になったリョータは、湘北高校の仲間たちとともに、インターハイで高校バスケ界の頂点に立つ山王工業に挑む。その一試合に、それぞれの想いが重なっていく。",
    intro: "原作者・井上雄彦自らが監督・脚本を担当。試合の臨場感を大音響でお楽しみください。",
    official: null, source: "https://eiga.com/movie/94436/",
    status: "soon", theaterStart: "2026-12-25", featured: false, weekly: false,
    formats: ["2D", "LUMINA MAX"], audio: ["日本語"], palette: ["#1a1010", "#e2453a", "#f6eee4"]
  },
  {
    id: "top-gun-maverick", title: "トップガン マーヴェリック", originalTitle: "Top Gun: Maverick", year: 2022, release: "2022-05-27", runtime: 131,
    genres: ["アクション", "ドラマ"], director: "ジョセフ・コシンスキー",
    cast: ["トム・クルーズ", "マイルズ・テラー", "ジェニファー・コネリー", "ジョン・ハム", "ヴァル・キルマー"],
    catch: "伝説のパイロットが、教官として帰ってくる。",
    synopsis: "海軍のエリート・パイロット養成学校トップガンに、伝説のパイロット、マーヴェリックが教官として戻ってくる。若き精鋭たちに課されたのは、成功率がきわめて低い極秘任務。その中には、かつての相棒グースの息子ルースターの姿もあった。",
    intro: "実機を使った空中撮影の迫力を、年末年始のLUMINA MAX特別上映で。",
    official: null, source: "https://eiga.com/movie/91554/",
    status: "soon", theaterStart: "2027-01-01", featured: false, weekly: false,
    formats: ["LUMINA MAX", "2D"], audio: ["字幕", "吹替"], palette: ["#0f1a26", "#e9a03b", "#f1f4f7"]
  },
  {
    id: "whiplash", title: "セッション", originalTitle: "Whiplash", year: 2014, release: "2015-04-17", runtime: 107,
    genres: ["ドラマ", "音楽"], director: "デイミアン・チャゼル",
    cast: ["マイルズ・テラー", "J・K・シモンズ", "メリッサ・ブノワ", "ポール・ライザー"],
    catch: "最高のドラマーになれるなら、何を差し出す?",
    synopsis: "名門音楽学校に入学したドラマーのニーマンは、鬼教師フレッチャーにスカウトされ、彼のバンドに加わる。完璧を求めるフレッチャーの指導は常軌を逸しており、ニーマンは心身ともに追い詰められていく。二人の対立は、ステージの上で頂点を迎える。",
    intro: "ラストの演奏シーンは、劇場の音響で体感してほしい名場面です。",
    official: null, source: "https://eiga.com/movie/80985/",
    status: "soon", theaterStart: "2027-01-08", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#120d08", "#d18b2c", "#f5e7cf"]
  },
  {
    id: "american-utopia", title: "アメリカン・ユートピア", originalTitle: "David Byrne's American Utopia", year: 2020, release: "2021-05-28", runtime: 107,
    genres: ["ドキュメンタリー", "音楽"], director: "スパイク・リー",
    cast: ["デヴィッド・バーン"],
    catch: "ステージの上には、ケーブル一本ない。",
    synopsis: "元トーキング・ヘッズのデヴィッド・バーンが手がけたブロードウェイのショーを、スパイク・リー監督が映画として記録。裸足のミュージシャンたちが楽器を身につけてステージを自由に動き回り、音楽と言葉で、いまの社会と人のつながりを問いかける。",
    intro: "当館の「音で観る」特集上映作品。客席で体を揺らしながらお楽しみください。",
    official: null, source: "https://eiga.com/movie/94691/",
    status: "soon", theaterStart: "2027-01-15", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#1b1d24", "#9aa7ff", "#f0f1f7"]
  },
  {
    id: "drive-my-car", title: "ドライブ・マイ・カー", originalTitle: "Drive My Car", year: 2021, release: "2021-08-20", runtime: 179,
    genres: ["ドラマ"], director: "濱口竜介",
    cast: ["西島秀俊", "三浦透子", "霧島れいか", "岡田将生"],
    catch: "喪失を抱えた二人を、赤い車が運んでいく。",
    synopsis: "舞台俳優で演出家の家福は、妻を突然亡くした喪失を抱えたまま、2年後、演劇祭の仕事で広島へ向かう。愛車のハンドルを任されたのは、寡黙な若い女性ドライバーみさき。車中で言葉を交わすうちに、二人はそれぞれが目を背けてきた過去と向き合っていく。",
    intro: "村上春樹の短編小説をもとにした作品。第94回アカデミー賞国際長編映画賞を受賞しました。",
    official: null, source: "https://eiga.com/movie/94037/",
    status: "soon", theaterStart: "2027-01-15", featured: false, weekly: false,
    formats: ["2D"], audio: ["日本語", "日本語字幕付き"], palette: ["#2a1414", "#c8403a", "#f2e6e1"], ageLimit: "PG12"
  },

  /* ---------- 上映終了 ---------- */
  {
    id: "mission-impossible-dr", title: "ミッション:インポッシブル／デッドレコニング PART ONE", originalTitle: "Mission: Impossible - Dead Reckoning Part One", year: 2023, release: "2023-07-21", runtime: 164,
    genres: ["アクション", "サスペンス"], director: "クリストファー・マッカリー",
    cast: ["トム・クルーズ", "ヘイリー・アトウェル", "ヴィング・レイムス", "サイモン・ペッグ", "レベッカ・ファーガソン"],
    catch: "最大の敵は、見えない。",
    synopsis: "全人類を脅かす新たな兵器の鍵を手に入れるため、IMFのイーサン・ハントとチームは世界をまたにかけた任務に挑む。正体の見えない敵、そして過去からの因縁。イーサンは仲間の命と使命のどちらを選ぶのか、究極の決断を迫られる。",
    intro: "トム・クルーズ自らが挑んだバイクでの断崖ジャンプは語り草。",
    official: null, source: "https://eiga.com/movie/97229/",
    status: "ended", theaterStart: "2026-10-16", featured: false, weekly: false,
    formats: ["2D", "LUMINA MAX"], audio: ["字幕", "吹替"], palette: ["#121417", "#cf3b3b", "#eef0f2"]
  },
  {
    id: "mad-max-fury-road", title: "マッドマックス 怒りのデス・ロード", originalTitle: "Mad Max: Fury Road", year: 2015, release: "2015-06-20", runtime: 120,
    genres: ["アクション", "SF"], director: "ジョージ・ミラー",
    cast: ["トム・ハーディ", "シャーリーズ・セロン", "ニコラス・ホルト", "ヒュー・キース・バーン"],
    catch: "荒野を走れ。止まれば終わりだ。",
    synopsis: "石油も水も尽きかけた世界。独裁者が支配する砦から、女戦士フュリオサが囚われの女性たちを連れて逃亡する。捕らわれの身だった元警官のマックスは、巻き込まれるように彼女たちと行動をともにし、追っ手との壮絶なカーチェイスが砂漠を駆け抜ける。",
    intro: "爆音上映企画で上映しました。ご来場ありがとうございました。",
    official: null, source: "https://eiga.com/movie/78097/",
    status: "ended", theaterStart: "2026-10-02", featured: false, weekly: false,
    formats: ["2D", "LUMINA MAX"], audio: ["字幕"], palette: ["#2a160b", "#f0892c", "#f7e1c6"], ageLimit: "R15+"
  },
  {
    id: "get-out", title: "ゲット・アウト", originalTitle: "Get Out", year: 2017, release: "2017-10-27", runtime: 104,
    genres: ["ホラー", "サスペンス"], director: "ジョーダン・ピール",
    cast: ["ダニエル・カルーヤ", "アリソン・ウィリアムズ", "キャサリン・キーナー", "ブラッドリー・ウィットフォード"],
    catch: "恋人の実家は、何かがおかしい。",
    synopsis: "写真家のクリスは、白人の恋人ローズの実家へ週末の挨拶に出かける。歓迎ムードの家族とは裏腹に、屋敷で働く使用人たちの態度にはどこか違和感があった。翌日のパーティーで次々と不可解な出来事が起こり、クリスは恐ろしい真実へと近づいていく。",
    intro: "ハロウィン特集で上映しました。",
    official: null, source: "https://eiga.com/movie/86610/",
    status: "ended", theaterStart: "2026-10-23", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#121212", "#e6e1d6", "#e6e1d6"]
  },
  {
    id: "a-quiet-place", title: "クワイエット・プレイス", originalTitle: "A Quiet Place", year: 2018, release: "2018-09-28", runtime: 90,
    genres: ["ホラー", "SF"], director: "ジョン・クラシンスキー",
    cast: ["エミリー・ブラント", "ジョン・クラシンスキー", "ミリセント・シモンズ", "ノア・ジュプ"],
    catch: "音を立てたら、即死。",
    synopsis: "音に反応して人間を襲う「何か」によって、世界は荒廃した。生き残ったアボット一家は、手話で会話し、裸足で歩き、決して音を立てずに暮らしている。しかし妻のエヴリンは出産を間近に控えていた。静寂の中で、家族の命がけの夜が始まる。",
    intro: "ハロウィン特集で上映しました。",
    official: null, source: "https://eiga.com/movie/88476/",
    status: "ended", theaterStart: "2026-10-23", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#1a1d18", "#b5463a", "#ecebe4"]
  },
  {
    id: "midsommar", title: "ミッドサマー", originalTitle: "Midsommar", year: 2019, release: "2020-02-21", runtime: 147,
    genres: ["ホラー", "サスペンス"], director: "アリ・アスター",
    cast: ["フローレンス・ピュー", "ジャック・レイナー", "ウィリアム・ジャクソン・ハーパー", "ウィル・ポールター"],
    catch: "白夜の祝祭は、9日間続く。",
    synopsis: "家族を突然の悲劇で失ったダニーは、恋人や友人たちとともに、スウェーデンの奥地にある村の夏至祭を訪れる。太陽が沈まない明るい村で、花に彩られた祝祭が始まるが、次第に異様な儀式の数々が彼女たちの前に姿を現していく。",
    intro: "ハロウィン特集で上映しました。",
    official: null, source: "https://eiga.com/movie/91493/",
    status: "ended", theaterStart: "2026-10-23", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#f1efe0", "#6e8f4e", "#3a3a2a"], ageLimit: "R15+"
  },
  {
    id: "knives-out", title: "ナイブズ・アウト 名探偵と刃の館の秘密", originalTitle: "Knives Out", year: 2019, release: "2020-01-31", runtime: 131,
    genres: ["サスペンス", "コメディ"], director: "ライアン・ジョンソン",
    cast: ["ダニエル・クレイグ", "クリス・エヴァンス", "アナ・デ・アルマス", "ジェイミー・リー・カーティス"],
    catch: "全員が容疑者。",
    synopsis: "ベストセラー作家ハーラン・スロンビーが、85歳の誕生日パーティーの翌朝に遺体で発見される。匿名の依頼を受けた名探偵ブノワ・ブランは、莫大な遺産をめぐってそれぞれに秘密を抱える一族を、一人ずつ追及していく。",
    intro: "ミステリー特集で上映しました。",
    official: null, source: "https://eiga.com/movie/91916/",
    status: "ended", theaterStart: "2026-09-18", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#2a1d16", "#c69a5c", "#f2e8d9"]
  },
  {
    id: "hanataba", title: "花束みたいな恋をした", originalTitle: "We Made a Beautiful Bouquet", year: 2021, release: "2021-01-29", runtime: 124,
    genres: ["恋愛", "ドラマ"], director: "土井裕泰",
    cast: ["菅田将暉", "有村架純"],
    catch: "終電を逃した夜から始まった、5年間。",
    synopsis: "東京・京王線の明大前駅で終電を逃したことから出会った大学生の麦と絹。好きな本や映画、音楽がことごとく重なる二人はすぐに恋に落ち、大学卒業後もフリーターをしながら同棲を始める。しかし就職を機に、少しずつ二人の間に変化が訪れる。",
    intro: "坂元裕二によるオリジナル脚本。秋のラブストーリー特集で上映しました。",
    official: null, source: "https://eiga.com/movie/92102/",
    status: "ended", theaterStart: "2026-09-25", featured: false, weekly: false,
    formats: ["2D"], audio: ["日本語"], palette: ["#f0e6dc", "#b57a6a", "#3b2f2a"]
  },
  {
    id: "suzume", title: "すずめの戸締まり", originalTitle: "Suzume", year: 2022, release: "2022-11-11", runtime: 121,
    genres: ["アニメーション", "ファンタジー"], director: "新海誠",
    cast: ["原菜乃華", "松村北斗", "深津絵里", "染谷将太"],
    catch: "行ってきます。",
    synopsis: "九州の静かな町で暮らす17歳の鈴芽は、「扉を探している」という青年・草太に出会う。彼を追って入った山中の廃墟で古びた扉を見つけた鈴芽は、思わずそれに手を伸ばす。やがて日本各地で災いの扉が開き始め、鈴芽は扉を閉じる旅に出る。",
    intro: "秋のアニメーション特集で上映しました。",
    official: null, source: "https://eiga.com/movie/96308/",
    status: "ended", theaterStart: "2026-10-09", featured: false, weekly: false,
    formats: ["2D"], audio: ["日本語"], palette: ["#13233a", "#f2b04a", "#e9f1f8"]
  },
  {
    id: "free-solo", title: "フリーソロ", originalTitle: "Free Solo", year: 2018, release: "2019-09-06", runtime: 100,
    genres: ["ドキュメンタリー"], director: "エリザベス・チャイ・バサヒリィ／ジミー・チン",
    cast: ["アレックス・オノルド", "トミー・コールドウェル"],
    catch: "ロープなしで、高さ975メートルの岩壁へ。",
    synopsis: "ロープや安全装置を一切使わずに岩壁を登る「フリーソロ」。クライマーのアレックス・オノルドは、ヨセミテ国立公園にそびえる巨岩エル・キャピタンの単独登攀という前人未到の挑戦に挑む。撮影クルーもまた、彼の命と向き合いながらカメラを回す。",
    intro: "アカデミー賞長編ドキュメンタリー賞受賞。ドキュメンタリー特集で上映しました。",
    official: null, source: "https://eiga.com/movie/91070/",
    status: "ended", theaterStart: "2026-09-11", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#1c2430", "#d9a066", "#eef1f4"]
  },
  {
    id: "searching-for-sugar-man", title: "シュガーマン 奇跡に愛された男", originalTitle: "Searching for Sugar Man", year: 2012, release: "2013-03-16", runtime: 85,
    genres: ["ドキュメンタリー", "音楽"], director: "マリク・ベンジェルール",
    cast: ["ロドリゲス"],
    catch: "消えたミュージシャンを、探しに行く。",
    synopsis: "1970年代にアメリカでアルバムを発表したものの、まったく売れずに姿を消したミュージシャン、ロドリゲス。ところが遠く離れた南アフリカで、彼の歌は反体制の象徴として熱狂的に愛されていた。謎に包まれた彼の行方を、ファンたちが追い始める。",
    intro: "アカデミー賞長編ドキュメンタリー賞受賞。ドキュメンタリー特集で上映しました。",
    official: null, source: "https://eiga.com/movie/77463/",
    status: "ended", theaterStart: "2026-09-11", featured: false, weekly: false,
    formats: ["2D"], audio: ["字幕"], palette: ["#2b2116", "#e0b56b", "#f5ecdc"]
  }
];
