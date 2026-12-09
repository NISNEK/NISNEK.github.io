/* DIYツール一覧（ハブ）：各ツールの状態をLocalStorageから表示 */
(() => {
  const shop = Shopping.data(), cmp = Compare.all(), tools = MyTools.get(), diag = store.get("tekoba:diagnosis", null);
  const ready = tools ? WORKS.filter(w => !missingTools(w, tools).length).length : null;
  const cards = [
    { href: "diagnosis.html", icon: "bulb", title: "おすすめ診断", text: "予算・時間・経験・工具の4つに答えるだけで、相性の良い作品を提案します。", feats: ["相性を100点満点で表示", "合う理由・足りない点を表示"], state: diag ? "前回の診断結果を表示できます" : "" },
    { href: "toolmatch.html", icon: "tool", title: "工具から探す", text: "持っている工具を選ぶと、今すぐ作れる作品と、足りない工具がわかります。", feats: ["あと1〜2点で作れる作品", "買うと作品が増える工具"], state: ready !== null ? `今の工具で ${ready} 作品が作れます` : "" },
    { href: "cutplan.html", icon: "calc", title: "木取り図メーカー", text: "寸法を入力すると、必要な木材の本数と切り出し方を自動で図にします。", feats: ["配置パターンを3通り比較", "自由入力・端材表示・印刷"], state: `${WORKS.filter(w => w.parts).length}作品＋自由入力に対応` },
    { href: "compare.html", icon: "filter", title: "作品比較", text: "迷っている2〜3作品の材料費・時間・難易度・工具・サイズを並べて比較。", feats: ["有利な値に★を表示", "共通の工具がわかる"], state: cmp.length ? `${cmp.length}作品を比較中` : "" },
    { href: "shopping.html", icon: "box", title: "買い物リスト", text: "作品ごとの材料をチェックリストで管理。購入状況と残りの金額を自動計算。", feats: ["購入状況を自動保存", "進捗率と残額を表示"], state: shop.works.length ? `${shop.works.length}作品の材料を管理中` : "" },
    { href: "mydiy.html", icon: "check", title: "マイDIY", text: "つくる作品ごとに、予算・買い物・制作の進み具合・完成写真と履歴をまとめて管理できます。", feats: ["予算と工具代の管理", "完成写真とメモを記録"], state: Object.keys(Projects.all()).length ? `${Object.keys(Projects.all()).length}作品を管理中` : "" },
    { href: "make.html", icon: "clock", title: "制作モード", text: "工程ごとの写真と説明を見ながら、作業・乾燥時間をタイマーで管理できます。", feats: ["一時停止・再開・リセット", "ページを閉じても時間を保持"], state: "" },
    { href: "tools.html#budget", icon: "yen", title: "材料費シミュレーター", text: "オリジナル作品の材料を自由に入力して、予算内に収まるかを確認できます。", feats: ["予算超過を警告", "掲載作品の材料を読み込み"], state: "" }
  ];
  $("#hub").innerHTML = cards.map(c => `<article class="hub-card reveal">
    <span class="hub-card__icon">${icon(c.icon)}</span>
    <h3><a href="${c.href}">${c.title}</a></h3>
    <p>${c.text}</p>
    ${c.state ? `<span class="badge badge--green" style="align-self:flex-start">${c.state}</span>` : ""}
    <ul>${c.feats.map(f => `<li>${f}</li>`).join("")}</ul>
  </article>`).join("");
  observeReveal($("#hub"));
})();
