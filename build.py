"""pastas.json から、パスタごとのページ（penne.html など）と sitemap.xml を作る。

使い方:  python3 build.py
pastas.json を直したら、これを実行して出てきた .html と sitemap.xml を上げる。
"""
import json
from html import escape as e
from urllib.parse import quote

SITE = "https://tan-pasta-numa.pages.dev/"
FONTS = ("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600"
         "&family=Noto+Sans+JP:wght@400;500;700&family=Shippori+Mincho:wght@600;700;800&display=swap")

d = json.load(open("pastas.json", encoding="utf-8"))
P = d["pastas"]
BY = {p["id"]: p for p in P}
for i, p in enumerate(P):
    p["no"] = i + 1


def no(p):
    return f"No.{p['no']:02d}"


def kw(p):
    return p["ja"].replace("・", "")


def rarity(r):
    x = d["rarity"][str(r)]
    return (f'<span class="rarity r{r}"><span class="stars"><i>レア度</i>{e(x["label"])}</span>'
            f'<span class="buy">{e(x["where"])}</span></span>')


def img(p, cls, eager=False):
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<img class="{cls}" src="{e(p["image"])}" alt="{e(p["ja"])}" {load} '
            f'decoding="async" width="600" height="450">')


def next_card(p, label):
    return (f'<a class="next-card" href="{p["id"]}"><span class="label">{label}</span>{img(p, "img")}'
            f'<div class="name">{e(p["ja"])}</div><div class="why">{e("／".join(p["tags"]))}</div></a>')


def page(p):
    rows = []
    for s, (m, c) in zip(d["sauces"], p["sauces"]):
        best = "best" if m == "◎" else ""
        rows.append(f'<tr class="{best}"><td class="s">{e(s)}</td><td class="m">{m}</td><td class="c">{e(c)}</td></tr>')
    w = p.get("wafu", {})
    basis = (f'<p class="basis">和風の根拠　実例レシピあり（<a href="{e(w["src"])}" target="_blank" rel="noopener">'
             f'{e(w["srcName"])}</a>）</p>') if w.get("basis") == "実例" else ""
    spec = [("名前の意味", p["meaning"], ""), ("出身地", p["origin"], ""), ("サイズ感", p["size"], ""),
            ("茹で時間の目安", p["boilTime"], ""), ("主なタイプ", p["type"], "wide")]
    spec_html = "".join(f'<div class="{c}"><dt>{k}</dt><dd>{e(v)}</dd></div>' for k, v, c in spec)
    title = f'{p["ja"]}（{p["it"]}）とは？食感・合うソース・茹で時間 — 短パスタ沼'
    desc = f'{p["ja"]}（{p["it"]}）。{p["copy"]}{p["memo"]}'
    url = SITE + p["id"]
    google = "https://www.google.com/search?q=" + quote(kw(p) + " レシピ")
    return f'''<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{e(title)}</title>
  <meta name="description" content="{e(desc)}">
  <meta name="theme-color" content="#FAF9F6">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="短パスタ沼">
  <meta property="og:title" content="{e(p["ja"])} — 短パスタ沼">
  <meta property="og:description" content="{e(p["copy"])}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{SITE}og.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="{FONTS}" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body data-id="{p["id"]}">
  <article class="detail">
    {img(p, "hero-img", eager=True)}
    <div class="body">
      <p class="d-no">{no(p)}　{e(p["it"].upper())}</p>
      <h1 class="d-name">{e(p["ja"])}</h1>
      <p class="where">{rarity(p["rarity"])}</p>
      <p class="d-copy">{e(p["copy"])}</p>
      <p class="tags">{"<i>／</i>".join(e(t) for t in p["tags"])}</p>

      <section class="sec"><h2>食べ方別・相性表<small>PAIRING</small></h2>
        <table class="sauce-table">{"".join(rows)}</table>
        {basis}
      </section>

      <section class="sec"><h2>実食メモ＆コツ<small>NOTES</small></h2>
        <div class="memo"><p>{e(p["memo"])}</p><p class="rule"><b>鉄則</b>{e(p["tip"])}</p></div>
      </section>

      <section class="sec"><h2>このパスタのレシピを探す<small>RECIPES</small></h2>
        <ul class="recipes"><li><a href="{google}" target="_blank" rel="noopener"><span class="rt">Googleで「{e(kw(p))} レシピ」を探す</span><span>↗</span></a></li></ul>
      </section>

      <section class="sec"><h2>基本情報<small>SPEC</small></h2>
        <dl class="spec">{spec_html}</dl>
      </section>

      <section class="sec"><h2>次の1袋へ<small>NEXT</small></h2>
        <div class="next">{next_card(BY[p["similar"]], "似た食感なら")}{next_card(BY[p["opposite"]], "真逆の体験なら")}</div>
      </section>
    </div>
  </article>

  <div class="bottombar">
    <a href="./" class="btn back" aria-label="図鑑の一覧へ戻る">← 一覧</a>
    <button type="button" class="btn share" id="shareBtn">シェアする</button>
  </div>

  <div class="sheet" id="sheet" hidden>
    <div class="sheet-panel" role="dialog" aria-label="シェア">
      <p class="sheet-title">シェア</p>
      <a class="sheet-item" id="shareX" target="_blank" rel="noopener">X（旧Twitter）</a>
      <a class="sheet-item" id="shareLine" target="_blank" rel="noopener">LINE</a>
      <a class="sheet-item" id="shareFb" target="_blank" rel="noopener">Facebook</a>
      <button type="button" class="sheet-item" id="shareCopy">リンクをコピー</button>
      <button type="button" class="sheet-close" id="sheetClose">閉じる</button>
    </div>
  </div>

  <script src="app.js"></script>
</body>
</html>
'''


for p in P:
    open(f'{p["id"]}.html', "w", encoding="utf-8").write(page(p))

urls = [SITE] + [SITE + p["id"] for p in P]
open("sitemap.xml", "w", encoding="utf-8").write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n")
open("robots.txt", "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n")
print(f"{len(P)} pages + sitemap.xml + robots.txt")
