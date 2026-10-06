// ── Passacaglia — Handel'in orijinali (HWV 432, 1720) ─────────────────────
// Notalar partisyondan birebir: bkz. handel-passacaille.data.js (kaynak ve
// yöntem orada yazılı). Bu modül yalnızca veriyi uygulamanın şarkı biçimine
// (adım listesine) çevirir; nota uydurmaz.
//
// Seslendirme: klavsen için yazılmış bir parça piyanoda çalınıyor. Partisyonda
// dinamik işareti yok; piyanoda doğal dursun diye her 4 ölçülük varyasyonda ses
// hafifçe açılıp parça boyunca yavaşça yükselir (yalnız vuruş gücü — notalar aynı).

import { MEASURES, REPEAT_THEME } from './handel-passacaille.data.js';

/** Bir ölçünün adımları → şarkı adımları */
function measureSteps(measure, v) {
  return measure.map(([d, r = [], hr = 0, l = [], hl = 0]) => {
    if (!r.length && !l.length) return { rest: true, d };
    const step = { d, v };
    if (r.length) { step.r = r; step.hr = hr; }
    if (l.length) { step.l = l; step.hl = hl; }
    return step;
  });
}

/** Ölçü numaralarını (1 tabanlı) tekrarla birlikte çalma sırasına diz */
function order(from, to, withRepeat = true) {
  const out = [];
  for (let m = from; m <= to; m++) {
    out.push(m);
    if (withRepeat && m === REPEAT_THEME.to && from <= REPEAT_THEME.from) {
      for (let k = REPEAT_THEME.from; k <= REPEAT_THEME.to; k++) out.push(k);
    }
  }
  return out;
}

/** Vuruş gücü: parça boyunca 0.62 → 0.9, her varyasyonun başı biraz daha vurgulu */
function velocity(no, total) {
  const arc = 0.62 + 0.28 * (no - 1) / Math.max(1, total - 1);
  return Math.min(0.95, arc);
}

/** Tam parça: 64 ölçü + temanın tekrarı (~3 dk, ♩ = 84) */
export function passacagliaFull() {
  const seq = order(1, MEASURES.length);
  return seq.flatMap((no) => measureSteps(MEASURES[no - 1], velocity(no, MEASURES.length)));
}

/** Acemi sürümü: yalnız tema (1–4. ölçüler, tekrarıyla) */
export function passacagliaTheme() {
  return order(1, 4).flatMap((no) => measureSteps(MEASURES[no - 1], 0.7));
}

export const MEASURE_COUNT = MEASURES.length;
