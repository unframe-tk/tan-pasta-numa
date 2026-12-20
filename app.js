(() => {
  'use strict';

  const STORAGE_KEY = 'tanPastaNuma.eaten.v1';

  /* ================= 記録 ================= */
  let eaten = new Set();
  const load = () => { try { eaten = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')); } catch (e) { eaten = new Set(); } };
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...eaten])); } catch (e) { /* 保存できない環境 */ } };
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

  const no = (p) => `No.${String(p.no).padStart(2, '0')}`;
  const rarity = (r) => `<span class="rarity r${r}">${esc(DATA.rarity[r].label)}</span>`;
  const img = (p, cls) => `<img class="${cls}" src="${esc(p.image)}" alt="${esc(p.ja)}" loading="lazy" decoding="async" width="600" height="450">`;
  const meter = (n) => `<span class="meter" aria-label="5段階中${n}">${
    Array.from({ length: 5 }, (_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</span>`;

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

  function filtered() {
    const q = norm(state.q);
    return DATA.pastas.filter(p =>
      (!state.rarity || p.rarity === state.rarity) &&
      (state.sauce < 0 || p.sauces[state.sauce][0] === '◎') &&
      (!q || p._search.includes(q)));
  }

  function renderGrid() {
    const list = filtered();
    $('filterNote').textContent = state.sauce >= 0
      ? `${DATA.sauces[state.sauce]}が ◎ のパスタ　${list.length}種` : `${list.length}種`;
    $('grid').innerHTML = list.length ? list.map(p => `
      <a class="card" href="#${p.id}">
        ${eaten.has(p.id) ? '<span class="done">EATEN ✓</span>' : ''}
        <span class="no">${no(p)}</span>
        ${img(p, 'img')}
        <span class="name">${esc(p.ja)}</span>
        <span class="it">${esc(p.it)}</span>
        ${rarity(p.rarity)}
        <span class="copy">${esc(p.copy)}</span>
      </a>`).join('') : '<p class="empty">該当するパスタがありません。<br>別のことばで探してみてください。</p>';
  }

  function renderCounter() {
    const n = DATA.pastas.filter(p => eaten.has(p.id)).length, total = DATA.pastas.length;
    $('eatenCount').textContent = n; $('totalCount').textContent = `${total}種`;
    $('progressBar').style.width = `${(n / total) * 100}%`;
  }

  function renderList() { renderChips(); renderGrid(); renderCounter(); }

  /* ================= 詳細 ================= */
  function nextCard(p, label) {
    return `<a class="next-card" href="#${p.id}">
      <span class="label">${label}</span>
      ${img(p, 'img')}
      <div class="name">${esc(p.ja)}</div>
      <div class="why">${esc(p.tags.join('　'))}</div>
    </a>`;
  }

  function renderDetail(p) {
    const spec = [['名前の意味', p.meaning], ['出身地', p.origin], ['サイズ感', p.size], ['茹で時間の目安', p.boilTime], ['主なタイプ', p.type, 'wide']];
    $('detailBody').innerHTML = `
      ${img(p, 'hero-img').replace('loading="lazy"', 'fetchpriority="high"')}
      <div class="body">
        <p class="d-no">${no(p)}　${esc(p.it.toUpperCase())}</p>
        <h1 class="d-name">${esc(p.ja)}</h1>

        <dl class="facts">
          <div><dt>レア度</dt><dd>${rarity(p.rarity)}</dd></div>
          <div><dt>美味</dt><dd>${meter(p.taste)}</dd></div>
          <div><dt>面白さ</dt><dd>${meter(p.fun)}</dd></div>
        </dl>
        <p class="where"><b>入手</b>${esc(DATA.rarity[p.rarity].where)}</p>

        <p class="d-copy">${esc(p.copy)}</p>
        <div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>

        <section class="sec"><h2>ソース別・相性表<small>SAUCE</small></h2>
          <table class="sauce-table">${DATA.sauces.map((s, i) => {
            const [m, c] = p.sauces[i];
            return `<tr class="${m === '◎' ? 'best' : ''} ${i === state.sauce ? 'picked' : ''}">
              <td class="s">${esc(s)}</td><td class="m">${m}</td><td class="c">${esc(c)}</td></tr>`;
          }).join('')}
          </table>
        </section>

        <section class="sec"><h2>実食メモ＆コツ<small>NOTES</small></h2>
          <div class="memo"><p>${esc(p.memo)}</p><p class="rule"><b>鉄則</b>${esc(p.tip)}</p></div>
        </section>

        <section class="sec"><h2>基本情報<small>SPEC</small></h2>
          <dl class="spec">${spec.map(([k, v, w]) => `<div class="${w || ''}"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </section>

        <section class="sec"><h2>次の1袋へ<small>NEXT</small></h2>
          <div class="next">${nextCard(BY_ID[p.similar], '似た食感なら')}${nextCard(BY_ID[p.opposite], '真逆の体験なら')}</div>
        </section>
      </div>`;
    syncEatBtn(p.id);
    document.title = `${p.ja} — 短パスタ沼`;
  }

  function syncEatBtn(id) {
    const on = eaten.has(id), b = $('eatBtn');
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? '食べた済 ✓' : '食べた！';
    b.dataset.id = id;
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
      renderGrid(); renderCounter(); window.scrollTo(0, listScroll);
    }
  }

  function bind() {
    $('search').addEventListener('input', e => { state.q = e.target.value; renderGrid(); });
    $('backBtn').addEventListener('click', e => { e.preventDefault(); haptic(8); location.hash = ''; });
    $('eatBtn').addEventListener('click', () => {
      const id = $('eatBtn').dataset.id; if (!id) return;
      if (eaten.has(id)) { eaten.delete(id); haptic(10); } else { eaten.add(id); haptic([12, 40, 18]); }
      save(); syncEatBtn(id);
    });
    window.addEventListener('hashchange', route);
  }

  async function init() {
    load();
    try {
      const res = await fetch('data/pastas.json', { cache: 'no-cache' });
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
