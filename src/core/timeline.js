// ── Zaman çizelgesi ───────────────────────────────────────────────────────
// Şarkının adım listesini, her notanın NE ZAMAN başlayıp NE KADAR sürdüğünü
// gösteren düz bir listeye çevirir. Düşen nota görünümü geleceği bilmek zorunda
// (notalar tuşa varmadan saniyeler önce ekranda görünür); adım listesi bunu
// doğrudan vermez. Birim VURUŞtur; saniyeye çeviri çalarda yapılır (hız değişebilir).

import { resolveNote } from './steps.js';
import { annotateFingers } from './fingering.js';

/**
 * @param {{notes: object[]}} song
 * @returns {{notes: {t:number, dur:number, midi:number, hand:'R'|'L', v:number}[], beats:number}}
 *          notalar başlangıca göre sıralı
 */
export function buildTimeline(song) {
  const notes = [];
  let beat = 0;
  for (const step of song.notes) {
    const ev = resolveNote(step);
    if (ev) {
      const v = ev.v;
      ev.right.forEach((midi, k) => notes.push({ t: beat, dur: ev.holdR, midi, hand: 'R', v, finger: ev.fingersR?.[k] }));
      ev.left.forEach((midi, k) => notes.push({ t: beat, dur: ev.holdL, midi, hand: 'L', v, finger: ev.fingersL?.[k] }));
    }
    beat += step.d;
  }
  notes.sort((a, b) => a.t - b.t || a.midi - b.midi);
  annotateFingers(notes);   // her notaya parmak numarası (3B ellerle aynı algoritma)
  return { notes, beats: beat };
}
