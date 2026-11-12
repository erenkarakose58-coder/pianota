// ── Kitap: bölüm bölüm ilerleyen bir kurs (Beyer, Parçalar …) ──────────────
// Her kitap aynı biçimdedir: bölümler (levels) → gruplar (groups) → alıştırmalar
// (core/notation.js kısa yazımıyla: {meter, r, l, a?, thumbR, thumbL, …}).
// Kurs ekranı (#<kitap>, #<kitap>/<bölüm>) ve şov bandı bu nesneyi okur.

import { toSteps } from '../core/notation.js';

/**
 * @param {{id:string, prefix:string, levels:object[], stages:Object<number,string>,
 *          titlePrefix:string|((lv)=>string), bpm:number, points:number}} o
 *   prefix: ilerleme anahtarının ilk harfi (Beyer "B", Parçalar "S") — başka kurslarla karışmasın
 */
export function makeBook({ id, prefix, levels, stages, titlePrefix, bpm, points }) {
  const isReady = (lv) => !!lv.groups;
  const key = (levelId, groupKey) => `${prefix}${levelId}${groupKey}`;
  const level = (levelId) => levels.find((x) => x.id === levelId);
  const cache = new Map();       // alıştırma → şarkı (kısa yazım bir kez çözülür)

  /** Bir alıştırmanın çalınabilir şarkısı */
  function song(levelId, groupKey, no) {
    const id3 = `${levelId}${groupKey}-${no}`;
    if (cache.has(id3)) return cache.get(id3);
    const lv = level(levelId);
    const g = lv.groups.find((x) => x.key === groupKey);
    const ex = g.list[no - 1];
    const name = exerciseName(g, ex, no);
    const pre = typeof titlePrefix === 'function' ? titlePrefix(lv) : titlePrefix;
    const s = {
      id: `kurs-${id}-${id3}`,
      level: 'kurs',
      title: `${pre}${name}`,
      desc: g.hint,
      bpm: ex.bpm || lv.bpm || bpm,
      beatsPerMeasure: ex.meter,
      meterLabel: ex.meterLabel || lv.meterLabel,
      notes: toSteps(ex, `${pre}${lv.title} · ${name}`),
      course: { book: { book: id, level: levelId, group: groupKey, no }, speed: ex.speed || 0.75, hint: g.hint },
    };
    cache.set(id3, s);
    return s;
  }

  /** Alıştırmanın kısa künyesi: eller, ölçü, ölçü sayısı, eşlik */
  function meta(levelId, groupKey, no) {
    const s = song(levelId, groupKey, no);
    const ex = level(levelId).groups.find((x) => x.key === groupKey).list[no - 1];
    const beats = s.notes.reduce((a, st) => a + st.d, 0);
    return {
      hands: ex.r && ex.l ? 'İki el' : ex.r ? 'Sağ el' : 'Sol el',
      meter: s.meterLabel || `${ex.meter}/4`,
      bars: Math.round(beats / ex.meter),
      accompanied: !!ex.a,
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

  /** Bölümün alıştırma sayıları: [biten, toplam] */
  function count(progress, lv) {
    if (!isReady(lv)) return [0, 0];
    let done = 0, total = 0;
    for (const g of lv.groups) g.list.forEach((_, i) => { total++; if (progress.isDone(key(lv.id, g.key), i + 1)) done++; });
    return [done, total];
  }

  /**
   * Sıradaki (bitmemiş ilk) alıştırma — kitabın sırasıyla; hepsi seçilebilir, bu yalnız öneri.
   * `after` verilirse az önce çalınanın ardından gelen ilk bitmemiş alıştırma (öğrenci
   * istediği yerden ilerler); yoksa baştan ilk bitmemiş.
   */
  function next(progress, after = null) {
    const list = order();
    const undone = (it) => !progress.isDone(key(it.level, it.group), it.no);
    if (after && after.level) {
      const i = list.findIndex((it) => it.level === after.level && it.group === after.group && it.no === after.no);
      const nx = list.slice(i + 1).find(undone);
      if (nx) return nx;
    }
    return list.find(undone) || null;
  }

  return { id, prefix, levels, stages, points, isReady, key, level, song, meta, order, count, next, total: () => order().length };
}

/** Alıştırmanın adı: grubun kendi adlandırması ya da "<grup> <no>" */
export function exerciseName(group, ex, no) {
  return group.name ? group.name(ex) : `${group.title} ${no}`;
}
