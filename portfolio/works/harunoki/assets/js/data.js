/*
 * 店舗データ
 * メニュー・ショップ商品・お知らせ・営業時間・ギャラリー・混雑の目安は、ここを書き換えるだけで更新できます。
 * 画像は images.js のキー名で指定します。
 */
window.CAFE_DATA = {
  shop: {
    name: "暮らしと珈琲 ハルノキ",
    nameEn: "HARUNOKI COFFEE",
    zip: "155-0032",
    address: "東京都世田谷区代沢5丁目（サンプル住所）",
    tel: "03-0000-0000",
    telLink: "+81300000000",
    email: "hello@harunoki-coffee.example",
    access: [
      "京王井の頭線・小田急線「下北沢駅」南西口から徒歩7分",
      "京王井の頭線「池ノ上駅」から徒歩6分",
      "駐車場はありません。近隣のコインパーキングをご利用ください",
      "ベビーカーのまま入店できます（段差なし・スロープあり）"
    ],
    // 地図の検索語。実際の住所か Google マップの店舗名に置き換えてください
    mapQuery: "東京都世田谷区代沢5丁目",
    sns: [
      { name: "Instagram", url: "https://www.instagram.com/" },
      { name: "X", url: "https://x.com/" },
      { name: "LINE", url: "https://line.me/ja/" }
    ]
  },

  /*
   * 営業時間（0=日曜 … 6=土曜）。null は定休日。
   * lastOrder は閉店の何分前か。lastReserve は予約受付の最終枠が閉店の何分前か。
   */
  hours: {
    weekly: {
      0: { open: "08:00", close: "20:00" },
      1: { open: "08:00", close: "19:00" },
      2: null,
      3: { open: "08:00", close: "19:00" },
      4: { open: "08:00", close: "19:00" },
      5: { open: "08:00", close: "20:00" },
      6: { open: "08:00", close: "20:00" }
    },
    lastOrderMinutes: 30,
    lastReserveMinutes: 90,
    morningUntil: "11:00",
    // 臨時休業・特別営業（YYYY-MM-DD）
    special: {
      "2026-12-24": { open: "08:00", close: "21:00", note: "クリスマスイブは21時まで営業" },
      "2026-12-30": null,
      "2026-12-31": null,
      "2027-01-01": null,
      "2027-01-02": null,
      "2027-01-03": null,
      "2027-01-04": { open: "10:00", close: "18:00", note: "新年初日は短縮営業" }
    }
  },

  menuCategories: [
    { id: "all", label: "すべて" },
    { id: "coffee", label: "コーヒー" },
    { id: "espresso", label: "エスプレッソ" },
    { id: "tea", label: "ティー" },
    { id: "soft", label: "ソフトドリンク" },
    { id: "food", label: "フード" },
    { id: "sweets", label: "スイーツ" },
    { id: "seasonal", label: "季節限定" }
  ],

  /*
   * メニュー
   * img: images.js のキー（null なら写真なしの札で表示）
   * temp: "hot" / "ice" / "both"　rec: おすすめ　decaf: カフェインレス
   */
  menu: [
    /* コーヒー */
    { id: "harunoki-blend", cat: "coffee", name: "ハルノキブレンド", en: "Harunoki Blend", price: 580, img: "pourOver", rec: true, takeout: true, temp: "both",
      desc: "ブラジルとグアテマラを中深煎りで。毎日飲んでも重たくない、店の定番です。",
      detail: "一杯ずつハンドドリップで淹れます。ナッツとミルクチョコレートのような甘み、すっきりした後味。", allergens: [] },
    { id: "yofuke-blend", cat: "coffee", name: "深煎りブレンド「夜更け」", en: "Yofuke Dark Blend", price: 620, img: "yofukeBlend", takeout: true, temp: "both",
      desc: "インドネシアとコロンビアの深煎り。ビターチョコとスモーキーな余韻。",
      detail: "ミルクとの相性がよく、カフェオレのベースにも使っています。", allergens: [] },
    { id: "ethiopia", cat: "coffee", name: "エチオピア イルガチェフェ", en: "Ethiopia Yirgacheffe", price: 720, img: "beansBowl", takeout: true, temp: "both",
      desc: "浅煎りのシングルオリジン。ジャスミンとレモンの香り。",
      detail: "ウォッシュト精製。冷めるにつれて紅茶のような甘さが出てきます。", allergens: [] },
    { id: "guatemala", cat: "coffee", name: "グアテマラ ウエウエテナンゴ", en: "Guatemala Huehuetenango", price: 680, img: "beansBoard", takeout: true, temp: "both",
      desc: "中深煎り。黒糖とオレンジのような甘さとコク。",
      detail: "標高1,700m以上の農園から。カフェオレにも変更できます（+¥80）。", allergens: [] },
    { id: "colombia", cat: "coffee", name: "コロンビア ウィラ", en: "Colombia Huila", price: 700, img: "colombiaCup", takeout: true, temp: "both",
      desc: "中煎り。赤りんごのような酸味とキャラメルの甘さ。",
      detail: "酸味と甘さのバランスがよく、浅煎りが初めての方にもおすすめです。", allergens: [] },
    { id: "kenya", cat: "coffee", name: "ケニア ニエリ", en: "Kenya Nyeri", price: 780, img: "kenyaPour", takeout: true, temp: "hot",
      desc: "浅煎り。カシスやトマトのような、はっきりした果実味。",
      detail: "個性の強い一杯。少し冷ましてから飲むと甘さがよくわかります。", allergens: [] },
    { id: "cold-brew", cat: "coffee", name: "水出しコールドブリュー", en: "Cold Brew", price: 620, img: "espressoGlass", takeout: true, temp: "ice",
      desc: "12時間かけて抽出。苦みが穏やかで、口当たりがやわらか。",
      detail: "なくなり次第終了です。ミルク追加は無料。", allergens: [] },
    { id: "cafe-au-lait", cat: "coffee", name: "カフェオレ", en: "Café au Lait", price: 640, img: "cafeAuLait", takeout: true, temp: "both",
      desc: "深煎りのドリップと、温めた牛乳を半分ずつ。",
      detail: "オーツミルク・ソイミルクに変更できます（+¥60）。", allergens: ["乳"] },
    { id: "decaf", cat: "coffee", name: "デカフェ コロンビア", en: "Decaf Colombia", price: 650, img: "decafCup", takeout: true, temp: "both", decaf: true,
      desc: "カフェインを97%以上取り除いた豆。夜や妊娠中の方にも。",
      detail: "マウンテンウォーター製法。デカフェとは思えない甘さとコクがあります。", allergens: [] },

    /* エスプレッソ */
    { id: "espresso", cat: "espresso", name: "エスプレッソ", en: "Espresso", price: 450, img: "espresso", takeout: false, temp: "hot",
      desc: "季節ごとに変わるエスプレッソブレンドをダブルで。",
      detail: "現在は「冬のブレンド」。カカオとドライフルーツの余韻。", allergens: [] },
    { id: "macchiato", cat: "espresso", name: "マキアート", en: "Macchiato", price: 500, img: "macchiato", takeout: false, temp: "hot",
      desc: "エスプレッソに、ミルクフォームをひとさじ。",
      detail: "エスプレッソの香りをいちばん感じられるミルクドリンクです。", allergens: ["乳"] },
    { id: "cappuccino", cat: "espresso", name: "カプチーノ", en: "Cappuccino", price: 600, img: "cappuccino", rec: true, takeout: true, temp: "hot",
      desc: "きめ細かいミルクフォームで、エスプレッソの甘さを引き立てます。",
      detail: "オーツミルク・ソイミルクに変更できます（+¥60）。", allergens: ["乳"] },
    { id: "cafe-latte", cat: "espresso", name: "カフェラテ", en: "Café Latte", price: 620, img: "cafeLatte", takeout: true, temp: "hot",
      desc: "ミルク多めでまろやか。朝の一杯に。",
      detail: "オーツミルク・ソイミルクに変更できます（+¥60）。", allergens: ["乳"] },
    { id: "iced-latte", cat: "espresso", name: "アイスカフェラテ", en: "Iced Latte", price: 650, img: "icedLatte", takeout: true, temp: "ice",
      desc: "氷が溶けても薄まりにくいよう、ダブルショットで。",
      detail: "ガムシロップは別添えです。", allergens: ["乳"] },
    { id: "flat-white", cat: "espresso", name: "フラットホワイト", en: "Flat White", price: 640, img: "flatWhite", takeout: true, temp: "hot",
      desc: "リストレットに薄いミルクの層。ラテより濃く、カプチーノよりなめらか。",
      detail: "コーヒーの味をしっかり感じたい方に。", allergens: ["乳"] },
    { id: "mocha", cat: "espresso", name: "カフェモカ", en: "Café Mocha", price: 680, img: "mocha", takeout: true, temp: "both",
      desc: "自家製チョコレートソースとエスプレッソ、ミルク。",
      detail: "カカオ70%のチョコレートで甘さ控えめに仕上げています。", allergens: ["乳"] },
    { id: "caramel-latte", cat: "espresso", name: "キャラメルラテ", en: "Caramel Latte", price: 680, img: "caramelLatte", takeout: true, temp: "both",
      desc: "焦がしたキャラメルのほろ苦さが、ミルクとよく合います。",
      detail: "キャラメルソースは店で炊いています。", allergens: ["乳"] },
    { id: "affogato", cat: "espresso", name: "アフォガート", en: "Affogato", price: 720, img: "affogato", takeout: false, temp: "hot",
      desc: "バニラアイスに、淹れたてのエスプレッソをかけて。",
      detail: "食後のデザート代わりにどうぞ。", allergens: ["乳", "卵"] },

    /* ティー */
    { id: "darjeeling", cat: "tea", name: "ダージリン ファーストフラッシュ", en: "Darjeeling First Flush", price: 700, img: "teaPot", takeout: false, temp: "hot",
      desc: "ポットでご提供。2杯分たっぷりお楽しみいただけます。",
      detail: "若葉のような爽やかな香り。お湯の差し替え1回無料。", allergens: [] },
    { id: "earl-grey", cat: "tea", name: "アールグレイ", en: "Earl Grey", price: 650, img: "earlGrey", takeout: true, temp: "both",
      desc: "ベルガモットの香りがやさしいセイロンベース。",
      detail: "ミルクティーにもできます（+¥50）。", allergens: [] },
    { id: "oolong", cat: "tea", name: "台湾 凍頂烏龍茶", en: "Dong Ding Oolong", price: 720, img: "oolongTea", takeout: false, temp: "hot",
      desc: "焙煎の香ばしさと、花のような甘い香り。",
      detail: "3煎目まで味の変化をお楽しみください。", allergens: [] },
    { id: "matcha-latte", cat: "tea", name: "抹茶ラテ", en: "Matcha Latte", price: 680, img: "matchaLatte", rec: true, takeout: true, temp: "both",
      desc: "京都・宇治の抹茶を点ててから、ミルクと合わせます。",
      detail: "甘さ控えめ。はちみつを追加できます（+¥50）。", allergens: ["乳"] },
    { id: "hojicha-latte", cat: "tea", name: "ほうじ茶ラテ", en: "Hojicha Latte", price: 650, img: "hojichaLatte", takeout: true, temp: "both",
      desc: "香ばしいほうじ茶を濃いめに煮出して。",
      detail: "カフェインが少なめで、夕方にも飲みやすい一杯です。", allergens: ["乳"] },
    { id: "chai-latte", cat: "tea", name: "チャイラテ", en: "Chai Latte", price: 680, img: "chaiLatte", takeout: true, temp: "both",
      desc: "シナモン、カルダモン、生姜を煮出した自家製チャイ。",
      detail: "ほんのり甘く、体が温まります。", allergens: ["乳"] },
    { id: "rooibos", cat: "tea", name: "ルイボスティー", en: "Rooibos", price: 600, img: "rooibos", takeout: true, temp: "both", decaf: true,
      desc: "ノンカフェイン。ほんのり甘く、くせのない味わい。",
      detail: "お子さまや妊娠中の方にもどうぞ。", allergens: [] },
    { id: "herb-tea", cat: "tea", name: "カモミールブレンド", en: "Chamomile Blend", price: 650, img: "chamomile", takeout: false, temp: "hot", decaf: true,
      desc: "カモミールとレモングラス、ミント。ノンカフェイン。",
      detail: "ポットでご提供します。", allergens: [] },

    /* ソフトドリンク */
    { id: "lemonade", cat: "soft", name: "自家製レモネード", en: "Homemade Lemonade", price: 600, img: "lemonade", takeout: true, temp: "both", decaf: true,
      desc: "国産レモンを皮ごと漬けたシロップで。",
      detail: "ホットにもできます。お子さまにも人気です。", allergens: [] },
    { id: "honey-lemon-soda", cat: "soft", name: "はちみつレモンソーダ", en: "Honey Lemon Soda", price: 620, img: "lemonSoda", takeout: true, temp: "ice", decaf: true,
      desc: "はちみつのやさしい甘さに、強めの炭酸を合わせました。",
      detail: "1歳未満のお子さまには、はちみつを含むためご提供できません。", allergens: [] },
    { id: "ginger-ale", cat: "soft", name: "自家製ジンジャーエール", en: "Ginger Ale", price: 620, img: "gingerAle", takeout: true, temp: "ice", decaf: true,
      desc: "高知県産の生姜とスパイスを煮詰めたシロップ。辛口です。",
      detail: "甘口にもできます。お申しつけください。", allergens: [] },
    { id: "apple-juice", cat: "soft", name: "りんごジュース", en: "Apple Juice", price: 580, img: "appleJuice", takeout: true, temp: "ice", decaf: true,
      desc: "青森県産のストレート果汁。",
      detail: "季節によって品種が変わります。", allergens: ["りんご"] },
    { id: "hot-chocolate", cat: "soft", name: "ホットチョコレート", en: "Hot Chocolate", price: 650, img: "hotChocolate", takeout: true, temp: "hot",
      desc: "カカオ70%のチョコレートを溶かして、ミルクで割りました。",
      detail: "マシュマロをのせられます（+¥50）。", allergens: ["乳"] },
    { id: "kids-milk", cat: "soft", name: "キッズミルク", en: "Kids Milk", price: 350, img: "kidsMilk", takeout: false, temp: "both", decaf: true,
      desc: "小学生までのお子さま向け。ホットは人肌程度にします。",
      detail: "はちみつは入れていません。", allergens: ["乳"] },

    /* フード */
    { id: "morning-plate", cat: "food", name: "モーニングプレート", en: "Morning Plate", price: 1100, img: "breakfast", rec: true, takeout: false, note: "〜11:00",
      desc: "サワードウトースト、スクランブルエッグ、焼き野菜。ドリンク付き。",
      detail: "開店から11:00まで。ドリンクはブレンド・カフェラテ・紅茶から選べます。", allergens: ["小麦", "卵", "乳"] },
    { id: "quiche-plate", cat: "food", name: "キッシュプレート", en: "Quiche Plate", price: 1180, img: "quiche", takeout: false,
      desc: "季節野菜のキッシュに、サラダとスープを添えて。",
      detail: "キッシュは毎朝焼いています。テイクアウトはキッシュのみ（¥620）。", allergens: ["小麦", "卵", "乳"] },
    { id: "keema-curry", cat: "food", name: "ひよこ豆のキーマカレー", en: "Keema Curry", price: 1200, img: "curry", takeout: false, note: "11:30〜14:30",
      desc: "鶏ひき肉とひよこ豆、9種類のスパイス。雑穀ごはん付き。",
      detail: "ランチタイムのみ。辛さは控えめです。", allergens: ["小麦", "乳"] },
    { id: "soup-bread", cat: "food", name: "季節のスープとパン", en: "Soup & Bread", price: 950, img: "soupBread", takeout: false,
      desc: "いまは、かぼちゃのポタージュ。近所のベーカリーのパン付き。",
      detail: "スープは季節で変わります。", allergens: ["小麦", "乳"] },
    { id: "tomato-sandwich", cat: "food", name: "トマトとモッツァレラのサンドイッチ", en: "Tomato & Mozzarella", price: 980, img: "sandwich", takeout: true, veg: true,
      desc: "完熟トマト、モッツァレラ、バジル。ベジタリアン対応。",
      detail: "小さなサラダ付き。テイクアウトは紙包みでお渡しします。", allergens: ["小麦", "乳"] },
    { id: "ham-croissant", cat: "food", name: "ハムとトマトのクロワッサンサンド", en: "Ham Croissant", price: 980, img: "croissantHam", rec: true, takeout: true,
      desc: "ロースハム、トマト、ベビーリーフ。粒マスタードを少し。",
      detail: "店でいちばん出るサンドイッチです。", allergens: ["小麦", "卵", "乳"] },
    { id: "salmon-croissant", cat: "food", name: "スモークサーモンのクロワッサンサンド", en: "Salmon Croissant", price: 1150, img: "croissantSandwich", takeout: true,
      desc: "サーモン、半熟卵、ディルのクリームチーズ。",
      detail: "クロワッサンは近所のベーカリーから毎朝届きます。", allergens: ["小麦", "卵", "乳"] },
    { id: "granola", cat: "food", name: "グラノーラとヨーグルト", en: "Granola & Yogurt", price: 780, img: "granola", takeout: false, veg: true,
      desc: "自家製グラノーラ、水切りヨーグルト、季節の果物。",
      detail: "グラノーラは店頭で袋売りもしています。", allergens: ["小麦", "乳", "くるみ"] },
    { id: "croissant-honey", cat: "food", name: "クロワッサンとはちみつバター", en: "Croissant & Honey Butter", price: 480, img: "croissantHoney", takeout: true,
      desc: "温め直したクロワッサンに、はちみつバターを添えて。",
      detail: "コーヒーと一緒に軽い朝食に。", allergens: ["小麦", "乳"] },

    /* スイーツ */
    { id: "french-toast", cat: "sweets", name: "季節のフレンチトースト", en: "French Toast", price: 1050, img: "frenchToast", rec: true, takeout: false,
      desc: "ひと晩漬け込んで焼き上げます。季節の果物とバニラアイス添え。",
      detail: "焼き上がりまで15分ほどいただきます。", allergens: ["小麦", "卵", "乳"] },
    { id: "pancakes", cat: "sweets", name: "厚焼きパンケーキ", en: "Pancakes", price: 1150, img: "pancakes", takeout: false,
      desc: "3段重ねに、ベリーとメープルシロップ。",
      detail: "注文を受けてから焼くので、20分ほどいただきます。", allergens: ["小麦", "卵", "乳"] },
    { id: "strawberry-cake", cat: "sweets", name: "いちごのショートケーキ", en: "Strawberry Shortcake", price: 620, img: "strawberryCake", takeout: true,
      desc: "軽いスポンジと、甘さ控えめの生クリーム。",
      detail: "12月〜4月のみ。数量限定です。", allergens: ["小麦", "卵", "乳"] },
    { id: "gateau-chocolat", cat: "sweets", name: "ガトーショコラ", en: "Gâteau au Chocolat", price: 580, img: "chocolateCake", takeout: true,
      desc: "カカオ70%のチョコレートで、しっとり濃厚に。",
      detail: "深煎りのブレンドやエスプレッソとよく合います。", allergens: ["小麦", "卵", "乳"] },
    { id: "cheesecake", cat: "sweets", name: "ベイクドチーズケーキ", en: "Baked Cheesecake", price: 580, img: "cheesecake", takeout: true,
      desc: "クリームチーズをたっぷり。底は全粒粉のクッキー生地。",
      detail: "浅煎りのコーヒーと合わせると、酸味が引き立ちます。", allergens: ["小麦", "卵", "乳"] },
    { id: "cinnamon-roll", cat: "sweets", name: "シナモンロール", en: "Cinnamon Roll", price: 480, img: "cinnamonRoll", takeout: true,
      desc: "カルダモンを効かせた北欧風の生地に、クリームチーズのアイシング。",
      detail: "土日は昼過ぎに売り切れることがあります。", allergens: ["小麦", "卵", "乳"] },
    { id: "scone", cat: "sweets", name: "スコーン（2個）", en: "Scones", price: 600, img: "scone", takeout: true,
      desc: "プレーンと紅茶。クロテッドクリームとジャムを添えて。",
      detail: "テイクアウトは1個¥260から。", allergens: ["小麦", "卵", "乳"] },
    { id: "almond-croissant", cat: "sweets", name: "アーモンドクロワッサン", en: "Almond Croissant", price: 520, img: "almondCroissant", takeout: true,
      desc: "アーモンドクリームを詰めて、もう一度焼き上げました。",
      detail: "週末は午前中で売り切れることがあります。", allergens: ["小麦", "卵", "乳", "アーモンド"] },
    { id: "purin", cat: "sweets", name: "昔ながらの固めプリン", en: "Custard Pudding", price: 520, img: "purin", takeout: true,
      desc: "卵の味がしっかりする、固めの蒸しプリン。ほろ苦いカラメル。",
      detail: "深煎りの「夜更け」と合わせるのがおすすめです。", allergens: ["卵", "乳"] },
    { id: "banana-bread", cat: "sweets", name: "バナナブレッド", en: "Banana Bread", price: 450, img: "bananaBread", takeout: true,
      desc: "完熟バナナとくるみ。軽くトーストしてお出しします。",
      detail: "バターをのせられます（+¥50）。", allergens: ["小麦", "卵", "乳", "くるみ", "バナナ"] },
    { id: "cake-of-the-day", cat: "sweets", name: "本日のケーキ", en: "Cake of the Day", price: 550, img: "cakeTea", takeout: true,
      desc: "日替わりの焼き菓子。内容はスタッフにおたずねください。",
      detail: "ドリンクとのセットで ¥100 引き。", allergens: ["小麦", "卵", "乳"] },

    /* 季節限定 */
    { id: "holiday-latte", cat: "seasonal", name: "ホリデースパイスラテ", en: "Holiday Spice Latte", price: 720, img: "holidayIced", rec: true, takeout: true, seasonal: true, temp: "both", note: "12/29まで",
      desc: "シナモン、カルダモン、黒糖。ホットとアイスから選べます。",
      detail: "2026年12月1日〜12月29日の期間限定です。", allergens: ["乳"] },
    { id: "pecan-tart", cat: "seasonal", name: "ペカンナッツとメープルのタルト", en: "Pecan Maple Tart", price: 650, img: "pecanTart", takeout: true, seasonal: true,
      desc: "香ばしいペカンナッツに、メープルのキャラメルを絡めて。",
      detail: "冬のあいだの限定ケーキです。", allergens: ["小麦", "卵", "乳", "くるみ"] },
    { id: "holiday-set", cat: "seasonal", name: "冬のケーキセット", en: "Winter Cake Set", price: 1100, img: "cakeShowcase", takeout: false, seasonal: true,
      desc: "ショーケースから好きなケーキを1つと、お好きなドリンク。",
      detail: "¥720以下のドリンクが対象です。それ以上は差額をいただきます。", allergens: ["小麦", "卵", "乳"] },
    { id: "yuzu-soda", cat: "seasonal", name: "柚子と蜂蜜のホットソーダ", en: "Hot Yuzu Soda", price: 650, img: "yuzu", takeout: true, seasonal: true, temp: "hot", decaf: true,
      desc: "高知県産の柚子を皮ごと漬けて。お湯割りでほっとする甘さ。",
      detail: "冬季限定。アイスにもできます。", allergens: [] }
  ],

  // アレルギーの絞り込みで「除く」を選べる項目
  allergenFilters: ["小麦", "卵", "乳", "ナッツ類"],

  newsCategories: [
    { id: "all", label: "すべて" },
    { id: "new", label: "新商品" },
    { id: "seasonal", label: "季節限定" },
    { id: "event", label: "イベント" },
    { id: "schedule", label: "営業日" }
  ],

  news: [
    { id: "n7", date: "2026-12-07", cat: "new", title: "豆と道具のオンラインショップを始めました",
      body: ["店で焙煎した7種類の豆と、店で使っているドリッパーやケトルを、サイトから注文できるようになりました。", "5,000円以上で送料無料。店頭受け取りなら送料はかかりません。", "どの豆にするか迷ったら、「4つの質問で、好みの豆を。」の診断をお試しください。"] },
    { id: "n6", date: "2026-12-05", cat: "schedule", title: "年末年始の営業について",
      body: ["12月30日（水）から1月3日（日）までお休みをいただきます。", "12月24日（木）は21時まで営業します。1月4日（月）は10時〜18時の短縮営業です。", "年内最後の豆のご注文は、12月28日（月）までにお願いします。"] },
    { id: "n5", date: "2026-12-01", cat: "seasonal", title: "冬の限定メニューが始まりました",
      body: ["ホリデースパイスラテ、ペカンナッツとメープルのタルト、冬のケーキセットをご用意しました。", "ホリデースパイスラテは12月29日までの提供です。"] },
    { id: "n4", date: "2026-11-20", cat: "event", title: "12/13（日）ハンドドリップ教室を開きます",
      body: ["自宅でおいしく淹れるための、器具の選び方と淹れ方の基本をお伝えします。", "時間：12月13日（日）17:00〜18:30（閉店後の店内）", "定員：6名／参加費：¥3,500（お好きな豆100g付き）", "ご予約は店頭か、このサイトのお問い合わせフォームから「イベント参加」を選んでお送りください。"] },
    { id: "n3", date: "2026-11-10", cat: "new", title: "エチオピア イルガチェフェの新豆が入りました",
      body: ["今年の新豆が入荷しました。浅煎りで、ジャスミンとレモンの香りがはっきり感じられます。", "店内でのハンドドリップのほか、豆売り（100g ¥1,300）も始めています。"] },
    { id: "n2", date: "2026-10-25", cat: "schedule", title: "11月の臨時休業日",
      body: ["11月18日（水）は設備点検のため臨時休業します。", "ご迷惑をおかけしますが、よろしくお願いいたします。"] },
    { id: "n1", date: "2026-10-01", cat: "new", title: "オーツミルクを選べるようになりました",
      body: ["エスプレッソを使ったドリンクで、オーツミルク・ソイミルクを選べるようになりました（+¥60）。", "乳製品を控えている方もどうぞ。"] }
  ],

  galleryCategories: [
    { id: "all", label: "すべて" },
    { id: "interior", label: "店内・外観" },
    { id: "product", label: "メニュー" },
    { id: "goods", label: "豆と道具" }
  ],

  gallery: [
    { img: "heroSeats", cat: "interior", caption: "格子窓の下のテーブル席" },
    { img: "cappuccino", cat: "product", caption: "カプチーノ" },
    { img: "exterior", cat: "interior", caption: "入口の引き戸" },
    { img: "interiorShowcase", cat: "interior", caption: "焼き菓子のショーケース" },
    { img: "croissantHam", cat: "product", caption: "ハムとトマトのクロワッサンサンド" },
    { img: "goodsDripper", cat: "goods", caption: "オリジナルのドリッパー" },
    { img: "interiorWindow", cat: "interior", caption: "窓ぎわの席" },
    { img: "frenchToast", cat: "product", caption: "季節のフレンチトースト" },
    { img: "interiorCounter", cat: "interior", caption: "カウンター" },
    { img: "goodsBeansOpen", cat: "goods", caption: "焙煎したての豆" },
    { img: "cinnamonRoll", cat: "product", caption: "シナモンロール" },
    { img: "pourOver", cat: "product", caption: "ハンドドリップ" },
    { img: "goodsKettle", cat: "goods", caption: "細口ケトル" },
    { img: "matchaLatte", cat: "product", caption: "抹茶ラテ" }
  ],

  /*
   * オンラインショップ
   * profile は 1〜5 の5段階（acidity 酸味 / sweetness 甘み / bitterness 苦味 / body コク / aroma 香り）
   * roast は 1（浅煎り）〜5（深煎り）
   */
  shopCategories: [
    { id: "all", label: "すべて" },
    { id: "beans", label: "コーヒー豆" },
    { id: "drip", label: "ドリップバッグ" },
    { id: "tools", label: "器具" },
    { id: "gift", label: "ギフト・セット" }
  ],
  grindOptions: ["豆のまま", "粗挽き（フレンチプレス）", "中挽き（コーヒーメーカー）", "中細挽き（ハンドドリップ）", "細挽き（エスプレッソ）"],
  shipping: { fee: 800, freeOver: 5000 },

  products: [
    { id: "b-harunoki", cat: "beans", name: "ハルノキブレンド", origin: "ブラジル・グアテマラ", roast: 3, img: "goodsBagKraft", badge: "定番",
      notes: ["ナッツ", "ミルクチョコ", "キャラメル"], profile: { acidity: 2, sweetness: 4, bitterness: 3, body: 3, aroma: 3 },
      variants: [{ label: "100g", price: 1100 }, { label: "200g", price: 2000 }, { label: "500g", price: 4600 }],
      desc: "店でいちばん飲まれている中深煎り。ブラックでもミルクを入れても、毎日飽きずに飲めます。", menuId: "harunoki-blend" },
    { id: "b-yofuke", cat: "beans", name: "深煎りブレンド「夜更け」", origin: "インドネシア・コロンビア", roast: 5, img: "goodsBagKraft",
      notes: ["ビターチョコ", "黒糖", "スモーキー"], profile: { acidity: 1, sweetness: 3, bitterness: 5, body: 5, aroma: 3 },
      variants: [{ label: "100g", price: 1100 }, { label: "200g", price: 2000 }, { label: "500g", price: 4600 }],
      desc: "しっかりした苦味とコク。カフェオレや、甘いお菓子と合わせるのに向いています。", menuId: "yofuke-blend" },
    { id: "b-ethiopia", cat: "beans", name: "エチオピア イルガチェフェ", origin: "エチオピア／ウォッシュト", roast: 1, img: "goodsBagWhite", badge: "新豆",
      notes: ["ジャスミン", "レモン", "紅茶"], profile: { acidity: 5, sweetness: 3, bitterness: 1, body: 2, aroma: 5 },
      variants: [{ label: "100g", price: 1300 }, { label: "200g", price: 2400 }],
      desc: "花のような香りと、明るい酸味。冷めるにつれて甘さが出てきます。", menuId: "ethiopia" },
    { id: "b-kenya", cat: "beans", name: "ケニア ニエリ", origin: "ケニア／ウォッシュト", roast: 1, img: "goodsBagWhite",
      notes: ["カシス", "グレープフルーツ", "ハーブ"], profile: { acidity: 5, sweetness: 4, bitterness: 2, body: 3, aroma: 4 },
      variants: [{ label: "100g", price: 1500 }, { label: "200g", price: 2800 }],
      desc: "はっきりした果実味。浅煎りの面白さがいちばん伝わる豆です。", menuId: "kenya" },
    { id: "b-colombia", cat: "beans", name: "コロンビア ウィラ", origin: "コロンビア／ウォッシュト", roast: 2, img: "goodsBeansOpen",
      notes: ["赤りんご", "キャラメル", "はちみつ"], profile: { acidity: 3, sweetness: 4, bitterness: 2, body: 3, aroma: 3 },
      variants: [{ label: "100g", price: 1200 }, { label: "200g", price: 2200 }, { label: "500g", price: 5200 }],
      desc: "酸味と甘さのバランスがよい中煎り。浅煎りが初めての方に。", menuId: "colombia" },
    { id: "b-guatemala", cat: "beans", name: "グアテマラ ウエウエテナンゴ", origin: "グアテマラ／ウォッシュト", roast: 4, img: "goodsBeansOpen",
      notes: ["黒糖", "オレンジ", "カカオ"], profile: { acidity: 2, sweetness: 4, bitterness: 4, body: 4, aroma: 3 },
      variants: [{ label: "100g", price: 1200 }, { label: "200g", price: 2200 }, { label: "500g", price: 5200 }],
      desc: "甘さとコクがしっかり。ミルクにも負けない中深煎り。", menuId: "guatemala" },
    { id: "b-decaf", cat: "beans", name: "デカフェ コロンビア", origin: "コロンビア／マウンテンウォーター", roast: 3, img: "goodsBagKraft", decaf: true,
      notes: ["ミルクチョコ", "ナッツ", "やさしい甘さ"], profile: { acidity: 2, sweetness: 4, bitterness: 2, body: 3, aroma: 2 },
      variants: [{ label: "100g", price: 1300 }, { label: "200g", price: 2400 }],
      desc: "カフェインを97%以上取り除いた豆。夜や妊娠中の方にも。", menuId: "decaf" },

    { id: "d-5", cat: "drip", name: "ドリップバッグ 5個セット", img: "goodsDripBag", badge: "人気",
      variants: [{ label: "ハルノキブレンド", price: 1200 }, { label: "3種アソート", price: 1300 }],
      desc: "カップにかけてお湯を注ぐだけ。1袋12g入りで、職場や旅先でも店の味に近く淹れられます。" },
    { id: "d-10", cat: "drip", name: "ドリップバッグ 10個セット", img: "goodsDripBag",
      variants: [{ label: "ハルノキブレンド", price: 2300 }, { label: "3種アソート", price: 2500 }],
      desc: "まとめ買い用。賞味期限は焙煎から3か月です。" },

    { id: "t-dripper", cat: "tools", name: "波佐見焼のドリッパー", img: "goodsDripper",
      variants: [{ label: "白", price: 3300 }, { label: "生成り", price: 3300 }],
      desc: "店で使っているのと同じ形。1〜4杯用。リブが細かく、お湯がゆっくり落ちます。" },
    { id: "t-kettle", cat: "tools", name: "細口ケトル 0.6L", img: "goodsKettle",
      variants: [{ label: "ホワイト", price: 5800 }, { label: "ブラック", price: 5800 }],
      desc: "注ぎ口が細く、お湯の量を調整しやすいケトル。直火・IH対応。" },
    { id: "t-grinder", cat: "tools", name: "手挽きコーヒーミル", img: "goodsGrinder",
      variants: [{ label: "標準", price: 8800 }],
      desc: "セラミック刃で、粗挽きから細挽きまで調整できます。1杯分を1分ほどで挽けます。" },
    { id: "t-server", cat: "tools", name: "耐熱ガラスのサーバー 600ml", img: "goodsServer",
      variants: [{ label: "標準", price: 2750 }],
      desc: "目盛り付き。電子レンジで温め直しもできます。" },
    { id: "t-mug", cat: "tools", name: "波佐見焼のマグ", img: "goodsMug",
      variants: [{ label: "白", price: 2640 }, { label: "灰釉", price: 2860 }],
      desc: "店で使っているマグ。口当たりの薄い縁で、香りが立ちやすい形です。" },
    { id: "t-filter", cat: "tools", name: "ペーパーフィルター 100枚", img: "goodsFilter",
      variants: [{ label: "1〜4杯用", price: 440 }],
      desc: "波佐見焼のドリッパーに合う円すい形。無漂白。" },

    { id: "g-gift", cat: "gift", name: "ギフトボックス", img: "goodsBagWhite", badge: "包装無料",
      variants: [{ label: "豆100g×2種", price: 2800 }, { label: "豆100g×2種＋ドリップバッグ5個", price: 4200 }],
      desc: "好きな豆を2種選べます（備考欄にご記入ください）。のし・メッセージカード無料。" },
    { id: "g-starter", cat: "gift", name: "はじめてのハンドドリップセット", img: "goodsDripper",
      variants: [{ label: "標準", price: 7600 }],
      desc: "ドリッパー、ガラスサーバー、フィルター100枚、ハルノキブレンド100g。これだけで始められます。" }
  ],

  /*
   * コーヒー診断：各選択肢の点数を豆の profile と照らし合わせて、近い豆をおすすめします。
   */
  quiz: [
    { q: "好きな味わいは？", options: [
      { label: "果物のような酸味", hint: "レモン、ベリー、紅茶のような軽さ", w: { acidity: 2, aroma: 1 } },
      { label: "チョコのような甘さ", hint: "まろやかで、苦すぎない", w: { sweetness: 2, body: 1 } },
      { label: "しっかりした苦味", hint: "濃くて、ガツンとくる", w: { bitterness: 2, body: 2 } } ] },
    { q: "ふだんの飲み方は？", options: [
      { label: "ブラック", hint: "豆の味をそのまま", w: { aroma: 1 } },
      { label: "ミルクを入れる", hint: "カフェオレやラテが好き", w: { body: 2, bitterness: 1 } },
      { label: "日によって変える", hint: "どちらも楽しみたい", w: { sweetness: 1 } } ] },
    { q: "いつ飲むことが多い？", options: [
      { label: "朝、目覚めに", hint: "", w: { acidity: 1, bitterness: 1 } },
      { label: "午後、お菓子と", hint: "", w: { sweetness: 1, body: 1 } },
      { label: "夜、ゆっくり", hint: "カフェインは控えめがいい", w: { decaf: 3 } } ] },
    { q: "惹かれる香りは？", options: [
      { label: "花や紅茶", hint: "", w: { aroma: 2, acidity: 1 } },
      { label: "ナッツやカカオ", hint: "", w: { sweetness: 1, body: 1 } },
      { label: "香ばしい、スモーキー", hint: "", w: { bitterness: 2 } } ] }
  ],

  /* おうちで淹れる：濃さごとの「豆1gに対するお湯の量」 */
  brew: {
    cupMl: 150,
    strengths: [
      { id: "light", label: "すっきり", ratio: 17 },
      { id: "regular", label: "ふつう", ratio: 15 },
      { id: "strong", label: "濃いめ", ratio: 13 }
    ],
    // 焙煎度ごとのお湯の温度と挽き目
    roastGuide: { 1: { temp: 93, grind: "中細挽き" }, 2: { temp: 91, grind: "中細挽き" }, 3: { temp: 88, grind: "中挽き" }, 4: { temp: 86, grind: "中挽き" }, 5: { temp: 83, grind: "中粗挽き" } }
  },

  /*
   * 混雑の目安（過去の来店傾向から作った目安。0〜100）
   * 曜日ごとに開店時刻からの1時間ごとの値。火曜は定休日。
   */
  crowd: {
    0: [40, 70, 85, 95, 90, 70, 75, 80, 65, 50, 35, 20],
    1: [55, 45, 30, 45, 70, 40, 35, 40, 35, 25, 15],
    3: [55, 40, 30, 45, 75, 40, 35, 40, 35, 25, 15],
    4: [60, 45, 30, 45, 70, 45, 40, 45, 40, 30, 20],
    5: [60, 45, 35, 50, 75, 50, 50, 60, 55, 45, 35, 25],
    6: [45, 75, 90, 95, 90, 80, 80, 85, 70, 55, 40, 25]
  }
};
