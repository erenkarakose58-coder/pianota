// ── Arka plan için el yazması partisyon dokusu ─────────────────────────────
// Kurs sayfasının zeminine döşenen soluk nota yazısı. Rastgele süs değil:
// Handel'in Passacaglia'sının ilk ölçüleri, uygulamanın kendi nota verisinden
// çizilir (porte, anahtarlar, nota başları, saplar, ölçü çizgileri).
// Bir kez üretilip SVG veri adresi olarak CSS arka planına verilir.

import { MEASURES } from './songs/handel-passacaille.data.js';
import { spell } from './tuning.js';

const W = 1200, SYS_H = 170, GAP = 9;
const SYSTEMS = 4, PER_SYS = 3;               // 4 satır × 3 ölçü = ilk 12 ölçü
const LEFT = 60, RIGHT = W - 30;
const STEP_E4 = 7 * 5 + 2, STEP_G2 = 7 * 3 + 4;   // spell().step ölçeğinde (7·floor(midi/12)+basamak)

export function scoreTileDataUrl(ink = '#3b2a1a') {
  const H = SYSTEMS * SYS_H + 20;
  const out = [];
  const line = (x1, y1, x2, y2, w = 1) => out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`);
  const mW = (RIGHT - LEFT - 40) / PER_SYS;
  for (let sys = 0; sys < SYSTEMS; sys++) {
    const tTop = 30 + sys * SYS_H, bTop = tTop + 70;
    for (const top of [tTop, bTop]) for (let i = 0; i < 5; i++) line(LEFT - 20, top + i * GAP, RIGHT, top + i * GAP, 0.8);
    line(LEFT - 20, tTop, LEFT - 20, bTop + 4 * GAP, 1.2);
    out.push(`<text x="${LEFT - 14}" y="${tTop + 4 * GAP + 6}" font-size="44" font-family="serif" stroke="none" fill="${ink}">𝄞</text>`);
    out.push(`<text x="${LEFT - 12}" y="${bTop + 2 * GAP + 7}" font-size="30" font-family="serif" stroke="none" fill="${ink}">𝄢</text>`);
    for (let k = 0; k < PER_SYS; k++) {
      const m = MEASURES[sys * PER_SYS + k];
      if (!m) continue;
      const x0 = LEFT + 40 + k * mW;
      line(x0 + mW, tTop, x0 + mW, bTop + 4 * GAP, 1);
      let beat = 0;
      for (const [d, r = [], , l = []] of m) {
        const x = x0 + 14 + (beat / 4) * (mW - 24);
        for (const [notes, top, base] of [[r, tTop, STEP_E4], [l, bTop, STEP_G2]]) {
          if (!notes.length) continue;
          const bottom = top + 4 * GAP;
          const ys = notes.map((midi) => bottom - (spell(midi).step - base) * (GAP / 2));
          for (const y of ys) {
            out.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.6" ry="3.4" transform="rotate(-20 ${x.toFixed(1)} ${y.toFixed(1)})" stroke="none" fill="${ink}"/>`);
            // ek çizgiler
            for (let ly = bottom + GAP; ly <= y + 0.1; ly += GAP) line(x - 7, ly, x + 7, ly, 0.8);
            for (let ly = top - GAP; ly >= y - 0.1; ly -= GAP) line(x - 7, ly, x + 7, ly, 0.8);
          }
          const up = ys.reduce((a, b) => a + b, 0) / ys.length > top + 2 * GAP;
          const sx = up ? x + 4.3 : x - 4.3;
          const ya = up ? Math.max(...ys) : Math.min(...ys);
          const yb = up ? Math.min(...ys) - 26 : Math.max(...ys) + 26;
          if (d < 4) line(sx, ya, sx, yb, 1);
        }
        beat += d;
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g stroke="${ink}" fill="none" stroke-linecap="round">${out.join('')}</g></svg>`;
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
}
