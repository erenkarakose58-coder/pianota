// ── Kitap: bölüm bölüm ilerleyen bir kurs (Beyer, Parçalar …) ──────────────
// Her kitap aynı biçimdedir: bölümler (levels) → gruplar (groups) → alıştırmalar
// (src/beyer/notation.js kısa yazımıyla: {meter, r, l, a?, thumbR, thumbL, …}).
// Kurs ekranı (#<kitap>, #<kitap>/<bölüm>) ve şov bandı bu nesneyi okur.

import { toSteps } from './beyer/notation.js';

/**
 * @param {{id:string, prefix:string, levels:object[], stages:Object<number,string>,
 *          titlePrefix:string|((lv)=>string), bpm:number, points:number}} o
 *   prefix: ilerleme anahtarının ilk harfi (Beyer "B", Parçalar "S") — başka kurslarla karışmasın
 */
export function makeBook({ id, prefix, levels, stages, titlePrefix, bpm, points }) {
  const isReady = (lv) => !!lv.groups;
  const key = (levelId, groupKey) => `${prefix}${levelId}${groupKey}`;

  function song(levelId, groupKey, no) {
    const lv = levels.find((x) => x.id === levelId);
    const g = lv.groups.find((x) => x.key === groupKey);
    const ex = g.list[no - 1];
    const name = g.name ? g.name(ex) : `${g.title} ${no}`;
    const pre = typeof titlePrefix === 'function' ? titlePrefix(lv) : titlePrefix;
    return {
      id: `kurs-${id}-${levelId}${groupKey}-${no}`,
      level: 'kurs',
      title: `${pre}${name}`,
      desc: g.hint,
      bpm: ex.bpm || lv.bpm || bpm,
      beatsPerMeasure: ex.meter,
      meterLabel: ex.meterLabel || lv.meterLabel,
      notes: toSteps(ex, `${pre}${lv.title} · ${name}`),
      course: { book: { book: id, level: levelId, group: groupKey, no }, speed: ex.speed || 0.75, hint: g.hint },
    };
  }

  /** Hazır bölümlerin bütün alıştırmaları, kitaptaki sırayla */
  function order() {
    const out = [];
    for (const lv of levels) {
      if (!isReady(lv)) continue;
      for (const g of lv.groups) g.list.forEach((_, i) => out.push({ book: id, level: lv.id, group: g.key, no: i + 1 }));
    }
    return out;
  }

  return { id, prefix, levels, stages, points, isReady, key, song, order, total: () => order().length };
}
