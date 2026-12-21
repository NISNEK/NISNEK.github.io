/* 周辺の案内図（外部の地図サービスに依存しない簡易SVGマップ）。
   ※架空の街の案内図です。サーバー導入時は Google Maps 等の埋め込みに置き換えられます。 */
(function () {
  "use strict";
  var L = window.LUMINA;
  L.mapSvg = function () {
    return '<svg viewBox="0 0 640 420" role="img" aria-labelledby="map-t map-d" style="width:100%;height:auto">' +
      '<title id="map-t">ルミナシネマズ港灯 周辺案内図</title>' +
      '<desc id="map-d">港灯ライン灯台通り駅の2番出口から北東へ徒歩3分。ハーバーテラスの5階に劇場があります。臨海シーサイド線港灯中央駅からは東口から徒歩8分です。</desc>' +
      '<rect width="640" height="420" fill="#1d1726"/>' +
      '<path d="M0 330 C140 300 260 360 400 330 S600 300 640 320 L640 420 L0 420Z" fill="#162232"/>' +
      '<text x="520" y="392" fill="#5d7391" font-size="14" font-family="sans-serif">港灯湾</text>' +
      '<g stroke="#33293f" stroke-width="18" fill="none" stroke-linecap="round"><path d="M40 210 H600"/><path d="M300 30 V320"/><path d="M80 60 L560 300"/></g>' +
      '<g fill="#7d7290" font-size="12" font-family="sans-serif"><text x="48" y="200">灯台通り</text><text x="308" y="48">港灯中央通り</text></g>' +
      '<path d="M20 120 H620" stroke="#a69db3" stroke-width="3" stroke-dasharray="14 8"/>' +
      '<text x="24" y="110" fill="#a69db3" font-size="12" font-family="sans-serif">港灯ライン</text>' +
      '<path d="M120 20 V400" stroke="#6f86a8" stroke-width="3" stroke-dasharray="14 8"/>' +
      '<text x="128" y="392" fill="#6f86a8" font-size="12" font-family="sans-serif">臨海シーサイド線</text>' +
      '<g><rect x="250" y="106" width="70" height="28" rx="4" fill="#2e2539" stroke="#a69db3"/><text x="285" y="125" fill="#f3ede4" font-size="12" text-anchor="middle" font-family="sans-serif">灯台通り駅</text></g>' +
      '<g><rect x="80" y="236" width="80" height="28" rx="4" fill="#2e2539" stroke="#6f86a8"/><text x="120" y="255" fill="#f3ede4" font-size="12" text-anchor="middle" font-family="sans-serif">港灯中央駅</text></g>' +
      '<path d="M310 134 Q330 170 392 172" stroke="#e9b86b" stroke-width="3" fill="none" stroke-dasharray="4 5"/>' +
      '<text x="318" y="160" fill="#e9b86b" font-size="11" font-family="sans-serif">2番出口 徒歩3分</text>' +
      '<path d="M160 250 Q260 280 392 220" stroke="#e9b86b" stroke-width="2" fill="none" stroke-dasharray="4 5" opacity=".7"/>' +
      '<text x="200" y="290" fill="#cfa868" font-size="11" font-family="sans-serif">東口 徒歩8分</text>' +
      '<g><rect x="392" y="150" width="150" height="80" rx="8" fill="#3a2a1a" stroke="#e9b86b" stroke-width="2"/>' +
      '<text x="467" y="182" fill="#f3ede4" font-size="14" font-weight="700" text-anchor="middle" font-family="sans-serif">ハーバーテラス</text>' +
      '<text x="467" y="204" fill="#e9b86b" font-size="12" text-anchor="middle" font-family="sans-serif">5F ルミナシネマズ</text>' +
      '<text x="467" y="220" fill="#a69db3" font-size="10" text-anchor="middle" font-family="sans-serif">P 立体駐車場</text></g>' +
      '<g transform="translate(560,40)"><circle r="16" fill="#2e2539" stroke="#7d7290"/><path d="M0 -10 L5 4 L0 1 L-5 4Z" fill="#f3ede4"/><text y="30" fill="#7d7290" font-size="10" text-anchor="middle" font-family="sans-serif">N</text></g>' +
      '</svg>';
  };
})();
