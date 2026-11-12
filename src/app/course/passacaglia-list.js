// ── Passacaglia kursu: bölüm × seviye listesi ─────────────────────────────
// Hazırlık (klavyeyi tanı) + tema ve 15 varyasyon (her biri 6 seviye) + final.
// Seviyeler sırayla açılır (kilit düzeni: content/progress.js).

import { SECTIONS, LEVELS, FINAL_LEVELS } from '../../content/passacaglia-course.js';
import { esc, h } from '../dom.js';
import { LOCK_SVG } from './book-pages.js';

// yıldız verilmeden bitirilmiş (puan sisteminden önceki) seviye: ✓
const starsHtml = (n) => (n
  ? `<span class="stars" aria-label="${n} yıldız"><b>${'★'.repeat(n)}</b>${'☆'.repeat(3 - n)}</span>`
  : '<span class="stars" aria-label="tamamlandı"><b>✓</b></span>');

export function renderPassacaglia(list, { progress, runner }) {
  list.className = 'passacaglia-list';
  const next = progress.next();

  const page = (numeral, title, meta, cls) => {
    const el = h('article', { class: `page ${cls || ''}` },
      `<div class="page-head"><div class="numeral">${numeral}</div>
       <div class="page-title">${esc(title)}</div><div class="page-meta">${esc(meta)}</div></div><ul class="toc"></ul>`);
    list.appendChild(el);
    return el.querySelector('.toc');
  };
  const row = (toc, no, label, { done, open, isNext, stars, onClick }) => {
    const locked = !open && !done;
    const tail = done ? starsHtml(stars) : locked ? LOCK_SVG : isNext ? '<span class="stars">sıradaki</span>' : '';
    const b = h('button', { class: `toc-row${isNext ? ' next' : ''}`, type: 'button', disabled: locked, title: locked ? 'Önce bir önceki seviyeyi tamamla' : null },
      `<span class="no">${esc(no)}</span><span class="label">${esc(label)}</span><span class="lead"></span>${tail}`);
    b.addEventListener('click', onClick);
    const li = h('li');
    li.appendChild(b);
    toc.appendChild(li);
  };

  const introDone = progress.state.intro;
  const introToc = page('0', 'Hazırlık: klavyeyi tanı',
    'Do’yu bulma · orta Do · parmak numaraları · parçanın notaları · ilk el pozisyonu',
    next && next.intro ? 'current' : '');
  row(introToc, '·', introDone ? 'Tekrar gözden geçir' : 'Beş kısa adım',
    { done: introDone, open: true, isNext: !!(next && next.intro), stars: introDone ? 3 : 0, onClick: () => runner.startIntro(0) });

  for (const s of SECTIONS) {
    const anyOpen = LEVELS.some((lv) => progress.isOpen(s.no, lv.id) || progress.isDone(s.no, lv.id));
    const cur = !!next && next.section === s.no;
    const toc = page(String(s.no), s.title, `Ölçü ${s.from}–${s.to} · ${s.texture}`, `${cur ? 'current' : ''}${anyOpen ? '' : ' locked'}`);
    for (const lv of LEVELS) {
      row(toc, `${lv.id}.`, lv.name, {
        done: progress.isDone(s.no, lv.id), open: progress.isOpen(s.no, lv.id), stars: progress.stars(s.no, lv.id),
        isNext: cur && next.level === lv.id, onClick: () => runner.startLevel({ section: s.no, level: lv.id }),
      });
    }
  }

  const finToc = page('★', 'Final: parçanın tamamı', '64 ölçü — tema ve 15 varyasyon art arda',
    next && next.final ? 'current' : (progress.finalOpen('F1') ? '' : 'locked'));
  FINAL_LEVELS.forEach((f, i) => {
    row(finToc, `${i + 1}.`, f.name.replace('Parçanın tamamı — ', ''), {
      done: progress.isDone('F', f.id), open: progress.finalOpen(f.id), stars: progress.stars('F', f.id),
      isNext: !!(next && next.final === f.id), onClick: () => runner.startLevel({ final: f.id }),
    });
  });
}
