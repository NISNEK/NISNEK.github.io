# KENSHIN KAWAGOE Portfolio

公開URL：https://nisnek.github.io/
川越 謙臣（Webデザイナー／フロントエンドエンジニア志望）のポートフォリオです。

## 使用言語・技術
- HTML5 / CSS3（Grid・レスポンシブ）/ JavaScript（ライブラリなし）
- Google Fonts：Archivo（英字）／Zen Kaku Gothic New（和文）
- イラストはすべて自作の SVG

## 構成
| セクション | 内容 |
| --- | --- |
| ファーストビュー | 職種・担当範囲・要点（実務／制作／受賞）・作品と連絡先への導線 |
| About | 仕事への考え方と実務経験、強み3つ |
| Works | 代表作3点（目的・課題・担当・工夫・実現したこと・使用技術・デモ／ソース）、その他の Web 作品、実務での制作、個人開発（MAKURIX） |
| Process | 課題の理解 → 設計 → デザイン・実装 → 動作確認 → 公開・改善 |
| Career | 職務経歴（実務）、受賞、学歴 |
| Skills | 技術ごとに「できること」と、実務／個人制作／学校の区別 |
| Contact | 連絡の目的、メール（件名入り）、アドレスのコピー、GitHub |

## 編集方法
掲載内容はすべて `assets/js/data.js` にまとまっています（事実として確認できる内容だけを記載）。
- 代表作 … `picks`（画像は `assets/img/works/<id>-800.webp` と `-1280.webp`）
- その他の作品 … `webWorks`（個人制作）／`jobWorks`（実務）／`makurix`
- 仕事の進め方 … `steps`
- 職務経歴・受賞・学歴 … `jobs` / `careerNote` / `awards` / `education`
- スキル … `skills`（`lv` に「実務」「個人制作」「学校」）
- 連絡先 … `contact`

## ファイル構成
```
index.html
404.html
assets/css/style.css
assets/js/data.js   ← 内容の編集はここ
assets/js/main.js
assets/img/         ← 写真・作品画像・OGP画像（ogp.png）
works/odaka/        ← 2023年の受賞時の観光サイト
portfolio/works/    ← 各作品のデモ
```
