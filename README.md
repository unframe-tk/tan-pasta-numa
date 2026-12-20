# 短パスタ沼 — スパゲッティ以外のパスタ図鑑 —

噛んで驚く、3D立体造形標本。HTML / CSS / JS + JSON だけの静的サイトです（ビルド不要）。

## 構成

すべてのファイルを一番上に並べます（フォルダは使いません）。

```
index.html        … 一覧（トップ）
[id].html         … パスタごとのページ30枚（build.py で自動生成。例：penne.html → /penne で開く）
style.css / app.js
pastas.json       … 30種のデータ
[id].webp         … 30種の画像
og.jpg            … SNSでシェアしたときのプレビュー画像
sitemap.xml / robots.txt … Google向けの案内
build.py          … pastas.json からパスタのページと sitemap.xml を作り直すスクリプト
```

## データを直したとき

pastas.json を直したら、`python3 build.py` を実行して、出てきた .html と sitemap.xml も一緒に上げます。
（パスタのページは pastas.json の内容を書き写して作っているため）

## 手元で動かす

`index.html` をダブルクリックで開くと、データが読み込めません。フォルダの中でローカルサーバーを立ち上げます。

```
cd tan-pasta-numa
python3 -m http.server 8000
```

ブラウザで http://localhost:8000 を開く（Python がなければ `npx serve`）。詳細画面は `http://localhost:8000/#farfalle` のように開けます。

## 公開（Cloudflare Pages）

1. このフォルダを GitHub の新しいリポジトリに push
2. Cloudflare ダッシュボード → Workers & Pages → Create → Pages → Connect to Git でリポジトリを選ぶ
3. Framework preset: None ／ Build command: 空欄 ／ Build output directory: `/`
4. Save and Deploy

## 3Dイラストの差し替え

30種すべての画像が `[id].webp`（600×450、背景 #FAF9F6）として一番上に入っています。差し替えるときは同じファイル名で上書きするだけです。

- ファイル名は JSON の `id`（例：`farfalle.webp`, `mezze-maniche.webp`, `su-filindeu.webp`）
- 背景色は #FAF9F6、4:3 の横長、パスタが中央に収まる構図にすると、ページの地と継ぎ目なくなじみます

## データ項目（pastas.json）

| 項目 | 内容 |
|---|---|
| id | URLハッシュと画像名に使う英字ID |
| ja / it | 日本語名 / イタリア語名 |
| aliases | 検索用の別名・見た目ワード（ひらがなの読みも入れておくとヒットしやすい） |
| rarity | レア度1〜4（星の数。下に「スーパーで買える」などの買える場所を表示） |
| taste / fun | 美味・面白さ（1〜5） |
| copy | ひとこと超訳（食感が浮かぶ1行） |
| look | 見た目の分類（つつ・ねじねじ・くぼみ・ひらひら・ころころ・ぺらぺら） |
| tags | 食感タグ（例：ヒラヒラ、中心コリッ） |
| meaning / origin / size / boilTime / type | 基本情報（名前の意味・出身地・サイズ感・茹で時間の目安・主なタイプ） |
| memo / tip | 実食メモ（形が美味い理由）／鉄則 |
| sauces | 和風・チーズ・トマト・クリーム・オイル・ジェノベーゼ・濃厚ラグー・冷製サラダ・スープの順に [◎○△×, 短評] |
| wafu | 和風の根拠。basis が「実例」なら src（レシピのURL）と srcName、「推定」なら形からの推定 |
| similar / opposite | 「似た食感なら」「真逆の体験なら」で出すパスタの id |
| image | 画像のファイル名（[id].webp） |
