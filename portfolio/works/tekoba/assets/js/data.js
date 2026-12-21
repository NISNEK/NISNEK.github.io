/* ============================================================
   TEKOBA DIY — サイトデータ（すべての機能がこのファイルを参照します）

   ・作品の材料費、完成サイズ、必要な木材の本数、木取り図、買い物リスト、
     作品比較、おすすめ診断は、すべてここのデータから自動で計算されます。
   ・同じ情報を別の場所に書く必要はありません。数値を変えれば全ページに反映されます。

   作品データの項目
     dims     : 寸法の入力項目（木取り図ページで変更できる）
     parts(d) : 寸法 d から木材の部品リストを返す関数
                { name: 部品名, stock: STOCKS のID, len: 長さ(木目方向), wid: 幅, qty: 数量 }
     size(d)  : 寸法 d から完成サイズ { w, d, h }（mm）を返す関数
     hardware : 木材以外の材料。qty は数値または寸法 d を受け取る関数
     steps    : 制作工程。work = 作業時間（分）、dry = 乾燥・待ち時間（分）、photo = STEP_PHOTOS のキー
   ============================================================ */

const CATEGORIES = [
  { id: "storage",  name: "収納",         icon: "box",     desc: "棚・ラック・ボックスなど暮らしを整える作品" },
  { id: "furniture",name: "家具",         icon: "table",   desc: "テーブル・スツール・ベンチなど" },
  { id: "garden",   name: "ガーデン",     icon: "planter", desc: "プランター・ベンチなど屋外向け" },
  { id: "interior", name: "インテリア小物", icon: "lamp",    desc: "照明・壁掛け・トレイなど" },
  { id: "kids",     name: "キッズ",       icon: "stool",   desc: "子ども用家具やおもちゃ収納" },
  { id: "remake",   name: "リメイク",     icon: "brush",   desc: "塗装・貼り替えで既存品を生まれ変わらせる" }
];

const LEVELS = { 1: "はじめて", 2: "ふつう", 3: "じっくり" };

/* のこぎりの刃の厚み（切りしろ）mm。木取り図の計算に使います */
const KERF = 3;

/* 木材カタログ：len = 長さ（木目方向）, wid = 幅, t = 厚み（mm）, price = 税込の目安価格 */
const STOCKS = {
  sx24_6:   { name: "2×4材 6フィート",        t: 38, wid: 89,  len: 1820, price: 698,  unit: "本" },
  sx24_8:   { name: "2×4材 8フィート",        t: 38, wid: 89,  len: 2438, price: 1080, unit: "本" },
  sx24_8ac: { name: "防腐2×4材 8フィート",    t: 38, wid: 89,  len: 2438, price: 1280, unit: "本" },
  sx14_6:   { name: "1×4材 6フィート",        t: 19, wid: 89,  len: 1820, price: 398,  unit: "本" },
  sx14_6ac: { name: "防腐1×4材 6フィート",    t: 19, wid: 89,  len: 1820, price: 598,  unit: "本" },
  sx16_6:   { name: "1×6材 6フィート",        t: 19, wid: 140, len: 1820, price: 798,  unit: "本" },
  sx110_6:  { name: "1×10材 6フィート",       t: 19, wid: 235, len: 1820, price: 1580, unit: "本" },
  pine250:  { name: "パイン集成材",           t: 18, wid: 250, len: 900,  price: 1180, unit: "枚" },
  pine300:  { name: "パイン集成材",           t: 18, wid: 300, len: 900,  price: 1280, unit: "枚" },
  pine450l: { name: "パイン集成材（天板用）",   t: 18, wid: 450, len: 1820, price: 4980, unit: "枚" },
  kiri12:   { name: "桐集成材",               t: 12, wid: 300, len: 910,  price: 1080, unit: "枚" },
  sugi180:  { name: "杉荒材",                 t: 30, wid: 180, len: 1820, price: 1980, unit: "本" },
  taruki:   { name: "垂木",                   t: 30, wid: 40,  len: 1820, price: 348,  unit: "本" },
  kaku30:   { name: "角材",                   t: 30, wid: 30,  len: 910,  price: 248,  unit: "本" },
  shina12:  { name: "シナ合板",               t: 12, wid: 450, len: 900,  price: 1680, unit: "枚" },
  maru24:   { name: "丸棒 φ24",               t: 24, wid: 24,  len: 910,  price: 398,  unit: "本" },
  maru12:   { name: "丸棒 φ12",               t: 12, wid: 12,  len: 910,  price: 168,  unit: "本" }
};

/* 制作工程の写真（Unsplash）。工程の種類ごとの作業イメージです */
const STEP_PHOTOS = {
  measure:   "採寸",
  mark:      "墨付け",
  cut:       "カット",
  sand:      "研磨",
  paint:     "塗装",
  drill:     "穴あけ",
  screw:     "ビス留め",
  clamp:     "接着・固定",
  assemble:  "組み立て",
  tacker:    "タッカー留め",
  wallmount: "壁への取り付け",
  install:   "設置",
  plant:     "植え付け",
  finish:    "仕上げ"
};

const WORKS = [
  {
    id: "wall-shelf", title: "ディアウォールで作る壁面ラック", category: "storage", level: 2, createdAt: "2026-10-18",
    tags: ["賃貸OK", "壁面収納", "2×4材"],
    summary: "壁に穴を開けずに、天井と床で突っ張る柱を立てて棚板を渡す定番の壁面収納。本や観葉植物の“見せる収納”に。",
    points: ["柱の長さは「天井高 − 45mm」でカットすると突っ張りがちょうどよく効く", "棚受けは水平器を当てながら固定する", "棚板は柱から左右50mm以上はみ出さない"],
    tools: ["driver", "saw", "level", "measure", "sandpaper", "brush"],
    dims: [
      { key: "H", label: "天井の高さ", min: 1800, max: 2480, step: 10, def: 2400, unit: "mm" },
      { key: "W", label: "棚板の長さ", min: 450, max: 900, step: 10, def: 900, unit: "mm" },
      { key: "n", label: "棚の段数", min: 2, max: 5, step: 1, def: 3, unit: "段" }
    ],
    parts: d => [
      { name: "柱", stock: "sx24_8", len: d.H - 45, qty: 2 },
      { name: "棚板", stock: "pine250", len: d.W, qty: d.n }
    ],
    size: d => ({ w: d.W, d: 250, h: d.H }),
    hardware: [
      { name: "ディアウォール", spec: "2×4用 ホワイト", qty: 2, unit: "セット", price: 1180 },
      { name: "L字棚受け金具", spec: "120mm", qty: d => d.n * 2, unit: "個", price: 248 },
      { name: "コーススレッド", spec: "3.8×32mm 50本入", qty: 1, unit: "箱", price: 328 },
      { name: "水性オイルステイン", spec: "ウォルナット 300ml", qty: 1, unit: "缶", price: 1280 }
    ],
    steps: [
      { title: "天井の高さを測る", body: "設置場所の天井高を3か所測り、一番低い値を基準にします。木取り図ページに入力すると、柱の長さが自動で計算されます。", work: 15, photo: "measure" },
      { title: "木材をカットする", body: "柱と棚板を木取り図どおりにカットします。ホームセンターのカットサービスを使うと正確で早く仕上がります。", work: 40, photo: "cut" },
      { title: "研磨して塗装する", body: "#240の紙やすりで表面を整え、オイルステインを刷毛で塗布。余分な塗料はウエスで拭き取ります。", work: 45, dry: 120, photo: "paint" },
      { title: "柱を立てる", body: "柱の上下にディアウォールを取り付け、上部を押し込みながら垂直に立てます。もう1本も同様に。", work: 20, photo: "install" },
      { title: "棚受けを付ける", body: "棚の高さに印を付け、水平器で確認しながら棚受け金具をビス留めします。", work: 40, photo: "screw" },
      { title: "棚板を固定する", body: "棚板を載せ、下から棚受け金具にビスを打って固定。ぐらつきがないか確認して完成です。", work: 20, photo: "assemble" }
    ]
  },
  {
    id: "cafe-table", title: "足場板風カフェテーブル", category: "furniture", level: 3, createdAt: "2026-09-02",
    tags: ["ヴィンテージ", "ダイニング", "アイアン脚"],
    summary: "杉材をエイジング塗装して足場板風に仕上げ、アイアン脚を組み合わせた2人掛けテーブル。カフェのような雰囲気に。",
    points: ["天板の反り防止に裏側へ補強の桟を入れる", "エイジングはバーナーよりワイヤーブラシ＋ステインが手軽", "脚の取り付けは対角線の順に締める"],
    tools: ["driver", "saw", "sander", "clamp", "measure", "brush", "wirebrush"],
    dims: [
      { key: "L", label: "天板の長さ", min: 600, max: 900, step: 10, def: 800, unit: "mm" },
      { key: "n", label: "天板の枚数（1枚 幅180mm）", min: 2, max: 4, step: 1, def: 4, unit: "枚" }
    ],
    parts: d => [
      { name: "天板材", stock: "sugi180", len: d.L, qty: d.n },
      { name: "補強桟", stock: "taruki", len: d.n * 180 - 60, qty: 3 }
    ],
    size: d => ({ w: d.L, d: d.n * 180, h: 730 }),
    hardware: [
      { name: "アイアンテーブル脚", spec: "高さ700mm 2本組", qty: 1, unit: "組", price: 6980 },
      { name: "木工用ボンド", spec: "500g", qty: 1, unit: "本", price: 598 },
      { name: "コーススレッド", spec: "4.2×51mm 50本入", qty: 1, unit: "箱", price: 398 },
      { name: "水性ステイン", spec: "ヴィンテージグレー 700ml", qty: 1, unit: "缶", price: 1980 },
      { name: "蜜蝋ワックス", spec: "120ml", qty: 1, unit: "個", price: 1480 }
    ],
    steps: [
      { title: "天板材を並べる", body: "杉材を並べ、木目と反りの向きが交互になるよう配置を決めます。", work: 20, photo: "measure" },
      { title: "エイジング加工", body: "ワイヤーブラシで木目に沿って擦り、柔らかい部分を削って凹凸を出します。角は金づちで軽く叩いて傷を付けます。", work: 90, photo: "sand" },
      { title: "補強桟で接合", body: "裏側に補強桟を3本渡し、ボンドとビスで固定。クランプで締めて隙間をなくします。", work: 60, dry: 60, photo: "clamp" },
      { title: "塗装・仕上げ", body: "ステインを塗り、乾燥後に蜜蝋ワックスを擦り込んで艶を出します。", work: 60, dry: 240, photo: "paint" },
      { title: "脚を取り付ける", body: "天板を裏返して脚の位置を墨付けし、付属ビスで対角の順に固定します。", work: 40, photo: "screw" }
    ]
  },
  {
    id: "planter-box", title: "ベランダ用ウッドプランターカバー", category: "garden", level: 1, createdAt: "2026-11-05",
    tags: ["ベランダ", "初心者向け", "屋外塗装"],
    summary: "プラスチック鉢をすっぽり隠せる木製カバー。1×4材を角材にビス留めして箱にするだけなので、初めてのDIYにぴったり。",
    points: ["屋外用には防腐・防虫効果のある塗料を選ぶ", "底を少し浮かせて水はけを確保", "ビスは端から20mm以上内側に打って割れを防ぐ"],
    tools: ["driver", "saw", "measure", "sandpaper", "brush"],
    dims: [
      { key: "W", label: "幅", min: 240, max: 450, step: 10, def: 340, unit: "mm" },
      { key: "D", label: "奥行き", min: 240, max: 450, step: 10, def: 340, unit: "mm" },
      { key: "r", label: "板の段数（1段 高さ89mm）", min: 2, max: 4, step: 1, def: 3, unit: "段" }
    ],
    parts: d => [
      { name: "側板（前後）", stock: "sx14_6", len: d.W, qty: d.r * 2 },
      { name: "側板（左右）", stock: "sx14_6", len: d.D - 38, qty: d.r * 2 },
      { name: "柱", stock: "kaku30", len: d.r * 89, qty: 4 },
      { name: "底桟", stock: "kaku30", len: d.W - 98, qty: 2 }
    ],
    size: d => ({ w: d.W, d: d.D, h: d.r * 89 }),
    hardware: [
      { name: "ステンレスビス", spec: "3.8×32mm 30本入", qty: d => Math.ceil(d.r * 16 / 30), unit: "袋", price: 398 },
      { name: "屋外用木部保護塗料", spec: "ダークオーク 0.7L", qty: 1, unit: "缶", price: 1580 }
    ],
    steps: [
      { title: "板をカットする", body: "木取り図を見ながら、1×4材と角材を必要な長さにカットします。", work: 30, photo: "cut" },
      { title: "側面を組む", body: "角材を柱にして側板をビス留めし、前後の2面を作ります。", work: 30, photo: "screw" },
      { title: "箱にする", body: "左右の側板で前後の面をつなぎます。さしがねで直角を確認しながら作業します。", work: 20, photo: "assemble" },
      { title: "底桟を付ける", body: "内側下部に底桟を渡し、鉢が載る土台を作ります。", work: 10, photo: "drill" },
      { title: "塗装する", body: "屋外用塗料を2回塗り。1回目が乾いてから重ね塗りすると耐久性が上がります。", work: 20, dry: 180, photo: "paint" },
      { title: "鉢を入れる", body: "乾燥したら鉢を入れて完成。季節の花やハーブを植えてみましょう。", work: 10, photo: "plant" }
    ]
  },
  {
    id: "pendant-light", title: "木製ペンダントライト", category: "interior", level: 2, createdAt: "2026-08-21",
    tags: ["照明", "ダイニング", "引掛シーリング"],
    summary: "ヒノキの薄板を曲げて作るシェードに、引掛シーリング対応のソケットコードを組み合わせたペンダントライト。",
    points: ["電球は発熱の少ないLEDを使用する", "配線工事が不要な引掛シーリング用コードを選ぶ", "シェードと電球の間は30mm以上空ける"],
    tools: ["cutter", "clamp", "measure", "sandpaper", "driver"],
    size: () => ({ w: 200, d: 200, h: 180 }),
    hardware: [
      { name: "ヒノキ薄板", spec: "2×100×600mm", qty: 4, unit: "枚", price: 420 },
      { name: "ペンダントコード", spec: "E26 引掛シーリング用", qty: 1, unit: "本", price: 2480 },
      { name: "LED電球", spec: "E26 電球色 60W相当", qty: 1, unit: "個", price: 698 },
      { name: "丸棒", spec: "φ10×910mm", qty: 1, unit: "本", price: 198 },
      { name: "木工用ボンド（速乾）", spec: "180g", qty: 1, unit: "本", price: 398 }
    ],
    steps: [
      { title: "薄板を湿らせる", body: "霧吹きで薄板を湿らせ、しばらく置いて曲げやすくします。", work: 10, dry: 10, photo: "measure" },
      { title: "リング状に曲げる", body: "板を円筒状に曲げ、重ねしろにボンドを塗ってクランプで固定。一晩乾燥させます。", work: 30, dry: 480, photo: "clamp" },
      { title: "天板を作る", body: "丸く切り出した板の中心にドリルで穴を開け、ソケットを通せるようにします。", work: 40, photo: "drill" },
      { title: "組み立てる", body: "シェードと天板を丸棒で連結し、ソケットコードを通して固定します。", work: 30, photo: "assemble" },
      { title: "取り付け", body: "天井の引掛シーリングにコードを取り付け、LED電球をセットして点灯を確認します。", work: 10, photo: "install" }
    ]
  },
  {
    id: "kids-stool", title: "子ども用ステップスツール", category: "kids", level: 1, createdAt: "2026-10-30",
    tags: ["洗面所", "踏み台", "角を丸める"],
    summary: "洗面所やキッチンで使える2段の踏み台。角をすべて丸めて、小さな子どもにもやさしい仕上がりに。",
    points: ["耐荷重を考え、板は18mm以上の厚さに", "角は紙やすりやサンダーで丸める", "塗装は臭いの少ない水性ウレタンを選ぶ"],
    tools: ["driver", "saw", "measure", "sandpaper", "clamp", "brush"],
    dims: [
      { key: "H", label: "高さ", min: 200, max: 400, step: 10, def: 300, unit: "mm" },
      { key: "W", label: "幅", min: 300, max: 450, step: 10, def: 380, unit: "mm" },
      { key: "D", label: "奥行き", min: 220, max: 300, step: 10, def: 280, unit: "mm" }
    ],
    parts: d => [
      { name: "側板", stock: "pine300", len: d.H, wid: d.D, qty: 2 },
      { name: "踏板（上段）", stock: "pine300", len: d.W, wid: Math.round(d.D * 0.55), qty: 1 },
      { name: "踏板（下段）", stock: "pine300", len: d.W, wid: Math.round(d.D * 0.5), qty: 1 },
      { name: "幕板", stock: "pine300", len: d.W - 36, wid: 60, qty: 2 }
    ],
    size: d => ({ w: d.W, d: d.D, h: d.H }),
    hardware: [
      { name: "木工用ボンド", spec: "180g", qty: 1, unit: "本", price: 398 },
      { name: "コーススレッド", spec: "3.8×41mm 50本入", qty: 1, unit: "箱", price: 348 },
      { name: "ダボ（木栓）", spec: "φ8×30mm 30本入", qty: 1, unit: "袋", price: 248 },
      { name: "水性ウレタンニス", spec: "つや消しクリア 300ml", qty: 1, unit: "缶", price: 1380 }
    ],
    steps: [
      { title: "部材を切り出す", body: "木取り図を見ながら、側板・踏板・幕板を切り出します。", work: 40, photo: "cut" },
      { title: "角を丸める", body: "すべての角と縁を紙やすりで丸め、手で触っても痛くない状態にします。", work: 30, photo: "sand" },
      { title: "組み立てる", body: "ボンドを塗ってからビスで固定。ビス穴はダボで埋めます。", work: 50, dry: 30, photo: "assemble" },
      { title: "仕上げ塗装", body: "水性ウレタンニスを2回塗りして完成。十分乾燥させてから使用します。", work: 30, dry: 240, photo: "paint" }
    ]
  },
  {
    id: "chair-remake", title: "古い椅子の座面張り替えリメイク", category: "remake", level: 2, createdAt: "2026-07-14",
    tags: ["リメイク", "ファブリック", "タッカー"],
    summary: "くたびれたダイニングチェアの座面を好きな生地で張り替え、フレームを塗り直して新品のように。",
    points: ["古い生地は外す前に写真を撮っておく", "生地は対角線の順に引っ張りながら留める", "ウレタンは座面より10mm大きめにカット"],
    tools: ["tacker", "driver", "sandpaper", "brush", "scissors"],
    size: () => ({ w: 420, d: 450, h: 800 }),
    hardware: [
      { name: "張り替え用生地", spec: "厚手ファブリック 50×50cm", qty: 1, unit: "枚", price: 1280 },
      { name: "ウレタンフォーム", spec: "厚さ30mm 45×45cm", qty: 1, unit: "枚", price: 980 },
      { name: "タッカー針", spec: "8mm 1000本", qty: 1, unit: "箱", price: 398 },
      { name: "水性塗料", spec: "マットブラック 200ml", qty: 1, unit: "缶", price: 1080 }
    ],
    steps: [
      { title: "座面を外す", body: "裏側のビスを外して座面を取り外し、古い生地とタッカー針を抜きます。", work: 30, photo: "screw" },
      { title: "フレームを塗装", body: "フレームを#180で足付けし、水性塗料を2回塗りします。", work: 50, dry: 120, photo: "paint" },
      { title: "ウレタンを重ねる", body: "座板にウレタンを載せ、はみ出す部分をカッターで整えます。", work: 20, photo: "measure" },
      { title: "生地を張る", body: "生地をかぶせ、上下→左右→対角の順に引っ張りながらタッカーで留めます。", work: 40, photo: "tacker" },
      { title: "座面を戻す", body: "座面をフレームに戻してビスで固定して完成です。", work: 15, photo: "assemble" }
    ]
  },
  {
    id: "wooden-box", title: "取っ手付きウッドボックス", category: "storage", level: 1, createdAt: "2026-11-20",
    tags: ["初心者向け", "持ち運び", "工具箱"],
    summary: "工具や日用品をまとめて持ち運べる取っ手付きの木箱。直線カットとビス留めだけで作れます。",
    points: ["カットはホームセンターに依頼すると短時間で完成", "持ち手の丸棒は穴に差し込みボンドで固定", "底板は側板の内側にはめ込むと強度が出る"],
    tools: ["driver", "saw", "drill", "measure", "sandpaper", "brush"],
    dims: [
      { key: "L", label: "長さ", min: 300, max: 600, step: 10, def: 420, unit: "mm" },
      { key: "D", label: "奥行き", min: 180, max: 320, step: 10, def: 240, unit: "mm" }
    ],
    parts: d => {
      const n = Math.ceil((d.D - 38) / 140);
      return [
        { name: "側板", stock: "sx16_6", len: d.L, qty: 2 },
        { name: "妻板", stock: "sx16_6", len: d.D - 38, qty: 2 },
        { name: "底板", stock: "sx16_6", len: d.L - 38, wid: Math.floor((d.D - 38) / n), qty: n },
        { name: "持ち手", stock: "maru24", len: d.L, qty: 1 }
      ];
    },
    size: d => ({ w: d.L, d: d.D, h: 164 }),
    hardware: [
      { name: "コーススレッド", spec: "3.8×38mm 50本入", qty: 1, unit: "箱", price: 328 },
      { name: "オイルフィニッシュ", spec: "クリア 200ml", qty: 1, unit: "缶", price: 1180 }
    ],
    steps: [
      { title: "部材カット", body: "木取り図を見ながら、側板・妻板・底板・持ち手を切り出します。", work: 25, photo: "cut" },
      { title: "妻板に穴あけ", body: "妻板の上部にφ24の穴をドリルで開け、持ち手の丸棒を通せるようにします。", work: 15, photo: "drill" },
      { title: "箱を組む", body: "底板を囲むように側板・妻板をビス留めし、持ち手を通します。", work: 30, photo: "screw" },
      { title: "仕上げ", body: "全体を研磨してオイルを塗り、乾いたら完成です。", work: 20, dry: 60, photo: "finish" }
    ]
  },
  {
    id: "garden-bench", title: "2人掛けガーデンベンチ", category: "garden", level: 3, createdAt: "2026-06-08",
    tags: ["屋外", "ウッドデッキ", "防腐材"],
    summary: "庭やウッドデッキに置けるベンチ。防腐処理済みの材を使い、長く屋外で使えるよう設計しています。",
    points: ["屋外用はステンレスビスで錆を防ぐ", "座面の板と板の間は5mm空けて水を逃がす", "脚の接地面に保護キャップを付ける"],
    tools: ["driver", "circularsaw", "measure", "square", "sander", "clamp", "brush"],
    dims: [
      { key: "L", label: "座面の長さ", min: 900, max: 1600, step: 10, def: 1200, unit: "mm" },
      { key: "H", label: "座面の高さ", min: 380, max: 450, step: 5, def: 420, unit: "mm" },
      { key: "D", label: "座面の奥行き", min: 300, max: 420, step: 10, def: 360, unit: "mm" }
    ],
    parts: d => [
      { name: "脚", stock: "sx24_8ac", len: d.H - 19, qty: 4 },
      { name: "貫", stock: "sx24_8ac", len: d.L - 200, qty: 2 },
      { name: "座受け", stock: "sx24_8ac", len: d.D, qty: 3 },
      { name: "座板", stock: "sx14_6ac", len: d.L, qty: Math.floor((d.D + 5) / 94) }
    ],
    size: d => ({ w: d.L, d: d.D, h: d.H }),
    hardware: [
      { name: "ステンレスビス", spec: "4.5×65mm 50本入", qty: 1, unit: "箱", price: 980 },
      { name: "ステンレスビス", spec: "3.8×38mm 50本入", qty: 1, unit: "箱", price: 598 },
      { name: "屋外用木部保護塗料", spec: "ナチュラル 1.6L", qty: 1, unit: "缶", price: 2980 }
    ],
    steps: [
      { title: "部材をカット", body: "木取り図どおりに脚・貫・座受け・座板を丸ノコでカットします。", work: 60, photo: "cut" },
      { title: "脚フレームを作る", body: "脚と座受けで左右の脚フレームを2つ組み立てます。", work: 60, photo: "screw" },
      { title: "フレームを連結", body: "前後の貫で2つの脚フレームをつなぎ、さしがねで直角を確認しながら固定します。", work: 50, photo: "assemble" },
      { title: "座面を張る", body: "座板を5mm間隔で並べ、ステンレスビスで留めます。", work: 50, photo: "drill" },
      { title: "研磨", body: "座面と角をサンダーで仕上げ、ささくれをなくします。", work: 40, photo: "sand" },
      { title: "塗装", body: "屋外用塗料を2回塗りします。重ね塗りは1回目が乾いてから。", work: 40, dry: 1440, photo: "paint" }
    ]
  },
  {
    id: "photo-frame", title: "ヘリンボーン柄のウッドフレーム", category: "interior", level: 2, createdAt: "2026-09-25",
    tags: ["壁飾り", "端材活用", "ヘリンボーン"],
    summary: "端材を斜めに貼り合わせてヘリンボーン柄に仕上げた写真フレーム。色の違うステインを混ぜると表情豊かに。",
    points: ["端材は同じ厚みのものを選ぶ", "45度カットはソーガイドを使うと正確", "最後に外周をまとめて切り揃える"],
    tools: ["saw", "sawguide", "measure", "sandpaper", "brush", "clamp"],
    size: () => ({ w: 300, d: 12, h: 400 }),
    hardware: [
      { name: "MDFボード（土台）", spec: "5.5×300×400mm", qty: 1, unit: "枚", price: 398 },
      { name: "工作材（端材）", spec: "6×30×900mm", qty: 4, unit: "本", price: 168 },
      { name: "木工用ボンド", spec: "180g", qty: 1, unit: "本", price: 398 },
      { name: "水性ステイン 3色セット", spec: "各100ml", qty: 1, unit: "セット", price: 1580 },
      { name: "アクリル板", spec: "2×210×297mm", qty: 1, unit: "枚", price: 698 }
    ],
    steps: [
      { title: "端材を塗り分ける", body: "工作材を3色のステインで塗り分け、乾燥させます。", work: 20, dry: 60, photo: "paint" },
      { title: "45度にカット", body: "ソーガイドを使い、端材を長さ80mmの平行四辺形に切り出します。", work: 50, photo: "cut" },
      { title: "土台に貼る", body: "MDFの中央に窓を残し、V字が連続するようにボンドで貼っていきます。", work: 50, dry: 60, photo: "clamp" },
      { title: "外周を整える", body: "はみ出した部分をまとめてカットし、断面を研磨します。", work: 20, photo: "sand" },
      { title: "写真をセット", body: "裏から写真とアクリル板をはめ込み、壁掛け金具を付けて完成です。", work: 10, photo: "wallmount" }
    ]
  },
  {
    id: "toy-wagon", title: "キャスター付きおもちゃ収納ワゴン", category: "kids", level: 2, createdAt: "2026-08-03",
    tags: ["おもちゃ収納", "キャスター", "子ども部屋"],
    summary: "子どもが自分で引き出して片付けられる、低めのキャスター付きワゴン。ベッド下にも収まる高さです。",
    points: ["キャスターはストッパー付きを2つ入れる", "持ち手穴は子どもの手の幅に合わせて大きめに", "板の縁は面取りしてケガを防ぐ"],
    tools: ["driver", "jigsaw", "drill", "measure", "sander", "brush"],
    dims: [
      { key: "W", label: "幅", min: 400, max: 600, step: 10, def: 500, unit: "mm" },
      { key: "D", label: "奥行き", min: 300, max: 440, step: 10, def: 380, unit: "mm" },
      { key: "H", label: "箱の高さ", min: 120, max: 250, step: 10, def: 180, unit: "mm" }
    ],
    parts: d => [
      { name: "底板", stock: "shina12", len: d.W, wid: d.D, qty: 1 },
      { name: "側板", stock: "shina12", len: d.W, wid: d.H, qty: 2 },
      { name: "前後板", stock: "shina12", len: d.D - 24, wid: d.H, qty: 2 }
    ],
    size: d => ({ w: d.W, d: d.D, h: d.H + 52 }),
    hardware: [
      { name: "キャスター（ストッパー付）", spec: "40mm", qty: 2, unit: "個", price: 398 },
      { name: "キャスター（自在）", spec: "40mm", qty: 2, unit: "個", price: 298 },
      { name: "コーススレッド", spec: "3.3×25mm 50本入", qty: 1, unit: "箱", price: 298 },
      { name: "水性ウレタンニス", spec: "クリア 300ml", qty: 1, unit: "缶", price: 1380 }
    ],
    steps: [
      { title: "部材カット", body: "木取り図を見ながら、底板・側板・前後板を切り出します。", work: 40, photo: "cut" },
      { title: "持ち手穴を開ける", body: "前板にドリルで両端の穴を開け、ジグソーでつないで長穴にします。", work: 30, photo: "drill" },
      { title: "箱を組む", body: "底板を側板で囲むようにビス留めします。", work: 50, photo: "screw" },
      { title: "キャスターを付ける", body: "底板の四隅にキャスターを取り付けます。", work: 20, photo: "assemble" },
      { title: "仕上げ", body: "面取り・研磨をしてニスを塗り完成です。", work: 40, dry: 180, photo: "sand" }
    ]
  },
  {
    id: "door-repaint", title: "カラーボックスを北欧風にリメイク", category: "remake", level: 1, createdAt: "2026-11-12",
    tags: ["リメイクシート", "北欧", "賃貸OK"],
    summary: "どこにでもあるカラーボックスに天板と脚を足し、リメイクシートを貼って北欧風のサイドボードに変身。",
    points: ["シートはスキージーで中心から外へ空気を抜く", "脚は天板の重心より内側に付けると安定", "角はシートを三角に切って重ねる"],
    tools: ["driver", "cutter", "squeegee", "measure"],
    dims: [
      { key: "W", label: "天板の幅", min: 420, max: 600, step: 10, def: 450, unit: "mm" },
      { key: "D", label: "天板の奥行き", min: 250, max: 300, step: 10, def: 300, unit: "mm" }
    ],
    parts: d => [{ name: "天板", stock: "pine300", len: d.W, wid: d.D, qty: 1 }],
    size: d => ({ w: d.W, d: d.D, h: 1048 }),
    hardware: [
      { name: "リメイクシート", spec: "木目調 45cm×2m", qty: 1, unit: "本", price: 1280 },
      { name: "家具用脚", spec: "テーパー 高さ150mm", qty: 4, unit: "本", price: 398 },
      { name: "脚用取付プレート", spec: "傾斜タイプ", qty: 4, unit: "個", price: 198 }
    ],
    steps: [
      { title: "表面の掃除", body: "カラーボックスの表面の汚れと油分を中性洗剤で拭き取り、乾かします。", work: 15, dry: 15, photo: "finish" },
      { title: "シートを貼る", body: "サイズに合わせてカットし、スキージーで空気を抜きながら貼ります。", work: 50, photo: "measure" },
      { title: "天板を載せる", body: "天板を上部に載せ、ビスで固定します。", work: 20, photo: "screw" },
      { title: "脚を付ける", body: "底面の四隅に取付プレートを留め、脚をねじ込んで完成です。", work: 20, photo: "assemble" }
    ]
  },
  {
    id: "spice-rack", title: "キッチン用スパイスラック", category: "storage", level: 1, createdAt: "2026-10-03",
    tags: ["キッチン", "壁掛け", "初心者向け"],
    summary: "調味料のボトルを一目で選べる壁掛けラック。前面にガードバーを付けて落下を防ぎます。",
    points: ["ボトルの高さ＋30mmを段の間隔にする", "壁に付ける場合は下地を探して固定", "キッチン用は耐水性のある塗料で"],
    tools: ["driver", "saw", "drill", "measure", "sandpaper", "brush"],
    dims: [
      { key: "W", label: "幅", min: 300, max: 600, step: 10, def: 400, unit: "mm" },
      { key: "n", label: "段数", min: 2, max: 4, step: 1, def: 3, unit: "段" },
      { key: "P", label: "段の間隔", min: 100, max: 180, step: 5, def: 130, unit: "mm" }
    ],
    parts: d => [
      { name: "側板", stock: "sx14_6", len: d.n * d.P + 20, qty: 2 },
      { name: "棚板", stock: "sx14_6", len: d.W - 38, qty: d.n },
      { name: "ガードバー", stock: "maru12", len: d.W, qty: d.n }
    ],
    size: d => ({ w: d.W, d: 89, h: d.n * d.P + 20 }),
    hardware: [
      { name: "コーススレッド", spec: "3.3×32mm 50本入", qty: 1, unit: "箱", price: 298 },
      { name: "壁掛け金具", spec: "ヒートン型", qty: 2, unit: "個", price: 148 },
      { name: "水性ウレタンニス", spec: "クリア 130ml", qty: 1, unit: "缶", price: 880 }
    ],
    steps: [
      { title: "部材カット", body: "木取り図を見ながら、側板・棚板・ガードバーを切り出します。", work: 20, photo: "cut" },
      { title: "側板に穴を開ける", body: "側板2枚に、ガードバー用の穴を各段の位置に開けます。", work: 20, photo: "drill" },
      { title: "棚板を固定", body: "棚板を側板の間にビス留めします。", work: 25, photo: "screw" },
      { title: "ガードバーを通す", body: "丸棒を穴に通し、ボンドで固定します。", work: 10, photo: "clamp" },
      { title: "仕上げ・取り付け", body: "ニスを塗って乾燥させ、壁掛け金具で壁に取り付けて完成です。", work: 25, dry: 120, photo: "wallmount" }
    ]
  },
  {
    id: "wood-tray", title: "取っ手付きウッドトレイ", category: "interior", level: 1, createdAt: "2026-11-28",
    tags: ["初心者向け", "キッチン", "軽い桐材"],
    summary: "軽くて扱いやすい桐材で作るカフェ風トレイ。朝食を運んだり、小物をまとめたりと毎日使えます。",
    points: ["桐は柔らかいので、ビスより接着＋小さな真鍮釘が向いている", "取っ手は内側からビス留めすると見た目がきれい", "食品が触れる場所は食品衛生法適合のオイルで仕上げる"],
    tools: ["saw", "measure", "sandpaper", "clamp", "brush", "driver"],
    dims: [
      { key: "L", label: "長さ", min: 300, max: 450, step: 10, def: 400, unit: "mm" },
      { key: "D", label: "奥行き", min: 200, max: 300, step: 10, def: 280, unit: "mm" }
    ],
    parts: d => [
      { name: "底板", stock: "kiri12", len: d.L, wid: d.D, qty: 1 },
      { name: "側板", stock: "kiri12", len: d.L, wid: 45, qty: 2 },
      { name: "妻板", stock: "kiri12", len: d.D - 24, wid: 45, qty: 2 }
    ],
    size: d => ({ w: d.L, d: d.D, h: 57 }),
    hardware: [
      { name: "アイアンハンドル", spec: "ブラック 96mmピッチ", qty: 2, unit: "個", price: 398 },
      { name: "真鍮釘", spec: "1.2×19mm 40本入", qty: 1, unit: "袋", price: 248 },
      { name: "木工用ボンド", spec: "180g", qty: 1, unit: "本", price: 398 },
      { name: "食品用オイル", spec: "クリア 100ml", qty: 1, unit: "本", price: 1280 }
    ],
    steps: [
      { title: "部材を切り出す", body: "木取り図を見ながら底板・側板・妻板を切り出します。", work: 25, photo: "cut" },
      { title: "研磨する", body: "#180→#320の順に研磨し、角を軽く丸めます。", work: 20, photo: "sand" },
      { title: "枠を接着する", body: "底板のまわりに側板・妻板を接着し、クランプで固定して乾かします。", work: 20, dry: 60, photo: "clamp" },
      { title: "釘で補強する", body: "接着が乾いたら真鍮釘を打って補強します。", work: 15, photo: "assemble" },
      { title: "取っ手を付けてオイル仕上げ", body: "妻板にハンドルを取り付け、食品用オイルを塗り込んで完成です。", work: 20, dry: 120, photo: "finish" }
    ]
  },
  {
    id: "wall-hook", title: "玄関のウォールフックボード", category: "interior", level: 1, createdAt: "2026-12-01",
    tags: ["初心者向け", "玄関", "壁掛け"],
    summary: "1×4材に木製フックを並べるだけの、帽子やバッグを掛けられるフックボード。1時間ほどで完成します。",
    points: ["フックの間隔は100mm以上空けると掛けやすい", "石膏ボードの壁には専用フックや下地センサーを使う", "ビスは板の裏から打つとフックの表面がきれい"],
    tools: ["saw", "measure", "driver", "sandpaper", "brush", "level"],
    dims: [
      { key: "L", label: "ボードの長さ", min: 300, max: 900, step: 10, def: 600, unit: "mm" },
      { key: "n", label: "フックの数", min: 2, max: 7, step: 1, def: 4, unit: "個" }
    ],
    parts: d => [{ name: "ボード", stock: "sx14_6", len: d.L, qty: 1 }],
    size: d => ({ w: d.L, d: 70, h: 89 }),
    hardware: [
      { name: "木製フック", spec: "ナチュラル 長さ60mm", qty: d => d.n, unit: "個", price: 198 },
      { name: "石膏ボード用フック", spec: "耐荷重5kg 2個入", qty: 1, unit: "袋", price: 398 },
      { name: "オイルステイン", spec: "チーク 100ml", qty: 1, unit: "缶", price: 780 }
    ],
    steps: [
      { title: "長さを決めてカット", body: "取り付ける壁の幅を測り、ボードを好みの長さにカットします。", work: 15, photo: "measure" },
      { title: "研磨・塗装", body: "表面と角を研磨し、オイルステインを塗ります。", work: 15, dry: 60, photo: "paint" },
      { title: "フック位置に印を付ける", body: "両端から50mm内側を起点に、フックの位置を均等に割り付けて印を付けます。", work: 10, photo: "mark" },
      { title: "フックを取り付ける", body: "裏側からビスを打ってフックを固定します。", work: 15, photo: "screw" },
      { title: "壁に掛ける", body: "水平器で水平を確認しながら、石膏ボード用フックで壁に取り付けます。", work: 15, photo: "wallmount" }
    ]
  },
  {
    id: "coaster", title: "桐のコースター 4枚セット", category: "interior", level: 1, createdAt: "2026-12-04",
    tags: ["初心者向け", "電動工具なし", "端材活用"],
    summary: "のこぎりと紙やすりだけで作れる、角を丸めた桐のコースター。はじめての木工やプレゼントにも。",
    points: ["カット面は紙やすりを当て木に巻いて平らに削る", "角は#120で丸めてから#240で整える", "オイルを塗ると水染みしにくくなる"],
    tools: ["saw", "measure", "sandpaper", "brush"],
    dims: [
      { key: "S", label: "1枚のサイズ（正方形）", min: 80, max: 110, step: 5, def: 95, unit: "mm" },
      { key: "n", label: "枚数", min: 2, max: 8, step: 1, def: 4, unit: "枚" }
    ],
    parts: d => [{ name: "コースター", stock: "kiri12", len: d.S, wid: d.S, qty: d.n }],
    size: d => ({ w: d.S, d: d.S, h: 12 }),
    hardware: [
      { name: "食品用オイル", spec: "クリア 100ml", qty: 1, unit: "本", price: 1280 }
    ],
    steps: [
      { title: "墨付けする", body: "桐集成材に、さしがねでコースターの正方形を描きます。", work: 10, photo: "mark" },
      { title: "カットする", body: "線の外側をのこぎりでまっすぐ切ります。", work: 20, photo: "cut" },
      { title: "角を丸めて研磨", body: "四隅を丸め、表面と断面を#240まで研磨します。", work: 25, photo: "sand" },
      { title: "オイル仕上げ", body: "食品用オイルを塗り、余分を拭き取って乾燥させれば完成です。", work: 10, dry: 120, photo: "finish" }
    ]
  },
  {
    id: "phone-stand", title: "シンプルなスマホスタンド", category: "interior", level: 1, createdAt: "2026-12-06",
    tags: ["初心者向け", "電動工具なし", "デスク"],
    summary: "2枚の板を接着するだけのスマホスタンド。動画を見るときや充電中の置き場所にちょうどいい角度です。",
    points: ["背板の角度は約70度が見やすい", "接着面はクランプでしっかり圧着する", "底に滑り止めを貼るとずれない"],
    tools: ["saw", "measure", "sandpaper", "clamp", "brush"],
    dims: [
      { key: "W", label: "幅", min: 80, max: 160, step: 5, def: 120, unit: "mm" }
    ],
    parts: d => [
      { name: "台座", stock: "sx16_6", len: d.W, wid: 90, qty: 1 },
      { name: "背板", stock: "sx16_6", len: d.W, wid: 120, qty: 1 },
      { name: "ストッパー", stock: "sx16_6", len: d.W, wid: 20, qty: 1 }
    ],
    size: d => ({ w: d.W, d: 90, h: 120 }),
    hardware: [
      { name: "木工用ボンド", spec: "180g", qty: 1, unit: "本", price: 398 },
      { name: "滑り止めゴム", spec: "10mm角 8個入", qty: 1, unit: "袋", price: 198 },
      { name: "オイルフィニッシュ", spec: "クリア 200ml", qty: 1, unit: "缶", price: 1180 }
    ],
    steps: [
      { title: "部材をカット", body: "木取り図を見ながら台座・背板・ストッパーを切り出します。", work: 20, photo: "cut" },
      { title: "研磨する", body: "表面と角を研磨し、手触りをなめらかにします。", work: 15, photo: "sand" },
      { title: "接着する", body: "背板を約70度に傾けて台座に接着し、クランプで固定します。ストッパーも接着します。", work: 15, dry: 60, photo: "clamp" },
      { title: "仕上げ", body: "オイルを塗って乾かし、底に滑り止めを貼って完成です。", work: 10, dry: 60, photo: "finish" }
    ]
  },
  {
    id: "bookshelf", title: "1×10材のオープン本棚", category: "storage", level: 2, createdAt: "2026-12-07",
    tags: ["本棚", "リビング", "2列収納"],
    summary: "幅の広い1×10材で組む、2列のオープン本棚。棚板の段数や幅を変えれば、文庫本から大型の雑誌までぴったり収まります。",
    points: ["棚板は側板と中仕切りの間に入れるので、寸法は「内寸」で考える", "背面に幕板を2本入れると、ゆがみ（菱形に倒れる力）に強くなる", "高さ900mm以上なら転倒防止ベルトで壁に固定する"],
    cautions: ["本を詰めると想像以上に重くなるため、棚板の幅は450mm以内にすると、たわみにくくなります"],
    tools: ["driver", "saw", "measure", "square", "sandpaper", "clamp", "brush"],
    dims: [
      { key: "W", label: "全体の幅", min: 600, max: 1000, step: 10, def: 900, unit: "mm" },
      { key: "H", label: "全体の高さ", min: 600, max: 1200, step: 10, def: 900, unit: "mm" },
      { key: "n", label: "段数", min: 2, max: 5, step: 1, def: 3, unit: "段" }
    ],
    parts: d => [
      { name: "側板", stock: "sx110_6", len: d.H, qty: 2 },
      { name: "天板・地板", stock: "sx110_6", len: d.W - 38, qty: 2 },
      { name: "中仕切り", stock: "sx110_6", len: d.H - 38, qty: 1 },
      { name: "棚板", stock: "sx110_6", len: Math.floor((d.W - 57) / 2), qty: (d.n - 1) * 2 },
      { name: "背面の幕板", stock: "sx14_6", len: d.W - 38, qty: 2 }
    ],
    size: d => ({ w: d.W, d: 235, h: d.H }),
    hardware: [
      { name: "コーススレッド", spec: "3.8×41mm 50本入", qty: d => Math.ceil((16 + (d.n - 1) * 8) / 50), unit: "箱", price: 348 },
      { name: "木工用ボンド", spec: "180g", qty: 1, unit: "本", price: 398 },
      { name: "水性ステイン", spec: "ダークブラウン 300ml", qty: 1, unit: "缶", price: 1180 },
      { name: "家具転倒防止ベルト", spec: "2本入", qty: 1, unit: "セット", price: 698 }
    ],
    steps: [
      { title: "部材をカットする", body: "木取り図を見ながら、側板・天板・地板・中仕切り・棚板・幕板を切り出します。棚板は同じ長さのものを同時に測ると、そろえやすくなります。", work: 50, photo: "cut" },
      { title: "棚の位置に印を付ける", body: "側板と中仕切りを並べてクランプで固定し、さしがねで棚板の位置を一度に墨付けします。左右で高さがずれるのを防げます。", work: 20, photo: "mark" },
      { title: "研磨して塗装する", body: "組み立て前に#180で研磨し、ステインを塗ります。組んでからでは塗りにくい内側の角まで、きれいに仕上がります。", work: 40, dry: 90, photo: "paint" },
      { title: "外枠を組む", body: "側板で天板と地板をはさみ、ボンドを塗ってからビスで固定します。さしがねで4つの角が直角になっているか確認します。", work: 40, photo: "screw" },
      { title: "中仕切りと棚板を固定する", body: "中仕切りを中央に入れて固定し、印に合わせて棚板を左右に取り付けます。", work: 50, photo: "assemble" },
      { title: "幕板を付けて設置する", body: "背面の上下に幕板をビス留めしてゆがみを防ぎます。設置場所に置き、転倒防止ベルトで壁に固定して完成です。", work: 25, photo: "install" }
    ]
  },
  {
    id: "low-table", title: "ヘアピンレッグのローテーブル", category: "furniture", level: 1, createdAt: "2026-12-08",
    tags: ["リビング", "初心者向け", "アイアン脚"],
    summary: "厚みのある杉板をつないだ天板に、市販のヘアピンレッグを付けるだけのローテーブル。脚はビス留めなので、はじめてでも半日で完成します。",
    points: ["天板材は反りの向きが交互になるように並べる", "補強桟は天板の幅より少し短くして、横から見えないようにする", "脚は天板の角から50mmほど内側に付けるとぐらつきにくい"],
    tools: ["driver", "saw", "measure", "sandpaper", "clamp", "brush"],
    dims: [
      { key: "L", label: "天板の長さ", min: 700, max: 1200, step: 10, def: 1000, unit: "mm" },
      { key: "n", label: "天板の枚数（1枚 幅180mm）", min: 2, max: 3, step: 1, def: 3, unit: "枚" }
    ],
    parts: d => [
      { name: "天板材", stock: "sugi180", len: d.L, qty: d.n },
      { name: "補強桟", stock: "taruki", len: d.n * 180 - 60, qty: 3 }
    ],
    size: d => ({ w: d.L, d: d.n * 180, h: 430 }),
    hardware: [
      { name: "ヘアピンレッグ", spec: "高さ400mm 4本セット", qty: 1, unit: "セット", price: 4980 },
      { name: "木工用ボンド", spec: "500g", qty: 1, unit: "本", price: 598 },
      { name: "コーススレッド", spec: "3.8×51mm 50本入", qty: 1, unit: "箱", price: 398 },
      { name: "オイルステイン", spec: "ナチュラル 300ml", qty: 1, unit: "缶", price: 1280 }
    ],
    steps: [
      { title: "天板材を並べて切る", body: "杉材を並べて木目の見え方を決め、木取り図どおりの長さに切りそろえます。", work: 30, photo: "cut" },
      { title: "補強桟でつなぐ", body: "裏返して補強桟を3本渡し、ボンドとビスで天板材を1枚につなぎます。クランプで締めると継ぎ目にすき間ができません。", work: 40, dry: 60, photo: "clamp" },
      { title: "研磨する", body: "表面を#120→#240の順に研磨し、角を軽く丸めます。", work: 30, photo: "sand" },
      { title: "塗装する", body: "オイルステインを塗り、10分ほどおいてから余分をウエスで拭き取ります。", work: 20, dry: 120, photo: "paint" },
      { title: "脚を取り付ける", body: "天板を裏返し、角から50mm内側に脚を当てて付属のビスで固定します。表に返してがたつきがないか確認して完成です。", work: 20, photo: "screw" }
    ]
  },
  {
    id: "apple-crate", title: "りんご箱風スタッキングボックス", category: "storage", level: 1, createdAt: "2026-12-05",
    tags: ["初心者向け", "見せる収納", "積み重ね"],
    summary: "昔ながらのりんご箱をお手本にした木箱。同じサイズで複数作れば、積み重ねて棚にしたり、横に並べてベンチ代わりにしたりできます。",
    points: ["複数作るときは、同じ部材をまとめて切ると寸法がそろう", "底板どうしの間は5mmほど空けると湿気がこもりにくい", "ヴィンテージ風にするなら、ステインを塗る前にワイヤーブラシで木目を立てる"],
    tools: ["driver", "saw", "measure", "square", "sandpaper", "brush"],
    dims: [
      { key: "L", label: "長さ", min: 400, max: 650, step: 10, def: 610, unit: "mm" },
      { key: "D", label: "奥行き", min: 250, max: 330, step: 10, def: 300, unit: "mm" },
      { key: "n", label: "作る個数", min: 1, max: 4, step: 1, def: 2, unit: "個" }
    ],
    parts: d => [
      { name: "側板", stock: "sx16_6", len: d.L, qty: d.n * 4 },
      { name: "妻板", stock: "pine300", len: 280, wid: d.D - 38, qty: d.n * 2 },
      { name: "底板", stock: "sx16_6", len: d.L - 38, qty: d.n * Math.ceil(d.D / 145) }
    ],
    size: d => ({ w: d.L, d: d.D, h: 280 }),
    hardware: [
      { name: "コーススレッド", spec: "3.8×38mm 50本入", qty: d => Math.ceil(d.n * 28 / 50), unit: "箱", price: 328 },
      { name: "水性ステイン", spec: "ヴィンテージブラウン 300ml", qty: 1, unit: "缶", price: 1180 }
    ],
    steps: [
      { title: "部材をまとめて切る", body: "木取り図を見ながら、側板・妻板・底板を個数分まとめて切り出します。", work: 40, photo: "cut" },
      { title: "研磨して塗装する", body: "切り口のささくれを研磨し、ステインを塗って乾かします。", work: 30, dry: 60, photo: "paint" },
      { title: "妻板に側板を付ける", body: "妻板2枚を立て、側板を上下2段ずつビス留めします。さしがねで直角を確認しながら進めます。", work: 30, photo: "screw" },
      { title: "底板を張る", body: "箱を裏返し、底板を5mm間隔で並べてビス留めします。", work: 20, photo: "assemble" }
    ]
  },
  {
    id: "shoe-rack", title: "すのこ風2段シューズラック", category: "storage", level: 1, createdAt: "2026-11-24",
    tags: ["玄関", "初心者向け", "すのこ"],
    summary: "垂木の枠に1×4材を並べた、通気性のよいシューズラック。玄関の幅に合わせて長さを変えられ、段数を増やせば収納力もアップします。",
    points: ["棚板のすき間は10mmほど空けると、泥が下に落ちやすい", "下の段は床から30mm浮かせると掃除がしやすい", "脚の長さをそろえるため、4本はまとめて切る"],
    tools: ["driver", "saw", "measure", "square", "sandpaper", "brush"],
    dims: [
      { key: "W", label: "幅", min: 400, max: 900, step: 10, def: 600, unit: "mm" },
      { key: "n", label: "段数（1段 高さ220mm）", min: 2, max: 3, step: 1, def: 2, unit: "段" }
    ],
    parts: d => [
      { name: "脚", stock: "taruki", len: d.n * 220 + 30, qty: 4 },
      { name: "棚受けの桟", stock: "taruki", len: 287, qty: d.n * 2 },
      { name: "棚板", stock: "sx14_6", len: d.W, qty: d.n * 3 }
    ],
    size: d => ({ w: d.W, d: 287, h: d.n * 220 + 30 }),
    hardware: [
      { name: "コーススレッド", spec: "3.3×32mm 50本入", qty: d => Math.ceil(d.n * 20 / 50), unit: "箱", price: 298 },
      { name: "水性ウレタンニス", spec: "クリア 300ml", qty: 1, unit: "缶", price: 1380 }
    ],
    steps: [
      { title: "部材をカットする", body: "木取り図を見ながら、脚・棚受けの桟・棚板を切り出します。", work: 30, photo: "cut" },
      { title: "側面の枠を作る", body: "脚2本に棚受けの桟を各段の高さでビス留めし、左右の枠を2つ作ります。", work: 30, photo: "screw" },
      { title: "棚板を張る", body: "左右の枠に棚板を3枚ずつ、10mm間隔で並べてビス留めします。", work: 30, photo: "assemble" },
      { title: "仕上げ塗装", body: "全体を研磨し、ニスを2回塗りします。靴の汚れが染み込みにくくなります。", work: 30, dry: 180, photo: "paint" }
    ]
  },
  {
    id: "work-desk", title: "2×4材のシンプルなワークデスク", category: "furniture", level: 2, createdAt: "2026-11-30",
    tags: ["在宅ワーク", "デスク", "2×4材"],
    summary: "集成材の天板と2×4材の脚で作る、在宅ワーク向けのデスク。幅と高さを部屋や体格に合わせて決められるのが、手作りならではの良さです。",
    points: ["天板の高さは「身長 × 0.25 − 0.5」cm前後が作業しやすい目安", "脚と幕板の接合部はボンドを併用すると、揺れが大きく減る", "足元の貫は床から100mmほどの高さにすると足が当たりにくい"],
    cautions: ["パソコンやモニターを載せるため、組み立て後に天板を手で揺すってぐらつきがないか必ず確認してください"],
    tools: ["driver", "saw", "measure", "square", "sander", "clamp", "brush"],
    dims: [
      { key: "W", label: "幅", min: 900, max: 1500, step: 10, def: 1200, unit: "mm" },
      { key: "H", label: "高さ", min: 680, max: 740, step: 5, def: 720, unit: "mm" }
    ],
    parts: d => [
      { name: "天板", stock: "pine450l", len: d.W, wid: 450, qty: 1 },
      { name: "脚", stock: "sx24_6", len: d.H - 18, qty: 4 },
      { name: "幕板（前後）", stock: "sx24_6", len: d.W - 200, qty: 2 },
      { name: "幕板（左右）", stock: "sx24_6", len: 290, qty: 2 },
      { name: "足元の貫", stock: "sx24_6", len: d.W - 200, qty: 1 }
    ],
    size: d => ({ w: d.W, d: 450, h: d.H }),
    hardware: [
      { name: "コーススレッド", spec: "4.2×65mm 50本入", qty: 1, unit: "箱", price: 498 },
      { name: "コーススレッド", spec: "3.8×32mm 50本入", qty: 1, unit: "箱", price: 328 },
      { name: "木工用ボンド", spec: "500g", qty: 1, unit: "本", price: 598 },
      { name: "水性塗料", spec: "マットブラック 0.7L", qty: 1, unit: "缶", price: 1680 },
      { name: "オイルステイン", spec: "ライトオーク 300ml", qty: 1, unit: "缶", price: 1280 }
    ],
    steps: [
      { title: "部材をカットする", body: "木取り図どおりに脚・幕板・貫を切り出します。天板はホームセンターで幅にカットしてもらうと正確です。", work: 50, photo: "cut" },
      { title: "研磨して塗装する", body: "脚と幕板はマットブラック、天板はオイルステインで塗り分けます。", work: 60, dry: 120, photo: "paint" },
      { title: "左右の脚を組む", body: "脚2本を幕板（左右）でつなぎ、ボンドとビスで固定します。左右で同じものを2つ作ります。", work: 40, photo: "screw" },
      { title: "前後の幕板と貫でつなぐ", body: "前後の幕板と足元の貫で左右の脚をつなぎます。さしがねで直角を確認しながら固定します。", work: 50, photo: "assemble" },
      { title: "天板を固定する", body: "天板を裏返して置き、その上に脚の枠を載せて、幕板の内側から斜めにビスを打って固定します。", work: 30, photo: "drill" }
    ]
  },
  {
    id: "monitor-stand", title: "デスクを広く使えるモニター台", category: "interior", level: 1, createdAt: "2026-12-03",
    tags: ["在宅ワーク", "初心者向け", "デスク"],
    summary: "集成材の天板にコの字のアイアン脚を付けるだけのモニター台。下にキーボードや小物をしまえて、机の上がすっきり片付きます。",
    points: ["奥行きはモニターの台座より30mm以上大きくする", "脚は天板の端から20mmほど内側に付けると見た目がきれい", "天板の裏に滑り止めフェルトを貼らず、脚の底に貼ると机を傷つけない"],
    tools: ["driver", "saw", "measure", "sandpaper", "brush"],
    dims: [
      { key: "W", label: "幅", min: 450, max: 900, step: 10, def: 700, unit: "mm" },
      { key: "D", label: "奥行き", min: 200, max: 300, step: 10, def: 250, unit: "mm" }
    ],
    parts: d => [{ name: "天板", stock: "pine300", len: d.W, wid: d.D, qty: 1 }],
    size: d => ({ w: d.W, d: d.D, h: 118 }),
    hardware: [
      { name: "アイアン脚（コの字）", spec: "高さ100mm 2本組", qty: 1, unit: "組", price: 2480 },
      { name: "トラスタッピングビス", spec: "4×13mm 20本入", qty: 1, unit: "袋", price: 198 },
      { name: "オイルステイン", spec: "ウォルナット 100ml", qty: 1, unit: "缶", price: 780 },
      { name: "フェルトシール", spec: "丸型 16個入", qty: 1, unit: "袋", price: 198 }
    ],
    steps: [
      { title: "天板を切る", body: "集成材を幅と奥行きに合わせて切ります。切り口は#180で研磨して角を整えます。", work: 20, photo: "cut" },
      { title: "塗装する", body: "オイルステインを塗り、余分を拭き取って乾かします。", work: 15, dry: 60, photo: "paint" },
      { title: "脚を取り付ける", body: "天板を裏返し、端から20mm内側に脚を当てて、下穴を開けてからビスで固定します。", work: 15, photo: "screw" },
      { title: "フェルトを貼って設置", body: "脚の底にフェルトを貼り、机に置いて完成です。", work: 5, photo: "install" }
    ]
  }
];

const TOOLS = [
  { id: "driver",      name: "電動ドライバードリル", short: "ドライバードリル", level: 1, type: "電動工具", price: "8,000〜20,000円", note: "ビス留めと穴あけの両方に使える、DIYの最初の1台。トルク調整付きがおすすめ。" },
  { id: "saw",         name: "両刃のこぎり／替刃式のこぎり", short: "のこぎり", level: 1, type: "手工具", price: "1,500〜3,000円", note: "細かな直線カットに。替刃式なら切れ味が落ちても安心。" },
  { id: "measure",     name: "コンベックス（メジャー）", short: "メジャー", level: 1, type: "計測", price: "800〜2,000円", note: "5.5m・幅25mmのものが扱いやすい。" },
  { id: "sandpaper",   name: "紙やすり（#120〜#400）", short: "紙やすり", level: 1, type: "仕上げ", price: "300〜600円", note: "粗い番手から細かい番手へ順に使う。当て木を使うと平らに削れる。" },
  { id: "brush",       name: "刷毛・ウエス", short: "刷毛・ウエス", level: 1, type: "塗装", price: "300〜1,000円", note: "水性塗料用と油性用で分けて使う。" },
  { id: "level",       name: "水平器", short: "水平器", level: 1, type: "計測", price: "500〜2,000円", note: "棚の取り付けや家具の水平確認に必須。" },
  { id: "cutter",      name: "カッターナイフ", short: "カッター", level: 1, type: "手工具", price: "300〜1,000円", note: "シート・薄板のカットに。刃はこまめに折って使う。" },
  { id: "scissors",    name: "裁ちばさみ", short: "裁ちばさみ", level: 1, type: "手工具", price: "1,000〜3,000円", note: "生地のカット用。紙と兼用しない。" },
  { id: "squeegee",    name: "スキージー（ヘラ）", short: "スキージー", level: 1, type: "仕上げ", price: "200〜500円", note: "リメイクシートの空気抜きに。" },
  { id: "drill",       name: "木工用ドリルビット", short: "ドリルビット", level: 2, type: "アクセサリ", price: "500〜2,500円", note: "下穴・ダボ穴・大径の穴あけに。電動ドライバードリルに取り付けて使う。" },
  { id: "clamp",       name: "クランプ", short: "クランプ", level: 2, type: "固定", price: "600〜2,000円／個", note: "接着中の固定や正確なカットに。2個以上あると作業が安定する。" },
  { id: "sander",      name: "電動サンダー", short: "電動サンダー", level: 2, type: "電動工具", price: "4,000〜12,000円", note: "広い面の研磨を短時間で。集塵機能付きが室内向き。" },
  { id: "square",      name: "さしがね／スコヤ", short: "さしがね", level: 2, type: "計測", price: "800〜2,500円", note: "直角の確認と墨付けに。" },
  { id: "tacker",      name: "ガンタッカー", short: "ガンタッカー", level: 2, type: "手工具", price: "1,500〜3,500円", note: "布張りや薄板の固定に。" },
  { id: "sawguide",    name: "ソーガイド", short: "ソーガイド", level: 2, type: "治具", price: "2,000〜4,500円", note: "のこぎりで正確な直角・45度カットができる。" },
  { id: "wirebrush",   name: "ワイヤーブラシ", short: "ワイヤーブラシ", level: 2, type: "仕上げ", price: "300〜800円", note: "エイジング加工や錆落としに。" },
  { id: "jigsaw",      name: "ジグソー", short: "ジグソー", level: 3, type: "電動工具", price: "6,000〜15,000円", note: "曲線カットや板の中をくり抜く作業に。" },
  { id: "circularsaw", name: "丸ノコ", short: "丸ノコ", level: 3, type: "電動工具", price: "10,000〜25,000円", note: "長い直線カットを素早く。安全カバーと保護メガネ必須。" }
];

const FAQS = [
  { cat: "はじめての方", q: "工具をまったく持っていません。最初に何を揃えればいいですか？", a: "まずは「のこぎり」「メジャー」「紙やすり」「刷毛」があれば、コースターやスマホスタンドなど電動工具なしの作品が作れます。そこに「電動ドライバードリル」を加えると、作れる作品が一気に増えます。「工具から探す」で、手持ちの工具で作れる作品を確認できます。" },
  { cat: "はじめての方", q: "賃貸住宅でもDIYできますか？", a: "できます。突っ張り式の柱（ディアウォール等）、置くだけの家具、リメイクシートなど、壁や床を傷つけない方法を選べば原状回復が可能です。作品一覧で「賃貸OK」タグを検索してみてください。" },
  { cat: "はじめての方", q: "難易度の「はじめて」「ふつう」「じっくり」の違いは？", a: "「はじめて」は直線カットとビス留め・接着だけで作れる作品、「ふつう」は穴あけや塗装の工程が加わる作品、「じっくり」は電動工具を複数使い、1日以上かかる作品の目安です。" },
  { cat: "材料・費用", q: "材料費の目安はどのように計算していますか？", a: "作品ごとの部品寸法から必要な木材の本数を計算し、金物・塗料などの価格と合わせて算出しています。価格は一般的なホームセンターの店頭価格（税込）を参考にした目安です。" },
  { cat: "材料・費用", q: "木材はどこで買うのがおすすめですか？", a: "初めての方はカットサービスのあるホームセンターがおすすめです。木取り図を印刷して持っていけば、その場で希望サイズに切ってもらえます。" },
  { cat: "材料・費用", q: "SPF材と集成材はどう使い分けますか？", a: "SPF材（2×4材など）は安価で加工しやすく、棚や柱などの構造材に向いています。集成材は反りが少なく表面がきれいなので、天板や棚板など見える部分に適しています。" },
  { cat: "作業・安全", q: "作業中の騒音が心配です。", a: "電動工具は日中（9〜18時頃）に使い、マンションでは床に厚手のマットを敷くと振動が伝わりにくくなります。木材カットをホームセンターに任せるだけでも騒音は大きく減らせます。" },
  { cat: "作業・安全", q: "塗装は室内でしても大丈夫ですか？", a: "水性塗料であれば、換気をしながら室内でも作業できます。床に新聞紙やマスカーを敷き、窓を2か所開けて空気の通り道を作りましょう。油性塗料は屋外での作業をおすすめします。" },
  { cat: "作業・安全", q: "ビスを打つと木が割れてしまいます。", a: "木口（板の端）から20mm以上離して打つ、ビス径より細いドリルで下穴を開ける、の2点で割れはほとんど防げます。硬い木材ほど下穴が重要です。" },
  { cat: "サイトの使い方", q: "木取り図とは何ですか？", a: "1本（1枚）の木材から、どの部品をどの位置で切り出すかを示した図です。「木取り図メーカー」で寸法を入力すると、必要な木材の本数と切り出し方を自動で作成し、印刷やPNG画像での保存ができます。のこぎりの刃の厚み（3mm）も考慮しています。" },
  { cat: "サイトの使い方", q: "制作モードのタイマーは、ページを閉じても続きますか？", a: "はい。タイマーの終了予定時刻をブラウザに保存しているため、ページを閉じたり再読み込みしたりしても、残り時間が正しく引き継がれます。" },
  { cat: "サイトの使い方", q: "お気に入りや買い物リストはどこに保存されますか？", a: "お気に入り・買い物リスト・作業の進み具合・木取り図の寸法などは、お使いのブラウザ内（LocalStorage）に保存されます。会員登録は不要ですが、別の端末やブラウザとは共有されません。" },
  { cat: "サイトの使い方", q: "作品の作り方について質問したいです。", a: "お問い合わせフォームから「作り方について」を選んでご連絡ください。作品名を添えていただくとスムーズにご案内できます。" }
];
