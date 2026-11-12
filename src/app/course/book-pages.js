// ── Kitap sayfaları ───────────────────────────────────────────────────────
// Bir kitabın (Beyer, Parçalar) iki sayfası:
//   harita  (#beyer)    kademeler ve bölüm satırları
//   bölüm   (#beyer/3)  ne öğreneceksin · el pozisyonu · nasıl çalışılır · alıştırmalar

import { parsePitch } from '../../core/notation.js';
import { exerciseName } from '../../content/book.js';
import { courseHash } from '../router.js';
import { esc, h } from '../dom.js';

export const LOCK_SVG = '<svg class="lock" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 5V4a3 3 0 1 1 6 0v1h.5c.3 0 .5.2.5.5v5c0 .3-.2.5-.5.5h-7a.5.5 0 0 1-.5-.5v-5c0-.3.2-.5.5-.5H3zm1.5 0h3V4a1.5 1.5 0 0 0-3 0v1z"/></svg>';

const pct = (done, total) => (total ? Math.round((done / total) * 100) : 0);

/** Harita: kademe başlıkları ve bölüm satırları */
export function renderBookMap(list, { book, progress, router }) {
  const next = book.next(progress);
  list.className = 'beyer-map';
  let stage = null;
  for (const lv of book.levels) {
    if (lv.stage !== stage) {
      stage = lv.stage;
      list.appendChild(h('h3', { class: 'stage-head' }, esc(book.stages[stage])));
    }
    const ready = book.isReady(lv);
    const [done, total] = book.count(progress, lv);
    const isNext = !!next && next.level === lv.id;
    const state = !ready ? 'soon' : done === total ? 'done' : done > 0 ? 'going' : 'new';
    const label = { soon: 'Yakında', done: 'Tamamlandı', going: 'Devam et', new: 'Başla' }[state];
    const card = h('button', { class: `lv-card ${state}${isNext ? ' next' : ''}`, type: 'button', 'aria-label': `${lv.id}: ${lv.title}. ${label}` }, `
      <span class="lv-num">${lv.id}</span>
      <span class="lv-body">
        <span class="lv-range">${esc(lv.range)}${isNext ? ' · <b>sıradaki</b>' : ''}</span>
        <span class="lv-title">${esc(lv.title)}</span>
        <span class="lv-blurb">${esc(lv.blurb)}</span>
        ${ready ? `<span class="lv-bar"><i style="width:${pct(done, total)}%"></i></span>
        <span class="lv-meta">${done}/${total} alıştırma</span>` : '<span class="lv-meta">Notaları kitaptan aktarılıyor</span>'}
      </span>
      <span class="lv-go">${label} ›</span>`);
    card.addEventListener('click', () => router.go(courseHash(book.id, lv.id)));
    list.appendChild(card);
  }
}

/** El pozisyonu: küçük klavyede iki elin beş tuşu ve parmak numaraları */
function positionSvg(thumbR, thumbL) {
  const R = thumbR ? parsePitch(thumbR).white : null, L = thumbL ? parsePitch(thumbL).white : null;
  const marks = new Map();                 // beyaz tuş sırası → {hand, finger}
  if (R != null) for (let f = 1; f <= 5; f++) marks.set(R + f - 1, { hand: 'R', f });
  if (L != null) for (let f = 1; f <= 5; f++) marks.set(L - f + 1, { hand: 'L', f });
  const ws = [...marks.keys()];
  const lo = Math.min(...ws) - 1, hi = Math.max(...ws) + 1;
  const n = hi - lo + 1, KW = 26, KH = 96;
  const names = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  let svg = `<svg class="pos-kb" viewBox="0 0 ${n * KW + 2} ${KH + 30}" role="img" aria-label="El pozisyonu">`;
  for (let i = 0; i < n; i++) {
    const w = lo + i, mk = marks.get(w), x = 1 + i * KW;
    svg += `<rect x="${x}" y="1" width="${KW}" height="${KH}" rx="3" class="pk-w${mk ? ` on ${mk.hand}` : ''}"/>`;
    if (mk) svg += `<circle cx="${x + KW / 2}" cy="${KH - 16}" r="10" class="pk-dot ${mk.hand}"/><text x="${x + KW / 2}" y="${KH - 12}" class="pk-f">${mk.f}</text>`;
    const nm = names[((w % 7) + 7) % 7];
    svg += `<text x="${x + KW / 2}" y="${KH + 18}" class="pk-n${mk ? ' on' : ''}">${nm}${nm === 'Do' ? Math.floor(w / 7) : ''}</text>`;
  }
  for (let i = 0; i < n - 1; i++) {
    const pc = ((lo + i) % 7 + 7) % 7;
    if (pc === 2 || pc === 6) continue;    // Mi–Fa ve Si–Do arasında siyah tuş yok
    svg += `<rect x="${1 + (i + 1) * KW - 8}" y="1" width="16" height="${KH * 0.6}" rx="2" class="pk-b"/>`;
  }
  return svg + '</svg>';
}

/** Bölüm sayfası */
export function renderBookLevel(list, { course, book, level, progress, router, runner }) {
  const lv = book.level(level);
  list.className = 'beyer-level';
  const ready = book.isReady(lv);
  const [done, total] = book.count(progress, lv);
  const next = book.next(progress);
  const first = ready ? lv.groups[0].list[0] : null;
  const idx = book.levels.indexOf(lv);
  const prev = book.levels[idx - 1], nxt = book.levels[idx + 1];

  const head = h('section', { class: 'lvl-head' }, `
    <button class="lvl-back" type="button">‹ ${esc(course.levelsLabel)}</button>
    <div class="lvl-title-row">
      <span class="lv-num big">${lv.id}</span>
      <div>
        <p class="lvl-over">${esc(book.stages[lv.stage])} · ${esc(lv.range)}${lv.pages ? ` · kitapta s. ${esc(lv.pages)}` : ''}</p>
        <h3 class="lvl-title">${esc(lv.title)}</h3>
        <p class="lvl-goal">${esc(lv.goal)}</p>
      </div>
    </div>
    ${ready ? `<div class="lvl-progress"><span class="lv-bar"><i style="width:${pct(done, total)}%"></i></span><span>${done}/${total} alıştırma</span></div>` : ''}`);
  head.querySelector('.lvl-back').addEventListener('click', () => router.go(courseHash(book.id)));
  list.appendChild(head);

  list.appendChild(h('section', { class: 'lvl-info' }, `
    <div class="lvl-card">
      <h4>Bu bölümde öğreneceklerin</h4>
      <ul class="learn">${lv.learn.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    </div>
    ${first ? `<div class="lvl-card">
      <h4>El pozisyonu <small>(ilk alıştırma)</small></h4>
      ${positionSvg(first.r ? first.thumbR : null, first.l ? first.thumbL : null)}
      <p class="pos-legend"><span class="sw R"></span> sağ el &nbsp; <span class="sw L"></span> sol el &nbsp;·&nbsp; dairedeki sayı = parmak</p>
    </div>` : ''}
    <div class="lvl-card how">
      <h4>Nasıl çalışılır</h4>
      <ol>
        <li><b>Dinle:</b> alıştırmayı aç, 0,5× hızda çubukların düştüğü tuşlara bak.</li>
        <li><b>Elini yerleştir:</b> parmaklarını pozisyondaki tuşların üstüne koy.</li>
        <li><b>Yavaş çal:</b> parça döngüde tekrar eder; çubuk tuşa değdiğinde bas.</li>
        <li><b>Hızlan:</b> rahatlayınca hızı artır, sonra <b>Tamamladım</b> de ve kendine yıldız ver.</li>
      </ol>
    </div>`));

  if (!ready) {
    list.appendChild(h('p', { class: 'lvl-soon' }, `${LOCK_SVG} Bu bölümün notaları kitaptan aktarılıyor. Hazır olunca alıştırmalar burada görünecek.`));
  } else {
    for (const g of lv.groups) {
      const key = book.key(lv.id, g.key);
      const doneN = g.list.filter((_, i) => progress.isDone(key, i + 1)).length;
      const sec = h('section', { class: 'ex-list' },
        `<h4 class="ex-list-head"><span>${esc(g.title)}</span><span class="ex-count">${doneN}/${g.list.length}</span></h4><p class="ex-hint">${esc(g.hint)}</p><div class="ex-rows"></div>`);
      const rows = sec.querySelector('.ex-rows');
      g.list.forEach((ex, i) => {
        const it = { book: book.id, level: lv.id, group: g.key, no: i + 1 };
        const isDone = progress.isDone(key, it.no);
        const stars = progress.stars(key, it.no);
        const isNext = !!next && next.level === it.level && next.group === it.group && next.no === it.no;
        const m = book.meta(lv.id, g.key, it.no);
        const name = exerciseName(g, ex, it.no);
        const row = h('button', {
          class: `ex-row${isDone ? ' done' : ''}${isNext ? ' next' : ''}`, type: 'button',
          'aria-label': `${name}${isDone ? ', tamamlandı' : ''}${isNext ? ', sıradaki' : ''}. Aç`,
        }, `
          <span class="ex-no">${esc(ex.label === 'Tema' ? 'T' : (ex.label || it.no))}</span>
          <span class="ex-main">
            <span class="ex-name">${esc(name.replace(/^No\. \d+ · /, ''))}</span>
            <span class="ex-tags"><i>${m.hands}</i><i>${esc(m.meter)}</i><i>${m.bars} ölçü</i>${m.accompanied ? '<i class="acc">eşlikli</i>' : ''}</span>
          </span>
          <span class="ex-state">${isDone ? (stars ? `<b>${'★'.repeat(stars)}</b>${'☆'.repeat(3 - stars)}` : '✓') : isNext ? 'Sıradaki' : ''}</span>
          <span class="ex-play" aria-hidden="true">▶</span>`);
        row.addEventListener('click', () => runner.startBook(it));
        rows.appendChild(row);
      });
      list.appendChild(sec);
    }
  }

  const nav = h('nav', { class: 'lvl-nav', 'aria-label': 'Bölümler arası' },
    `${prev ? `<button type="button" data-go="${prev.id}">‹ ${prev.id}. ${esc(prev.title)}</button>` : '<span></span>'}
     ${nxt ? `<button type="button" data-go="${nxt.id}">${nxt.id}. ${esc(nxt.title)} ›</button>` : '<span></span>'}`);
  for (const b of nav.querySelectorAll('[data-go]')) b.addEventListener('click', () => router.go(courseHash(book.id, Number(b.dataset.go))));
  list.appendChild(nav);
}
