// ── Adım biçimi ───────────────────────────────────────────────────────────
// Bir şarkı ADIMlardan oluşur: aynı anda basılacak notalar (iki elde de olabilir).
//   { r: [midi…], l: [midi…], d }   r = sağ el, l = sol el, d = vuruş süresi
//   { rest: true, d }               sessizlik
// Alanlar: hr/hl elin basılı tutma süresi (verilmezse d), v vuruş gücü 0..1,
// sus sesin çınlama süresi (pedal; görüntüyü değil yalnız sesi uzatır),
// fr/fl elle verilen parmaklar, a eşlik (yalnız ses): [[midi, tutma_vuruşu], …].
// Çalar, zaman çizelgesi, nota kâğıdı ve 3B görünüm adımı HEP buradan yorumlar.

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C4" → 60, "F#3" → 54, "Bb3" → 58 (orta Do = C4 = 60) */
export function n(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`geçersiz nota adı: ${name}`);
  return 12 * (Number(m[3]) + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}

/**
 * Bir adımı çalınabilir hale getirir.
 * @returns {null | {kind:'step', right:number[], left:number[], holdR:number, holdL:number, v:number, sus:number,
 *                   fingersR:number[]|null, fingersL:number[]|null,
 *                   notes:{midi:number, hand:'R'|'L'}[], d:number}}
 */
export function resolveNote(note) {
  if (!note || note.rest) return null;
  const right = note.r || [], left = note.l || [];
  if (!right.length && !left.length) return null;
  return {
    kind: 'step', right, left, d: note.d, holdR: note.hr ?? note.d, holdL: note.hl ?? note.d,
    fingersR: note.fr || null, fingersL: note.fl || null,   // ders adımlarında elle verilen parmaklar
    v: note.v ?? 0.8, sus: note.sus ?? 0,
    notes: [...left.map((midi) => ({ midi, hand: 'L' })),
            ...right.map((midi) => ({ midi, hand: 'R' }))],
  };
}

/** Şarkının vuruş ve ölçü sayısı */
export function songMeasures(song) {
  const per = song.beatsPerMeasure || 4;
  const beats = song.notes.reduce((a, s) => a + s.d, 0);
  return { per, beats, measures: Math.max(1, Math.ceil(beats / per - 1e-9)) };
}
