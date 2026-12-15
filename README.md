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

## デザインと情報設計の方針
- 配色：Warm Ivory（地）／Charcoal（文字・暗い面）／Gray（補足）／Accent Orange
- 朱色は「ボタン・Contact」と「受賞」だけに使い、ほかはチャコールとグレーで均一にそろえる（Von Restorff 効果：違うものだけが目に入る）
- 視覚的階層：名前 → 専門領域 → コピー → 作品の画面の順に大きさ・太さで差をつける
- まとまり（ゲシュタルト）：関連する情報は罫線と余白で1つのグループに、無関係な情報は大きな余白で分ける
- 認知負荷：作品説明は「目的・担当・デザイン・実装・技術」の5行に固定、実務／個人制作はラベルで区別
- ストーリー：各セクションの副題を「どんな人か → つくってきたもの → どう進めるか → どこで身につけたか → 何ができるか」とし、末尾の「Next」で次へつなぐ

## モーション
- すべて CSS（JavaScript はスクロール時に表示のきっかけを与えるだけ）
- ファーストビュー：名前 → 肩書き → コピー → 作品の順に現れ、視線を誘導
- 作品：大きな画面が開くように現れ、続いてサブ画面・スマホ画面。対応ブラウザではスクロールに合わせてわずかに動く
- ヘッダー下の細い線で、ページのどこまで読んだかを表示
- `prefers-reduced-motion: reduce` の環境、JavaScript 無効の環境では、動きなしで最初からすべて表示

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
portfolio/works/    ← 各作品のデモ
```

## ページ構成（2026.12 更新）
- `index.html` … 1ページ構成のトップ（About / Works / Process / Career / Skills / Contact）
- `case/park/` `case/lueur/` `case/tekoba/` … 代表作の詳細ページ（背景と目的・課題・デザインの意図・主な機能・実装のポイント・画面一覧）
- どちらも `node tools/build.js` で `assets/js/data.js` から生成します（`sitemap.xml` `robots.txt` も同時に生成）
- 作品の種類は「実務」「個人制作」「チーム制作」を色と線で区別。凡例には、掲載している作品に該当する種類だけを表示します
