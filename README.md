# 短パスタ沼 — スパゲッティ以外のパスタ図鑑 —

噛んで驚く、3D立体造形標本。HTML / CSS / JS + JSON だけの静的サイトです（ビルド不要）。

## 構成

```
index.html
style.css
app.js
data/pastas.json   … 30種のデータ
images/3d/         … 3Dイラストを置く場所（[id].webp）
```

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

30種すべての画像が `images/3d/[id].webp`（600×450、背景 #FAF9F6）に入っています。差し替えるときは同じファイル名で上書きするだけです。

- ファイル名は JSON の `id`（例：`farfalle.webp`, `mezze-maniche.webp`, `su-filindeu.webp`）
- 背景色は #FAF9F6、4:3 の横長、パスタが中央に収まる構図にすると、ページの地と継ぎ目なくなじみます

## データ項目（data/pastas.json）

| 項目 | 内容 |
|---|---|
| id | URLハッシュと画像名に使う英字ID |
| ja / it | 日本語名 / イタリア語名 |
| aliases | 検索用の別名・見た目ワード（ひらがなの読みも入れておくとヒットしやすい） |
| rarity | 1〜4（ごく普通 / やや希少 / 稀 / 幻） |
| taste / fun | 美味・面白さ（1〜5） |
| copy | ひとこと超訳（食感が浮かぶ1行） |
| tags | 食感タグ（例：ヒラヒラ、中心コリッ） |
| meaning / origin / size / boilTime / type | 基本情報（名前の意味・出身地・サイズ感・茹で時間の目安・主なタイプ） |
| memo / tip | 実食メモ（形が美味い理由）／鉄則 |
| sauces | チーズ・トマト・クリーム・オイル・ジェノベーゼ・濃厚ラグー・冷製サラダ・スープの順に [◎○△×, 短評] |
| similar / opposite | 「似た食感なら」「真逆の体験なら」で出すパスタの id |
| image | 画像のパス（images/3d/[id].webp） |
