// ── Dersler: kısa alıştırmalar ve parçalar ────────────────────────────────
// Seviye seviye liste. Birine tıklanınca şarkı sahneye yüklenir, Şov açılır ve çalar.

import { SONGS } from '../content/songs.js';
import { songMeasures } from '../core/steps.js';
import { byId, esc, h } from './dom.js';

const LEVELS = [
  { id: 'acemi', title: 'Acemi', blurb: 'Tek el, beş parmak, kısa ezgiler.' },
  { id: 'orta', title: 'Orta', blurb: 'İki el birlikte: ezgi ve eşlik.' },
  { id: 'pro', title: 'Profesyonel', blurb: 'Uzun parçalar, kırık akorlar, iki oktav gamlar.' },
];

/** "1. Orta Do ve Beş Parmak" → ["1", "Orta Do ve Beş Parmak"] */
function splitTitle(title) {
  const m = /^(\d+)\.\s*(.*)$/.exec(title);
  return m ? [m[1], m[2]] : ['♪', title];
}

function tags(song) {
  const { measures } = songMeasures(song);
  const hasR = song.notes.some((s) => s.r?.length), hasL = song.notes.some((s) => s.l?.length);
  const hands = hasR && hasL ? 'İki el' : hasL ? 'Sol el' : 'Sağ el';
  return [hands, `♩ = ${song.bpm}`, `${measures} ölçü`];
}

export function createLibrary({ session, router }) {
  const list = byId('lesson-list');

  function render() {
    list.innerHTML = '';
    for (const lv of LEVELS) {
      const songs = SONGS.filter((s) => s.level === lv.id);
      if (!songs.length) continue;
      const sec = h('section', { class: 'lib-level' },
        `<h3 class="stage-head">${esc(lv.title)}</h3><p class="ex-hint">${esc(lv.blurb)}</p><div class="ex-rows"></div>`);
      const rows = sec.querySelector('.ex-rows');
      for (const song of songs) {
        const [no, name] = splitTitle(song.title);
        const current = session.song === song;
        const row = h('button', { class: `ex-row lib-row${current ? ' next' : ''}`, type: 'button', 'data-song': song.id, 'aria-label': `${name}. Şovda çal` }, `
          <span class="ex-no">${esc(no)}</span>
          <span class="ex-main">
            <span class="ex-name">${esc(name)}</span>
            <span class="lib-desc">${esc(song.desc)}</span>
            <span class="ex-tags">${tags(song).map((t) => `<i>${esc(t)}</i>`).join('')}</span>
          </span>
          <span class="ex-state">${current ? 'Sahnede' : ''}</span>
          <span class="ex-play" aria-hidden="true">▶</span>`);
        row.addEventListener('click', () => {
          session.load(song);
          router.go('#sov');
          session.play();
        });
        rows.appendChild(row);
      }
      list.appendChild(sec);
    }
  }

  return { render };
}
