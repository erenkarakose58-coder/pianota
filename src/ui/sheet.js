// ── Nota kâğıdı ───────────────────────────────────────────────────────────
// Çalınan parçanın partisyonu, sahnenin yanında dikey bir kâğıt olarak.
// Büyük porte: üstte sağ el, altta sol el. Anahtar elin çaldığı bölgeye göre
// seçilir (çoğunlukla sağ el Sol, sol el Fa anahtarı; Beyer'in ilk parçalarında
// sol el de orta Do'nun üstünde çalar ve kitaptaki gibi alt porte de Sol
// anahtarıyla yazılır). Her satırda MEASURES_PER_SYSTEM ölçü; notalar ölçü
// içinde vuruşuna göre yerleşir.
//
// Çalarken: o anki ölçünün zemini boyanır, çalan notalar pembe yanar, kâğıt
// o anki satırı görünür tutacak şekilde kendiliğinden kayar.
//
// Sadeleştirmeler (bilinçli): dizek armürü yok (arızalar notanın yanında, diyez
// olarak); sus işaretleri ve bağlar çizilmez; aynı vuruştaki notalar tek sapta.

import { resolveNote } from '../core/steps.js';
import { spell } from '../core/tuning.js';

const NS = 'http://www.w3.org/2000/svg';
const W = 300;                    // viewBox genişliği
const GAP = 7;                    // çizgi aralığı
const STAFF_H = GAP * 4;
const STAFF_SPACING = 58;         // Sol anahtarı üst çizgisinden Fa anahtarı üst çizgisine
const SYSTEM_H = 150;
const LEFT = 30, RIGHT = W - 8;   // portenin yatay sınırları
const MEASURES_PER_SYSTEM = 2;
const TOP_PAD = 46;               // başlık için

const stepOf = (m) => spell(m).step;
const STEP_F5 = 7 * 6 + 3;        // Sol anahtarında üst çizgi (Fa5)
const STEP_A3 = 7 * 4 + 5;        // Fa anahtarında üst çizgi (La3)

function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

/**
 * Elin portesine hangi anahtar yakışır: notalarının ortancası orta Do ve üstündeyse
 * Sol ('G'), altındaysa Fa ('F') anahtarı. Eli olmayan parçada alışılmış anahtar.
 */
function clefFor(hand, groups) {
  const midis = groups.filter((g) => g.hand === hand).flatMap((g) => g.midis).sort((a, b) => a - b);
  if (!midis.length) return hand === 'R' ? 'G' : 'F';
  return midis[Math.floor(midis.length / 2)] >= 60 ? 'G' : 'F';
}

/** Şarkıyı ölçülere ve el başına "vuruş grupları"na çevir */
function layoutSong(song) {
  const per = song.beatsPerMeasure || 4;
  const groups = [];                 // {beat, hand, midis, dur}
  let beat = 0;
  for (const step of song.notes) {
    const ev = resolveNote(step);
    if (ev) {
      if (ev.right.length) groups.push({ beat, hand: 'R', midis: ev.right, dur: ev.holdR });
      if (ev.left.length) groups.push({ beat, hand: 'L', midis: ev.left, dur: ev.holdL });
    }
    beat += step.d;
  }
  const measures = Math.max(1, Math.ceil(beat / per - 1e-9));
  return { per, groups, measures, beats: beat, clefs: { R: clefFor('R', groups), L: clefFor('L', groups) } };
}

export class SheetMusic {
  /**
   * @param {HTMLElement} container kaydırılabilir kap
   * @param {{songBeat:()=>number|null}} clock
   * @param {(measure:number)=>void} [onMeasureClick] ölçüye tıklanınca (1 tabanlı)
   */
  constructor(container, clock, onMeasureClick) {
    this.container = container;
    this.clock = clock;
    this.onMeasureClick = onMeasureClick;
    this.song = null;
    this.noteEls = [];               // {beat, end, els[]}
    this.measureEls = [];
    this._lastMeasure = -1;
    this._loop();
  }

  setSong(song) {
    this.song = song;
    this.container.innerHTML = '';
    this.noteEls = [];
    this.measureEls = [];
    this._lastMeasure = -1;
    if (!song) return;

    const L = layoutSong(song);
    this.layout = L;
    const systems = Math.ceil(L.measures / MEASURES_PER_SYSTEM);
    const H = TOP_PAD + systems * SYSTEM_H + 10;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'sheet-svg', role: 'img', 'aria-label': `${song.title} notası` });
    this.container.appendChild(svg);
    this.svg = svg;

    // Başlık
    const title = el('text', { x: W / 2, y: 22, class: 'sheet-title', 'text-anchor': 'middle' }, svg);
    title.textContent = song.title.replace(/^\d+\.\s*/, '');
    const sub = el('text', { x: W / 2, y: 36, class: 'sheet-sub', 'text-anchor': 'middle' }, svg);
    sub.textContent = `♩ = ${song.bpm} · ${song.meterLabel || `${L.per}/4`}`;

    const mWidth = (RIGHT - LEFT - 18) / MEASURES_PER_SYSTEM; // ilk ölçüde anahtar payı
    for (let sys = 0; sys < systems; sys++) {
      const y0 = TOP_PAD + sys * SYSTEM_H + 14;   // Sol anahtarı üst çizgisi
      const yB = y0 + STAFF_SPACING;              // Fa anahtarı üst çizgisi
      const g = el('g', {}, svg);
      // ölçü vurguları (çizgilerin altında kalsın)
      for (let k = 0; k < MEASURES_PER_SYSTEM; k++) {
        const m = sys * MEASURES_PER_SYSTEM + k;
        if (m >= L.measures) break;
        const x = LEFT + 18 + k * mWidth;
        const r = el('rect', { x, y: y0 - 20, width: mWidth, height: STAFF_SPACING + STAFF_H + 30, rx: 4, class: 'sheet-measure' }, g);
        r.addEventListener('click', () => this.onMeasureClick?.(m + 1));
        const t = el('title', {}, r); t.textContent = `${m + 1}. ölçüye git`;
        this.measureEls[m] = { rect: r, y: y0 };
        const no = el('text', { x: x + 2, y: y0 - 13, class: 'sheet-mno' }, g);
        no.textContent = String(m + 1);
      }
      for (const top of [y0, yB]) {
        for (let i = 0; i < 5; i++) el('line', { x1: LEFT, x2: RIGHT, y1: top + i * GAP, y2: top + i * GAP, class: 'sheet-line' }, g);
      }
      // akolad ve ölçü çizgileri
      el('line', { x1: LEFT, x2: LEFT, y1: y0, y2: yB + STAFF_H, class: 'sheet-bar' }, g);
      el('path', { d: `M${LEFT - 4} ${y0} q-6 ${(yB + STAFF_H - y0) / 4} 0 ${(yB + STAFF_H - y0) / 2} q6 ${(yB + STAFF_H - y0) / 4} 0 ${(yB + STAFF_H - y0) / 2}`, class: 'sheet-brace' }, g);
      for (let k = 1; k <= MEASURES_PER_SYSTEM; k++) {
        const m = sys * MEASURES_PER_SYSTEM + k - 1;
        if (m >= L.measures) break;
        const x = LEFT + 18 + k * mWidth;
        const last = m === L.measures - 1;
        el('line', { x1: x, x2: x, y1: y0, y2: yB + STAFF_H, class: last ? 'sheet-bar final' : 'sheet-bar' }, g);
      }
      this._drawClef(g, L.clefs.R, y0);
      this._drawClef(g, L.clefs.L, yB);
    }

    // Notalar
    for (const grp of L.groups) {
      const m = Math.floor(grp.beat / L.per + 1e-9);
      const sys = Math.floor(m / MEASURES_PER_SYSTEM);
      const k = m % MEASURES_PER_SYSTEM;
      const y0 = TOP_PAD + sys * SYSTEM_H + 14;
      const top = grp.hand === 'R' ? y0 : y0 + STAFF_SPACING;
      const topStep = L.clefs[grp.hand] === 'G' ? STEP_F5 : STEP_A3;
      const inBar = grp.beat - m * L.per;
      const x = LEFT + 18 + k * mWidth + 10 + (inBar / L.per) * (mWidth - 18);
      const els = this._drawGroup(svg, grp, x, top, topStep);
      this.noteEls.push({ beat: grp.beat, end: grp.beat + grp.dur, els });
    }
  }

  /** Portenin başına anahtar: 'G' Sol anahtarı, 'F' Fa anahtarı (`top` = üst çizgi) */
  _drawClef(parent, clef, top) {
    const t = clef === 'G'
      ? el('text', { x: LEFT + 2, y: top + STAFF_H - 2, class: 'sheet-clef' }, parent)
      : el('text', { x: LEFT + 3, y: top + 22, class: 'sheet-clef bass' }, parent);   // iki nokta Fa çizgisinin iki yanında
    t.textContent = clef === 'G' ? '𝄞' : '𝄢';
  }

  /** Bir vuruştaki notaları (akor) tek sapla çiz */
  _drawGroup(svg, grp, x, top, topStep) {
    const g = el('g', { class: 'sheet-note' }, svg);
    const ys = grp.midis.map((m) => top + (topStep - stepOf(m)) * (GAP / 2));
    const dur = grp.dur;
    const hollow = dur >= 2 - 1e-6;
    const stem = dur < 4 - 1e-6;
    // üçleme sekizliği (1/3) tek bayraklı, on altılık (1/4) iki bayraklı
    const flags = dur < 0.3 ? 2 : dur < 1 - 1e-6 ? 1 : 0;
    const dotted = [3, 1.5, 0.75].some((d) => Math.abs(dur - d) < 1e-6);
    const mid = top + 2 * GAP;
    const avg = ys.reduce((a, b) => a + b, 0) / ys.length;
    const up = avg >= mid;

    // ek çizgiler
    for (const y of ys) {
      for (let ly = top + STAFF_H + GAP; ly <= y + 0.1; ly += GAP) el('line', { x1: x - 6, x2: x + 6, y1: ly, y2: ly, class: 'sheet-line' }, g);
      for (let ly = top - GAP; ly >= y - 0.1; ly -= GAP) el('line', { x1: x - 6, x2: x + 6, y1: ly, y2: ly, class: 'sheet-line' }, g);
    }
    // komşu basamaktaki iki nota yan yana kaydırılır
    const sorted = grp.midis.map((m, i) => ({ m, y: ys[i] })).sort((a, b) => b.y - a.y);
    let prevY = null;
    for (const n of sorted) {
      const dx = prevY !== null && Math.abs(prevY - n.y) < GAP * 0.6 ? (up ? 7 : -7) : 0;
      prevY = dx ? null : n.y;
      el('ellipse', { cx: x + dx, cy: n.y, rx: 4.2, ry: 3.1, transform: `rotate(-20 ${x + dx} ${n.y})`, class: hollow ? 'sheet-head hollow' : 'sheet-head' }, g);
      const acc = spell(n.m).acc;
      if (acc) {
        const a = el('text', { x: x - 12, y: n.y + 3.5, class: 'sheet-acc' }, g);
        a.textContent = acc;
      }
      if (dotted) el('circle', { cx: x + 7.5, cy: n.y - 1.5, r: 1.1, class: 'sheet-dot' }, g);
    }
    if (stem) {
      const yTop = Math.min(...ys), yBot = Math.max(...ys);
      const sx = up ? x + 4 : x - 4;
      const y1 = up ? yBot : yTop, y2 = up ? yTop - 24 : yBot + 24;
      el('line', { x1: sx, x2: sx, y1, y2, class: 'sheet-stem' }, g);
      for (let f = 0; f < flags; f++) {
        const fy = y2 + (up ? f * 5 : -f * 5);
        el('path', { d: up ? `M${sx} ${fy} q6 5 5 12` : `M${sx} ${fy} q6 -5 5 -12`, class: 'sheet-flag' }, g);
      }
    }
    return g;
  }

  _loop() {
    requestAnimationFrame(() => this._loop());
    if (!this.layout || !this.container.offsetParent) return;
    const beat = this.clock.songBeat();
    // çalan notalar
    for (const n of this.noteEls) {
      const on = beat != null && beat >= n.beat - 1e-6 && beat < n.end;
      if (on !== n.on) { n.els.classList.toggle('playing', on); n.on = on; }
    }
    // o anki ölçü + kaydırma
    const m = beat == null ? -1 : Math.floor(beat / this.layout.per + 1e-9);
    if (m !== this._lastMeasure) {
      this.measureEls[this._lastMeasure]?.rect.classList.remove('current');
      const cur = this.measureEls[m];
      if (cur) {
        cur.rect.classList.add('current');
        const scale = this.svg.clientWidth / W;
        const target = (cur.y - 30) * scale;
        this.container.scrollTo({ top: Math.max(0, target - this.container.clientHeight * 0.2), behavior: 'smooth' });
      }
      this._lastMeasure = m;
    }
  }
}
