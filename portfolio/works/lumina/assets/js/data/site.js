/*
 * 劇場の基本情報・料金・スクリーン・キャンペーン
 * ※「ルミナシネマズ港灯」は架空の映画館です。所在地・電話番号等は実在しません。
 */
window.LUMINA = window.LUMINA || {};
window.LUMINA.site = {
  name: "ルミナシネマズ港灯",
  nameEn: "LUMINA CINEMAS MINATOAKARI",
  tagline: "光が、物語の席に座る。",
  address: "〒000-0000 港灯市 灯台通り 1-8 ハーバーテラス 5F",
  tel: "000-000-0000（デモ）",
  hours: [
    { label: "劇場営業時間", value: "8:30〜最終回終映まで" },
    { label: "チケットカウンター", value: "8:30〜最終回開映20分後まで" },
    { label: "コンセッション（売店）", value: "8:30〜最終回開映時刻まで" },
    { label: "ラウンジ「アンバー」", value: "10:00〜22:00（L.O. 21:30）" }
  ],
  access: [
    { line: "港灯ライン「灯台通り駅」", detail: "2番出口から徒歩3分（屋根付き連絡通路あり）" },
    { line: "臨海シーサイド線「港灯中央駅」", detail: "東口から徒歩8分" },
    { line: "市営バス「ハーバーテラス前」", detail: "下車すぐ" }
  ],
  parking: {
    name: "ハーバーテラス立体駐車場（約850台）",
    hours: "7:30〜26:00",
    rate: "最初の1時間 無料／以降30分ごとに300円",
    validation: [
      { cond: "映画鑑賞のお客様", benefit: "4時間無料（チケットカウンターで駐車券をご提示ください）" },
      { cond: "LUMINA CLUB 会員", benefit: "5時間無料" },
      { cond: "LUMINA MAX・180分以上の作品", benefit: "さらに1時間延長" }
    ],
    note: "車高2.1mまで。EV充電器は2階に8台設置しています。"
  },
  screens: [
    { no: 1, name: "SCREEN 1", label: "LUMINA MAX", rows: 14, cols: 24, premiumRows: ["N"], wheelchair: 4, feature: "幅22mの湾曲スクリーンと天井スピーカーを備えた当館最大のシアター。" },
    { no: 2, name: "SCREEN 2", label: "グランドシアター", rows: 12, cols: 20, premiumRows: ["L"], wheelchair: 2, feature: "最後列はプレミアムシート。3D上映にも対応。" },
    { no: 3, name: "SCREEN 3", label: "グランドシアター", rows: 12, cols: 20, premiumRows: [], wheelchair: 2, feature: "3D上映対応。段差の大きいスタジアム型の客席。" },
    { no: 4, name: "SCREEN 4", label: "スタンダード", rows: 10, cols: 16, premiumRows: [], wheelchair: 2, feature: "ゆとりのある前後間隔110cm。" },
    { no: 5, name: "SCREEN 5", label: "スタンダード", rows: 10, cols: 16, premiumRows: [], wheelchair: 2, feature: "親子室（防音ガラス付き）を併設。" },
    { no: 6, name: "SCREEN 6", label: "スタンダード", rows: 10, cols: 16, premiumRows: [], wheelchair: 2, feature: "音響を重視した吸音設計のシアター。" },
    { no: 7, name: "SCREEN 7", label: "シネサロン", rows: 8, cols: 14, premiumRows: ["H"], wheelchair: 1, feature: "全席リクライニング。名作・特集上映が中心。" },
    { no: 8, name: "SCREEN 8", label: "シネサロン", rows: 8, cols: 12, premiumRows: [], wheelchair: 1, feature: "少人数の特集上映や舞台挨拶にも使われる小劇場。" }
  ],
  ticketTypes: [
    { id: "general", label: "一般", price: 2000, discountable: true },
    { id: "college", label: "大学生・専門学校生", price: 1500, discountable: true, note: "学生証のご提示が必要です" },
    { id: "highschool", label: "高校生", price: 1000, note: "学生証のご提示が必要です" },
    { id: "child", label: "中学生・小学生・幼児（3歳以上）", price: 1000 },
    { id: "senior", label: "シニア（60歳以上）", price: 1300, note: "年齢確認書類のご提示が必要です" },
    { id: "disability", label: "障がい者割引", price: 1000, note: "付き添いの方1名まで同料金。手帳のご提示が必要です" },
    { id: "member", label: "LUMINA CLUB 会員", price: 1500, discountable: true, note: "会員証のご提示が必要です" }
  ],
  surcharges: {
    "3D": { label: "3D上映", price: 400, note: "3Dメガネをお持ちの方は100円引き" },
    "LUMINA MAX": { label: "LUMINA MAX", price: 500 },
    premium: { label: "プレミアムシート", price: 1000 }
  },
  discountDays: [
    { id: "firstday", label: "ファーストデイ（毎月1日）", price: 1300 },
    { id: "wednesday", label: "水曜サービスデイ（毎週水曜）", price: 1300 },
    { id: "late", label: "レイトショー（20:00以降の開映回）", price: 1500 }
  ],
  campaigns: [
    {
      id: "winter-anniv", title: "冬の名作アンコール", period: "2026年12月18日〜2027年1月31日",
      image: "assets/images/hero/hero-curtain.jpg",
      text: "公開25周年の『千と千尋の神隠し』『ハリー・ポッターと賢者の石』をはじめ、劇場でもう一度観たい名作を日替わりでお届けします。",
      link: "movies.html?status=soon"
    },
    {
      id: "pair-seat", title: "ふたりシート先行販売", period: "2027年1月8日〜2月14日",
      image: "assets/images/theater/seats-velvet.jpg",
      text: "SCREEN 1・2の最後列にある肘掛けを上げられる2人掛けシート。会員の方は一般販売の2日前から予約できます。",
      link: "membership.html#benefits"
    },
    {
      id: "family", title: "ファミリー上映", period: "毎週土・日の午前",
      image: "assets/images/experience/family-movie-night.jpg",
      text: "場内を少し明るく、音量を控えめにした上映回です。小さなお子さまが声を出しても大丈夫。ベビーカーのまま入場できます。",
      link: "schedule.html"
    }
  ],
  faq: [
    { cat: "チケット", q: "チケットは何日前から購入できますか?", a: "オンライン・劇場窓口ともに、上映日の2日前 0:00（劇場窓口は開館時）から販売します。LUMINA CLUB会員の方は3日前から購入できます。" },
    { cat: "チケット", q: "購入後に座席や上映回を変更できますか?", a: "オンラインで購入したチケットは、上映開始20分前までであればマイページから払い戻しのうえ再購入いただけます。劇場窓口での購入分はカウンターでご相談ください。" },
    { cat: "チケット", q: "何歳から料金がかかりますか?", a: "3歳以上のお子さまはチケットが必要です。3歳未満のお子さまは、保護者のひざの上でご覧いただく場合に限り無料です。" },
    { cat: "チケット", q: "年齢制限（PG12・R15+・R18+）について教えてください。", a: "PG12は12歳未満の方は保護者の助言・指導が適当、R15+は15歳以上、R18+は18歳以上の方のみご鑑賞いただけます。必要に応じて年齢確認書類をご提示いただく場合があります。" },
    { cat: "館内", q: "飲食物の持ち込みはできますか?", a: "館内のコンセッションでお求めいただいた商品をお持ち込みください。ペットボトル飲料などフタのできるお飲み物はお持ち込みいただけます。においの強い食べ物はご遠慮ください。" },
    { cat: "館内", q: "車いすで鑑賞できますか?", a: "全スクリーンに車いすスペースを設けています。オンライン予約では座席表の「車いす」マークの席をお選びください。多目的トイレは各フロアにございます。" },
    { cat: "館内", q: "字幕付き・音声ガイド付きの上映はありますか?", a: "邦画の一部で「日本語字幕付き」上映を行っています。スマートフォンアプリを使った音声ガイドに対応した作品もございます。上映スケジュールの「日本語字幕付き」表示をご確認ください。" },
    { cat: "館内", q: "上映中に途中退場・再入場はできますか?", a: "可能です。チケットの半券またはQRコードを入口スタッフにご提示ください。" },
    { cat: "駐車場", q: "駐車場の割引はありますか?", a: "映画をご鑑賞のお客様は4時間無料、LUMINA CLUB会員の方は5時間無料です。チケットカウンターで駐車券をご提示ください。" },
    { cat: "会員", q: "LUMINA CLUBの年会費はいくらですか?", a: "入会金500円・年会費1,000円（いずれも税込）です。入会特典として1回分の無料鑑賞ポイントを差し上げます。" },
    { cat: "会員", q: "ポイントの有効期限はありますか?", a: "ポイントは最後にご鑑賞された日から1年間有効です。ご鑑賞のたびに期限が延長されます。" }
  ]
};
