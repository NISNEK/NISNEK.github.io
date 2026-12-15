# KENSHIN KAWAGOE Portfolio

公開URL：https://nisnek.github.io/
川越 謙臣（Webデザイナー／フロントエンドエンジニア志望）のポートフォリオです。

## 使用技術
- HTML / CSS / JavaScript（ライブラリなし）
- Node.js（`tools/build.js`：データから HTML を書き出すビルドスクリプト。外部パッケージ不要）
- Google Fonts：Archivo（欧文）／Zen Kaku Gothic New（和文）

## 内容を更新するには
1. `assets/js/data.js` を編集する（掲載内容はすべてここにあります）
2. `node tools/build.js` を実行する → `index.html` が書き出されます

本文はすべて `index.html` に書き出されるため、JavaScript が無効でも全情報を読めます。
`assets/js/main.js` はメニューの開閉・スクロール時の表示・現在地の表示・アドレスのコピーだけを担当します。

## デザインの方針
- 配色はアイボリー（地）・ネイビー（文字・暗い面）・朱色（ボタンなど行動を促す所だけ）の3色
- 作品を主役に：代表作3点は画像を大きく、作品ごとに異なるレイアウト（横長の大画面／文章と画像を左右に／画像の組み合わせ）
- その他の作品は、比率をそろえたサムネイル付きのインデックス
- 装飾は控えめに：動きはスクロール時のフェードのみ（「動きを減らす」設定では無効）

## 画像
- `assets/img/shots/`：作品の画面（PC は 760px・1440px 幅、スマートフォンは 520px 幅、一覧のサムネイルは 720×450）
- `assets/img/ogp.png`：SNS 共有用画像（1200×630）

## ファイル構成
```
index.html          ← tools/build.js が生成（直接編集しない）
404.html
assets/js/data.js   ← 内容の編集はここ
assets/js/main.js
assets/css/style.css
assets/img/
tools/build.js
works/odaka/        ← 2023年の受賞時の観光サイト
portfolio/works/    ← 各作品のデモ
```
