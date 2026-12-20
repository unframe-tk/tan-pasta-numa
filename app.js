(() => {
  'use strict';

  const SITE_URL = 'https://tan-pasta-numa.pages.dev/';
  const haptic = (p = 10) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 非対応 */ } };

  /* ================= 共通 ================= */
  let DATA = null;
  const BY_ID = {};
  const state = { q: '', rarity: 0, sauce: -1 };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ひらがな→カタカナ、全角半角・大小文字・記号・ヴ表記の揺れを吸収
  const norm = (s) => String(s).normalize('NFKC').toLowerCase()
    .replace(/[\u3041-\u3096]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0x60))
    .replace(/[・\s\-'’]/g, '').replace(/ヴァ/g, 'バ').replace(/ヴィ/g, 'ビ').replace(/ヴェ/g, 'ベ').replace(/ヴ/g, 'ブ');

  // 検索ワード：中黒を外したカタカナ名（例：メッツェ・マニケ → メッツェマニケ）
  const kw = (p) => p.ja.replace(/・/g, '');
  const no = (p) => `No.${String(p.no).padStart(2, '0')}`;
  const rarity = (r) => `<span class="rarity r${r}">${esc(DATA.rarity[r].label)}</span>`;
  const img = (p, cls) => `<img class="${cls}" src="${esc(p.image)}" alt="${esc(p.ja)}" loading="lazy" decoding="async" width="600" height="450">`;

  /* ================= 一覧 ================= */
  function chip(label, pressed, onClick) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = label;
    b.setAttribute('aria-pressed', String(pressed));
    b.addEventListener('click', () => { haptic(8); onClick(); });
    return b;
  }

  function renderChips() {
    const rc = $('rarityChips'); rc.innerHTML = '';
    rc.append(chip('すべて', state.rarity === 0, () => { state.rarity = 0; renderList(); }));
    [1, 2, 3, 4].forEach(r => rc.append(chip(DATA.rarity[r].label, state.rarity === r,
      () => { state.rarity = state.rarity === r ? 0 : r; renderList(); })));
    const sc = $('sauceChips'); sc.innerHTML = '';
    DATA.sauces.forEach((s, i) => sc.append(chip(s, state.sauce === i,
      () => { state.sauce = state.sauce === i ? -1 : i; renderList(); })));
  }

  const RANK = { '◎': 0, '○': 1, '△': 2, '×': 3 };
  // 和風だけは、実例のある◎に加えて、形から推定した○も出す
  const isWafu = () => DATA.sauces[state.sauce] === '和風';
  const ok = (m) => m === '◎' || (isWafu() && m === '○');

  function filtered() {
    const q = norm(state.q);
    return DATA.pastas.filter(p =>
      (!state.rarity || p.rarity === state.rarity) &&
      (state.sauce < 0 || ok(p.sauces[state.sauce][0])) &&
      (!q || p._search.includes(q)))
      .sort((a, b) => state.sauce < 0 ? 0 : RANK[a.sauces[state.sauce][0]] - RANK[b.sauces[state.sauce][0]]);
  }

  function renderGrid() {
    const list = filtered();
    $('filterNote').textContent = state.sauce < 0 ? `${list.length}種`
      : isWafu() ? `和風に合うパスタ　${list.length}種（◎は実例レシピあり、○は形からの推定）`
      : `${DATA.sauces[state.sauce]}が ◎ のパスタ　${list.length}種`;
    $('grid').innerHTML = list.length ? list.map(p => `
      <a class="card" href="#${p.id}">
        ${state.sauce >= 0 ? `<span class="mk">${p.sauces[state.sauce][0]}</span>` : ''}
        <span class="no">${no(p)}</span>
        ${img(p, 'img')}
        <span class="name">${esc(p.ja)}</span>
        <span class="it">${esc(p.it)}</span>
        ${rarity(p.rarity)}
      </a>`).join('') : '<p class="empty">該当するパスタがありません。<br>別のことばで探してみてください。</p>';
  }

  function renderList() { renderChips(); renderGrid(); }

  /* ================= シェア ================= */
  // スマホは端末の共有メニュー（LINE・X・インスタのストーリーズなど）を開く。使えない環境では選択肢を出す
  let current = null;
  function shareData() {
    if (current) {
      return { title: `${current.ja} — 短パスタ沼`, text: `${current.ja}｜${current.copy} #短パスタ沼`, url: `${SITE_URL}#${current.id}` };
    }
    return { title: '短パスタ沼 — スパゲッティ以外のパスタ図鑑', text: '麺は、すするだけじゃない。妙な形には、ちゃんと理由がある。 #短パスタ沼', url: SITE_URL };
  }
  async function share(useCurrent) {
    if (!useCurrent) current = null;
    const d = shareData();
    haptic(10);
    if (navigator.share || !$('sheet')) {
      if (!navigator.share) return;
      try { await navigator.share(d); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const u = encodeURIComponent(d.url), t = encodeURIComponent(d.text);
    $('shareX').href = `https://twitter.com/intent/tweet?text=${t}&url=${u}`;
    $('shareLine').href = `https://social-plugins.line.me/lineit/share?url=${u}`;
    $('shareFb').href = `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    $('shareCopy').textContent = 'リンクをコピー';
    $('sheet').hidden = false;
  }
  async function copyLink() {
    const url = shareData().url;
    try { await navigator.clipboard.writeText(url); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = url; document.body.append(ta); ta.select();
      try { document.execCommand('copy'); } catch (e2) { /* 非対応 */ } ta.remove();
    }
    $('shareCopy').textContent = 'コピーしました';
  }

  /* ================= 詳細 ================= */
  function nextCard(p, label) {
    return `<a class="next-card" href="#${p.id}">
      <span class="label">${label}</span>
      ${img(p, 'img')}
      <div class="name">${esc(p.ja)}</div>
      <div class="why">${esc(p.tags.join('／'))}</div>
    </a>`;
  }

  function renderDetail(p) {
    const spec = [['名前の意味', p.meaning], ['出身地', p.origin], ['サイズ感', p.size], ['茹で時間の目安', p.boilTime], ['主なタイプ', p.type, 'wide']];
    $('detailBody').innerHTML = `
      ${img(p, 'hero-img').replace('loading="lazy"', 'fetchpriority="high"')}
      <div class="body">
        <p class="d-no">${no(p)}　${esc(p.it.toUpperCase())}</p>
        <h1 class="d-name">${esc(p.ja)}</h1>

        <p class="where">${rarity(p.rarity)}<span>${esc(DATA.rarity[p.rarity].where)}</span></p>

        <p class="d-copy">${esc(p.copy)}</p>
        <p class="tags">${p.tags.map(esc).join('<i>／</i>')}</p>

        <section class="sec"><h2>ソース別・相性表<small>SAUCE</small></h2>
          <table class="sauce-table">${DATA.sauces.map((s, i) => {
            const [m, c] = p.sauces[i];
            return `<tr class="${m === '◎' ? 'best' : ''} ${i === state.sauce ? 'picked' : ''}">
              <td class="s">${esc(s)}</td><td class="m">${m}</td><td class="c">${esc(c)}</td></tr>`;
          }).join('')}
          </table>
          <p class="basis">和風の根拠　${p.wafu.basis === '実例'
            ? `実例レシピあり（<a href="${esc(p.wafu.src)}" target="_blank" rel="noopener">${esc(p.wafu.srcName)}</a>）`
            : 'ネット上で実例が見つからず、形からの推定'}</p>
        </section>

        <section class="sec"><h2>実食メモ＆コツ<small>NOTES</small></h2>
          <div class="memo"><p>${esc(p.memo)}</p><p class="rule"><b>鉄則</b>${esc(p.tip)}</p></div>
        </section>

        <section class="sec"><h2>このパスタのレシピを探す<small>RECIPES</small></h2>
          <ul class="recipes">
            <li><a href="https://www.google.com/search?q=${encodeURIComponent(kw(p) + ' レシピ')}" target="_blank" rel="noopener"><span class="rt">Googleで「${esc(kw(p))} レシピ」を探す</span><span>↗</span></a></li>
          </ul>
        </section>

        <section class="sec"><h2>基本情報<small>SPEC</small></h2>
          <dl class="spec">${spec.map(([k, v, w]) => `<div class="${w || ''}"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </section>

        <section class="sec"><h2>次の1袋へ<small>NEXT</small></h2>
          <div class="next">${nextCard(BY_ID[p.similar], '似た食感なら')}${nextCard(BY_ID[p.opposite], '真逆の体験なら')}</div>
        </section>
      </div>`;
    current = p;
    document.title = `${p.ja} — 短パスタ沼`;
  }

  /* ================= ルーティング（#id で詳細） ================= */
  let listScroll = 0;
  function route() {
    const p = BY_ID[decodeURIComponent(location.hash.slice(1))];
    if (p) {
      if (!$('listView').hidden) listScroll = window.scrollY;
      $('listView').hidden = true; $('detailView').hidden = false;
      renderDetail(p); window.scrollTo(0, 0);
    } else {
      $('detailView').hidden = true; $('listView').hidden = false;
      document.title = '短パスタ沼 — スパゲッティ以外のパスタ図鑑';
      current = null;
      renderGrid(); window.scrollTo(0, listScroll);
    }
  }

  function bind() {
    $('search').addEventListener('input', e => { state.q = e.target.value; renderGrid(); });
    $('backBtn').addEventListener('click', e => { e.preventDefault(); haptic(8); location.hash = ''; });
    // 部品が見つからなくても一覧や詳細が止まらないように、ある場合だけつなぐ
    const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
    on('shareBtn', 'click', () => share(true));
    on('shareSite', 'click', () => share(false));
    on('shareCopy', 'click', copyLink);
    on('sheetClose', 'click', () => { $('sheet').hidden = true; });
    on('sheet', 'click', e => { if (e.target === $('sheet')) $('sheet').hidden = true; });
    window.addEventListener('hashchange', route);
  }

  async function init() {
    try {
      const res = await fetch('pastas.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      DATA = await res.json();
    } catch (e) {
      $('grid').innerHTML = '<p class="empty">データを読み込めませんでした。<br>ファイルを直接開くと読み込めません。README の手順でローカルサーバーから開いてください。</p>';
      return;
    }
    DATA.pastas.forEach((p, i) => {
      p.no = i + 1;
      BY_ID[p.id] = p;
      p._search = norm([p.ja, p.it, p.id, ...(p.aliases || []), p.copy, ...(p.tags || []), p.meaning].join('|'));
    });
    bind(); renderList(); route();
  }

  init();
})();
