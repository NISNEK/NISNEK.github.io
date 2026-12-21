/*
 * コンセッション（フード・ドリンク）メニュー
 * 価格はすべて税込・デモ用です。
 * sizes: サイズ別価格（なければ単一価格 price）
 * options: 味などの選択肢（追加料金 add）
 */
window.LUMINA = window.LUMINA || {};
window.LUMINA.food = {
  categories: [
    { id: "popcorn", label: "ポップコーン" },
    { id: "drink", label: "ドリンク" },
    { id: "hotdog", label: "ホットドッグ" },
    { id: "snack", label: "スナック" },
    { id: "set", label: "セットメニュー" }
  ],
  items: [
    {
      id: "pc-salt", cat: "popcorn", name: "塩ポップコーン", image: "assets/images/food/popcorn-bucket.jpg",
      desc: "国産のとうもろこしを館内で毎朝はじけさせ、瀬戸内の藻塩で仕上げています。いちばん人気の定番。",
      sizes: [{ id: "S", label: "S", price: 450 }, { id: "M", label: "M", price: 550 }, { id: "L", label: "L", price: 650 }],
      tags: ["定番", "ベジタリアン"], kcal: "S 約260kcal"
    },
    {
      id: "pc-caramel", cat: "popcorn", name: "キャラメルポップコーン", image: "assets/images/food/popcorn-caramel.jpg",
      desc: "焦がしすぎない、ほろ苦い自家製キャラメルをまとわせました。冷めてもサクッとした食感です。",
      sizes: [{ id: "S", label: "S", price: 500 }, { id: "M", label: "M", price: 600 }, { id: "L", label: "L", price: 700 }],
      tags: ["人気"], kcal: "S 約320kcal"
    },
    {
      id: "pc-half", cat: "popcorn", name: "ハーフ＆ハーフ", image: "assets/images/food/popcorn-bags.jpg",
      desc: "好きな2つの味を半分ずつ。塩・キャラメル・バター醤油・トリュフ塩から選べます。",
      sizes: [{ id: "M", label: "M", price: 650 }, { id: "L", label: "L", price: 750 }],
      options: { label: "味の組み合わせ", choices: [{ id: "sc", label: "塩 × キャラメル", add: 0 }, { id: "bs", label: "バター醤油 × キャラメル", add: 0 }, { id: "ts", label: "トリュフ塩 × キャラメル", add: 100 }] },
      tags: ["おすすめ"]
    },
    {
      id: "pc-truffle", cat: "popcorn", name: "トリュフ塩ポップコーン", image: "assets/images/food/popcorn-bowl.jpg",
      desc: "黒トリュフの香りをまとわせた大人のポップコーン。ラウンジのグラスワインとも好相性。",
      sizes: [{ id: "S", label: "S", price: 600 }, { id: "M", label: "M", price: 700 }],
      tags: ["ラウンジ限定ボウル"]
    },
    {
      id: "dr-soda", cat: "drink", name: "ソフトドリンク", image: "assets/images/food/drink-soda.jpg",
      desc: "コーラ、ジンジャーエール、メロンソーダ、オレンジ、烏龍茶からお選びください。",
      sizes: [{ id: "S", label: "S", price: 350 }, { id: "M", label: "M", price: 400 }, { id: "L", label: "L", price: 450 }],
      options: { label: "種類", choices: [{ id: "cola", label: "コーラ", add: 0 }, { id: "ginger", label: "ジンジャーエール", add: 0 }, { id: "melon", label: "メロンソーダ", add: 0 }, { id: "orange", label: "オレンジ", add: 0 }, { id: "oolong", label: "烏龍茶", add: 0 }] }
    },
    {
      id: "dr-lumina", cat: "drink", name: "ルミナ・アンバーソーダ", image: "assets/images/food/drink-striped.jpg",
      desc: "柚子とはちみつ、生姜を合わせた当館オリジナルのクラフトソーダ。映写の光をイメージした琥珀色です。",
      sizes: [{ id: "M", label: "M", price: 500 }, { id: "L", label: "L", price: 580 }],
      tags: ["オリジナル"]
    },
    {
      id: "dr-tea", cat: "drink", name: "アイスティー", image: "assets/images/food/drink-iced-tea.jpg",
      desc: "アールグレイを水出しで。ストレート・レモン・ミルクから。",
      sizes: [{ id: "M", label: "M", price: 400 }, { id: "L", label: "L", price: 450 }],
      options: { label: "スタイル", choices: [{ id: "straight", label: "ストレート", add: 0 }, { id: "lemon", label: "レモン", add: 0 }, { id: "milk", label: "ミルク", add: 50 }] }
    },
    {
      id: "dr-latte", cat: "drink", name: "カフェラテ（ホット）", image: "assets/images/food/coffee-latte.jpg",
      desc: "地元ロースターの深煎りエスプレッソに、ミルクをたっぷりと。",
      price: 480, tags: ["ホット"]
    },
    {
      id: "dr-icelatte", cat: "drink", name: "アイスカフェラテ", image: "assets/images/food/coffee-glass.jpg",
      desc: "上映時間の長い作品にもぴったりのMサイズ。甘さは控えめです。",
      price: 500
    },
    {
      id: "dr-water", cat: "drink", name: "ミネラルウォーター", image: "assets/images/food/drink-water.jpg",
      desc: "500mlペットボトル。キャップ付きで持ち歩きにも便利。", price: 200
    },
    {
      id: "hd-classic", cat: "hotdog", name: "ルミナドッグ", image: "assets/images/food/hotdog-classic.jpg",
      desc: "パリッと焼いた粗挽きソーセージに、刻み玉ねぎとピクルス、マスタード、ケチャップ。",
      price: 650, tags: ["人気"], kcal: "約480kcal"
    },
    {
      id: "hd-chili", cat: "hotdog", name: "チリチーズドッグ", image: "assets/images/food/hotdog-chili.jpg",
      desc: "じっくり煮込んだチリビーンズととろけるチーズをのせた、食べごたえのある一品。",
      price: 750, tags: ["ピリ辛"]
    },
    {
      id: "hd-mini", cat: "hotdog", name: "ミニドッグ 3種盛り", image: "assets/images/food/hotdog-platter.jpg",
      desc: "プレーン・チーズ・ハラペーニョのミニサイズを1本ずつ。シェアにおすすめ。",
      price: 900, tags: ["シェア"]
    },
    {
      id: "sn-nachos", cat: "snack", name: "ナチョス", image: "assets/images/food/nachos.jpg",
      desc: "トルティーヤチップスに温かいチーズソースとサルサ、ハラペーニョを添えて。",
      price: 600, options: { label: "ソース", choices: [{ id: "cheese", label: "チーズソース", add: 0 }, { id: "double", label: "チーズ＆サルサ増量", add: 120 }] }
    },
    {
      id: "sn-fries", cat: "snack", name: "フライドポテト", image: "assets/images/food/fries.jpg",
      desc: "皮付きの太めカット。ケチャップまたはトリュフマヨをお選びいただけます。",
      price: 450, options: { label: "ディップ", choices: [{ id: "ketchup", label: "ケチャップ", add: 0 }, { id: "truffle", label: "トリュフマヨ", add: 80 }] }
    },
    {
      id: "sn-choco", cat: "snack", name: "ショコラアソート", image: "assets/images/food/chocolate.jpg",
      desc: "港灯市のショコラティエと作った、ひと口サイズのチョコレート6粒入り。",
      price: 550, tags: ["おみやげ"]
    },
    {
      id: "sn-candy", cat: "snack", name: "キャンディ量り売りカップ", image: "assets/images/food/candy.jpg",
      desc: "グミやキャンディを好きなだけカップに。売店横のキャンディウォールでどうぞ。",
      price: 400
    },
    {
      id: "set-single", cat: "set", name: "シングルセット", image: "assets/images/food/popcorn-machine.jpg",
      desc: "ポップコーンM（塩またはキャラメル）＋ソフトドリンクM。単品より100円お得。",
      price: 850, options: { label: "ポップコーン", choices: [{ id: "salt", label: "塩", add: 0 }, { id: "caramel", label: "キャラメル", add: 50 }] },
      tags: ["お得"]
    },
    {
      id: "set-pair", cat: "set", name: "ペアセット", image: "assets/images/experience/popcorn-spill.jpg",
      desc: "ポップコーンL（ハーフ＆ハーフ可）＋ソフトドリンクM×2。2人で分けやすいトレー付き。",
      price: 1450, options: { label: "ポップコーン", choices: [{ id: "salt", label: "塩", add: 0 }, { id: "caramel", label: "キャラメル", add: 50 }, { id: "half", label: "ハーフ＆ハーフ", add: 100 }] },
      tags: ["お得", "2人向け"]
    },
    {
      id: "set-dog", cat: "set", name: "ホットドッグセット", image: "assets/images/food/nachos-bowl.jpg",
      desc: "ルミナドッグ＋フライドポテト＋ソフトドリンクM。上映前の軽い食事に。",
      price: 1300, tags: ["お得"]
    }
  ]
};
