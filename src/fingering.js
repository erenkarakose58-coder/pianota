// ── Parmak ataması ────────────────────────────────────────────────────────
// Hangi notaya hangi parmakla basılacağı. Hem 3B karakterin elleri hem de
// öğrenciye gösterilen parmak numaraları BU modülden gelir — ekranda yazan
// numara ile karakterin bastığı parmak hep aynıdır.
//
// Parmak numaraları piyano geleneğindeki gibi: 1 = başparmak … 5 = serçe.
// Yöntem: elin bir "merkezi" (orta parmağın x'i) vardır; yeni nota(lar) geldiğinde
// elin şu anki yerine en az kayma gerektiren parmak seçilir.
//   tek nota  → en yakın parmak (siyah tuşta başparmak/serçe sakınılır)
//   2 nota    → yakınsa 2-3, üçlüde 1-3, daha açıkta 1-5
//   3/4/5 nota→ 1-3-5 / 1-2-3-5 / 1-2-3-4-5
// Sol elde numaralar tersinedir (serçe en pes notada).

import { SPEC, keyX } from './piano.js';
import { isBlack } from './tuning.js';

const STEP = SPEC.whiteW;
// Parmakların elin merkezine (orta parmak) göre yanal yeri, beyaz tuş adımı cinsinden
// (sağ el; sol el aynalanır). Başparmak avuç altına kıvrık durur: 2 değil ~1.5 tuş.
export const FINGER_X = [-1.5, -1, 0, 1, 2];
// Başlangıç: sağ el Mi4, sol el Mi3 üstünde
export const START_CENTER = { Right: keyX(64), Left: keyX(52) };

/**
 * @param {1|-1} dir  sağ el +1, sol el −1
 * @param {number[]} midis artan sırada
 * @param {number} center elin şu anki merkezi (piyano yerel x)
 * @returns {{fingers:number[], center:number}} parmaklar (1..5) notalarla aynı sırada
 */
export function assignFingers(dir, midis, center) {
  const xs = midis.map(keyX);
  const k = midis.length;
  let fingers;
  if (k === 1) {
    let best = 3, bestCost = Infinity;
    for (const F of [3, 2, 4, 1, 5]) {
      const base = xs[0] - dir * FINGER_X[F - 1] * STEP;
      let cost = Math.abs(base - center) / STEP;
      if (isBlack(midis[0]) && (F === 1 || F === 5)) cost += 2.5;
      cost += F === 3 ? 0 : F === 2 || F === 4 ? 0.05 : 0.12;
      if (cost < bestCost) { bestCost = cost; best = F; }
    }
    fingers = [best];
  } else {
    let asc;
    if (k === 2) {
      const gap = xs[1] - xs[0];
      asc = gap < 1.5 * STEP ? [2, 3] : gap < 3.5 * STEP ? [1, 3] : [1, 5];
    } else if (k === 3) asc = [1, 3, 5];
    else if (k === 4) asc = [1, 2, 3, 5];
    else asc = [1, 2, 3, 4, 5];
    asc = asc.slice(0, k);
    fingers = dir > 0 ? asc : asc.slice().reverse();
  }
  let c = xs.reduce((a, x, i) => a + x - dir * FINGER_X[fingers[i] - 1] * STEP, 0) / k;
  // Geniş akorda (oktav gibi) el ortalanır: iki uçtaki parmak eşit uzanır
  if (k >= 2) {
    const span = xs[k - 1] - xs[0];
    const natural = (FINGER_X[fingers[k - 1] - 1] - FINGER_X[fingers[0] - 1]) * STEP * dir;
    if (Math.abs(span) > Math.abs(natural) + 0.5 * STEP) {
      const mid = (xs[0] + xs[k - 1]) / 2;
      const off = dir * (FINGER_X[fingers[0] - 1] + FINGER_X[fingers[k - 1] - 1]) / 2 * STEP;
      c = mid - off;
    }
  }
  return { fingers, center: c };
}

/** Verilen parmaklarla elin merkezi (orta parmağın x'i) */
export function centerFor(dir, midis, fingers) {
  return midis.reduce((a, m, i) => a + keyX(m) - dir * FINGER_X[fingers[i] - 1] * STEP, 0) / midis.length;
}

/**
 * Zaman çizelgesindeki notalara parmak numarası yaz (n.finger = 1..5).
 * Aynı anda başlayan aynı eldeki notalar tek akor sayılır — 3B eller de böyle çalar.
 * @param {{t:number, midi:number, hand:'R'|'L'}[]} notes başlangıca göre sıralı
 */
export function annotateFingers(notes) {
  const center = { R: START_CENTER.Right, L: START_CENTER.Left };
  let i = 0;
  while (i < notes.length) {
    const t = notes[i].t;
    let j = i;
    while (j < notes.length && Math.abs(notes[j].t - t) < 1e-6) j++;
    for (const hand of ['R', 'L']) {
      const group = notes.slice(i, j).filter((n) => n.hand === hand).sort((a, b) => a.midi - b.midi);
      if (!group.length) continue;
      const dir = hand === 'R' ? 1 : -1;
      if (group.every((n) => n.finger >= 1 && n.finger <= 5)) {
        // ders adımında parmaklar elle verilmiş: aynen kullan
        center[hand] = centerFor(dir, group.map((n) => n.midi), group.map((n) => n.finger));
        continue;
      }
      const { fingers, center: c } = assignFingers(dir, group.map((n) => n.midi), center[hand]);
      group.forEach((n, k) => { n.finger = fingers[k]; });
      center[hand] = c;
    }
    i = j;
  }
  return notes;
}
