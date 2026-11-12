// ── Nota paneli: büyük porte (sol ve sağ el) ──────────────────────────────
// Sağ elin notaları sol anahtarlı (Sol anahtarı, üstteki) portede, sol elin
// notaları Fa anahtarlı (alttaki) portede gösterilir. Piyano aktarımsızdır:
// yazılan nota duyulan notadır, oktav kaydırması yok.

import { spell } from '../core/tuning.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const W = 260, H = 190;
const GAP = 12;              // çizgi aralığı; yarım adım = GAP / 2
const TREBLE_BOTTOM = 78;    // Sol anahtarı alt çizgisi = Mi4
const BASS_BOTTOM = 150;     // Fa anahtarı alt çizgisi = Sol2
const NOTE_X = 170;

// Do=0 … Si=6; siyah tuşlar bir önceki beyazın diyezi
const stepOf = (midi) => spell(midi).step;
const STEP_E4 = 7 * 5 + 2, STEP_G2 = 7 * 3 + 4;

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

export class Staff {
  constructor(container) {
    this.svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'staff-svg' });
    container.appendChild(this.svg);
    this._drawStaves();
    this.noteGroup = el('g');
    this.svg.appendChild(this.noteGroup);
  }

  _drawStaves() {
    for (const bottom of [TREBLE_BOTTOM, BASS_BOTTOM]) {
      for (let i = 0; i < 5; i++) {
        const y = bottom - i * GAP;
        this.svg.appendChild(el('line', { x1: 20, y1: y, x2: W - 20, y2: y, class: 'staff-line' }));
      }
    }
    // Akolad
    this.svg.appendChild(el('line', { x1: 20, y1: TREBLE_BOTTOM - 4 * GAP, x2: 20, y2: BASS_BOTTOM, class: 'staff-line' }));
    const treble = el('text', { x: 26, y: TREBLE_BOTTOM + 2, class: 'clef' });
    treble.textContent = '𝄞';
    this.svg.appendChild(treble);
    const bass = el('text', { x: 28, y: BASS_BOTTOM - 10, class: 'clef bass' });
    bass.textContent = '𝄢';
    this.svg.appendChild(bass);
  }

  /** Notanın porte üzerindeki y'si */
  _y(midi, hand) {
    const s = stepOf(midi);
    return hand === 'L'
      ? BASS_BOTTOM - (s - STEP_G2) * (GAP / 2)
      : TREBLE_BOTTOM - (s - STEP_E4) * (GAP / 2);
  }

  /**
   * Çalınan adımı göster.
   * @param {{notes:{midi:number, hand:'R'|'L'}[]}} ev songs.js/resolveNote çıktısı
   */
  show(ev) {
    this.noteGroup.innerHTML = '';
    for (const hand of ['R', 'L']) {
      const notes = (ev.notes || []).filter((n) => n.hand === hand);
      const bottom = hand === 'L' ? BASS_BOTTOM : TREBLE_BOTTOM;
      const top = bottom - 4 * GAP;
      let prevStep = null;
      for (const n of notes.sort((a, b) => a.midi - b.midi)) {
        const y = this._y(n.midi, hand);
        const step = stepOf(n.midi);
        // Komşu basamaktaki iki nota yan yana çizilir (ikili akorlar)
        const dx = prevStep !== null && step - prevStep === 1 ? 14 : 0;
        prevStep = step;
        const cx = NOTE_X + dx;

        // Yardımcı (ledger) çizgiler
        if (y > bottom) {
          for (let ly = bottom + GAP; ly <= y + 1; ly += GAP)
            this.noteGroup.appendChild(el('line', { x1: cx - 14, y1: ly, x2: cx + 14, y2: ly, class: 'staff-line' }));
        } else if (y < top) {
          for (let ly = top - GAP; ly >= y - 1; ly -= GAP)
            this.noteGroup.appendChild(el('line', { x1: cx - 14, y1: ly, x2: cx + 14, y2: ly, class: 'staff-line' }));
        }
        // İki porte arasındaki orta Do: iki taraftan da ledger çizgisi gerekir; yukarıdaki
        // döngüler sol el için Do4'ü (y = BASS_TOP − GAP·...) zaten kapsar.

        this.noteGroup.appendChild(el('ellipse', {
          cx, cy: y, rx: 8, ry: 6, class: hand === 'R' ? 'note-head' : 'note-head note-left',
          transform: `rotate(-15 ${cx} ${y})`,
        }));
        const up = y > (top + bottom) / 2;
        this.noteGroup.appendChild(el('line', {
          x1: cx + (up ? 7.5 : -7.5), y1: y + (up ? -1 : 1),
          x2: cx + (up ? 7.5 : -7.5), y2: y + (up ? -34 : 34), class: 'note-stem',
        }));
        const sp = spell(n.midi);
        if (sp.acc) {
          const acc = el('text', { x: cx - 26, y: y + 6, class: 'accidental' });
          acc.textContent = sp.acc;
          this.noteGroup.appendChild(acc);
        }
      }
    }
  }

  clear() { this.noteGroup.innerHTML = ''; }
}
