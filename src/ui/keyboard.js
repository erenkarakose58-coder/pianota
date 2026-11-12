// ── 2D piyano klavyesi (SVG) ──────────────────────────────────────────────
// 88 tuş yatay dizilir. Tuşa tıklanınca nota çalınır; çalma sırasında basılan
// tuşlar parlar, hangi elin çaldığı renkle gösterilir (sağ = sıcak, sol = serin).

import { MIDI_MIN, MIDI_MAX, isBlack, noteLabel } from '../core/tuning.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const WHITE_W = 22, WHITE_H = 130, BLACK_W = 13, BLACK_H = 82;
const PAD = 8;

const WHITE_OF_PC = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const whiteIndex = (m) => 7 * Math.floor(m / 12) + WHITE_OF_PC[m % 12];
const WI0 = whiteIndex(MIDI_MIN);

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

export class Keyboard {
  /**
   * @param {HTMLElement} container
   * @param {(midi:number)=>void} onPress tıklama geri çağrısı
   */
  constructor(container, onPress) {
    this.onPress = onPress;
    this.keys = new Map();
    const whites = MIDI_MAX - MIDI_MIN + 1;
    let nWhite = 0;
    for (let m = MIDI_MIN; m <= MIDI_MAX; m++) if (!isBlack(m)) nWhite++;
    const W = nWhite * WHITE_W + PAD * 2, H = WHITE_H + PAD * 2 + 16;
    this.svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'keyboard-svg' });
    container.appendChild(this.svg);

    // Önce beyazlar, sonra siyahlar (siyahlar üstte çizilsin)
    for (const wantBlack of [false, true]) {
      for (let m = MIDI_MIN; m <= MIDI_MAX; m++) {
        if (isBlack(m) !== wantBlack) continue;
        this._addKey(m, wantBlack);
      }
    }
    // Oktav etiketleri (Do'ların altında)
    for (let m = MIDI_MIN; m <= MIDI_MAX; m++) {
      if (m % 12 !== 0) continue;
      const x = PAD + (whiteIndex(m) - WI0) * WHITE_W + WHITE_W / 2;
      const t = el('text', { x, y: PAD + WHITE_H + 13, class: 'key-label', 'text-anchor': 'middle' });
      t.textContent = noteLabel(m);
      this.svg.appendChild(t);
    }
    void whites;
  }

  _addKey(m, black) {
    const wx = PAD + (whiteIndex(m) - WI0) * WHITE_W;
    const x = black ? wx + WHITE_W - BLACK_W / 2 : wx;
    const rect = el('rect', {
      x, y: PAD, width: black ? BLACK_W : WHITE_W - 1, height: black ? BLACK_H : WHITE_H,
      rx: 2, class: black ? 'key key-black' : 'key key-white', 'data-midi': m,
    });
    const title = el('title');
    title.textContent = noteLabel(m);
    rect.appendChild(title);
    rect.addEventListener('pointerdown', (e) => { e.preventDefault(); this.onPress?.(m); });
    this.svg.appendChild(rect);
    this.keys.set(m, rect);
  }

  /** Çalan adımı vurgula: sağ el sıcak, sol el serin renkte */
  highlight(ev) {
    this.clearHighlight();
    for (const n of ev.notes || []) {
      const k = this.keys.get(n.midi);
      if (k) k.classList.add(n.hand === 'R' ? 'hl-right' : 'hl-left');
    }
  }

  clearHighlight() {
    for (const k of this.keys.values()) k.classList.remove('hl-right', 'hl-left');
  }
}
