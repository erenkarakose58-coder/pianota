// ── Beyer Op. 101, No. 32–49 — notaları genişletmek, yeni el pozisyonları ────
// Kaynak: Edition Peters No. 2721, s. 30–39 (IMSLP #81208, kamu malı).
// 32–34: düet (öğrenci Prima; sağ el Sol5–Re6, sol el Sol4–Re5), öğretmen eşliği `a`.
// 35–36: sağ el Do5–Sol5, sol el Sol3–Re4 (Si3, Do4 ile). 37–40: sağ el Sol4–Re5, sol el Sol3–Re4.
// Audiveris çıktısı sayfayla ölçü ölçü karşılaştırıldı; öğretmen partisinde okunamayan
// akorlar, öğrencinin ezgisine uyan armoniyle sayfadan yazıldı.

const E = (label, meter, r, l, thumbR, thumbL, opt = {}) => ({ label, meter, r, l, thumbR, thumbL, ...opt });
const down = (s) => s.replace(/([a-g][#b]*)(\d)/g, (_, p, o) => p + (Number(o) - 1));   // bir oktav aşağı

const G = 'b3e d4e g3e d4e b3e d4e', D7 = 'c4e d4e f#4e d4e c4e d4e';

// No. 32 (Andante)
const R32 = 'd6q c6q b5q | a5h. | c6q b5q a5q | b5h. | d6q c6q b5q | a5h. | c6q b5q a5q | g5h. |: ' +
  'a5q b5q a5q | d6h a5q | b5h a5q | b5h a5q | a5q b5q a5q | d6h a5q | b5h a5q | d6h. | d6q c6q b5q | a5h. | c6q b5q a5q | g5h. | d6q c6q b5q | a5h. | c6q b5q a5q | g5h. :|';
const T32a = ['b3e d4e a3e d4e g3e d4e', 're e3e a3e c4e e4e c4e', 'a3e d4e g3e d4e f#3e d4e', 'g3e b3e d4e b3e g3e b3e', 'g3e d4e f#3e d4e g3e d4e'];
const A9 = 're g3+a3e re g3+b3e re g3+a3+c#4e', D9 = 're a3+d4e re f#3+a3+d4e re a3+d4e', A11 = 're a3+c#4+e4e re a3+c#4+e4e re a3+c#4+e4e';
const A32 = [
  [...T32a, T32a[1], T32a[2], T32a[3]].join(' | ') + ' |: ' +
  [A9, D9, A11, D9, A9, D9, A11, 'a3+d4e g3e f#3e e3e d3e c3e', ...T32a, T32a[1], T32a[2], 'g3e b3e d4e b3e g3q'].join(' | ') + ' :|',
  'g2h. | c2+c3h. | d2+d3h. | g2h. | b2q a2q g2q | c2+c3h. | d2+d3h. | g2h. |: e3q a2q e3q | f#3q a2q f#3q | g3q a2q g3q | f#3q a2q f#3q | e3q a2q e3q | f#3q a2q f#3q | g3q a2q g3q | ' +
  'f#3e e3e d3e c3e b2e a2e | g2h. | c2+c3h. | d2+d3h. | g2h. | b2q a2q g2q | c2+c3h. | d2+d3h. | g1+g2h. :|',
];

// No. 33 (Allegretto)
const R33 = 'b5q g5q d6q | b5q g5q d6q | c6q a5q d6q | b5h g5q | b5q g5q d6q | b5q g5q d6q | c6q a5q d6q | g5h. |: ' +
  'c6q a5q d6q | b5q a5q g5q | c6q a5q d6q | b5q a5q g5q | b5q g5q d6q | b5q g5q d6q | c6q a5q d6q | g5h. :|';
const gq = (c) => `${c}q ${c}q ${c}q`;
const A33 = [
  `b3+d4h. | b3+d4h. | c4+d4h. | ${gq('b3+d4')} | b3+d4h. | b3+d4h. | c4+d4h. | ${gq('b3+d4')} |: c4+d4h. | b3+d4h. | c4+d4h. | b3+d4h. | b3+d4h. | b3+d4h. | c4+d4h. | b3+d4q g3h :|`,
  `g2+d3+g3h. | g2+d3+g3h. | a2+d3+f#3h. | ${gq('g2+d3+g3')} | g2+d3+g3h. | g2+d3+g3h. | a2+d3+f#3h. | ${gq('g2+d3+g3')} |: ` +
  'a2+d3+f#3h. | g2+d3+g3h. | a2+d3+f#3h. | g2+d3+g3h. | g2+d3+g3h. | g2+d3+g3h. | a2+d3+f#3h. | g2+d3+g3q g1+g2h :|',
];

// No. 34 (Andante)
const R34 = 'g5q b5q d6q | a5h. | g5q b5q d6q | a5h. | g5q b5q d6q | d6q c6q a5q | g5q b5q a5q | g5h. |: ' +
  'a5q d6q c6q | b5h. | c6q a5q c6q | b5h. | a5q d6q c6q | b5h. | g5q b5q a5q | d6h. | g5q b5q d6q | a5h. | g5q b5q d6q | a5h. | g5q b5q d6q | d6q c6q a5q | g5q b5q a5q | g5h. :|';
const C34 = 'e3e g#3e a3e c4e e3e c4e', V34 = 'b3e d4e g3e d4e f#3e d4e', END34 = 'g3e b3e d4e b3e g3q';
const D34 = 're f#3e a3e d4e a3e f#3e', G34 = 're g3e b3e d4e b3e g3e';
const A34 = [
  [G, D7, G, D7, G, C34, V34, END34].join(' | ') + ' |: ' +
  [D34, G34, D34, G34, D34, G34, 're g3e b3e e4e re g3+a3+c#4+e4e', 'f#3+a3+d4h rq', G, D7, G, D7, G, C34, V34, END34].join(' | ') + ' :|',
  'g2h. | d2+d3h. | g2h. | d2+d3h. | g2h. | c2+c3h. | d2+d3h d2+d3q | g2h. |: d2+d3h. | g1+g2h. | d2+d3h. | g1+g2h. | d2+d3h. | g1+g2h. | e2+e3h a1+a2q | ' +
  'd2+d3e e2+e3e d2+d3e c2+c3e b1+b2e a1+a2e | g1+g2h. | d2+d3h. | g1+g2h. | d2+d3h. | g1+g2h. | c2+c3h. | d2+d3h d2+d3q | g1+g2h. :|',
];

export const NO32_49 = [
  E('32', 3, R32, down(R32), 'g5', 'd5', { a: A32, bpm: 76 }),
  E('33', 3, R33, down(R33), 'g5', 'd5', { a: A33, bpm: 112 }),
  E('34', 3, R34, down(R34), 'g5', 'd5', { a: A34, bpm: 76 }),
  E('35', 4, 'c5q d5q e5q f5q | d5q e5q f5q g5q | f5q e5q d5q c5q | d5w | c5q d5q e5q f5q | d5q e5q f5q g5q | f5q e5q d5q e5q | c5h. c5q |: ' +
    'd5q e5q f5q g5q | f5q e5q d5q c5q | d5q e5q f5q g5q | f5q e5q d5h | c5q d5q e5q f5q | d5q e5q f5q g5q | f5q e5q d5q c5q | d5w | c5q d5q e5q f5q | d5q e5q f5q g5q | f5q e5q d5q e5q | c5w :|',
    'c4w | b3w | c4w | b3q d4q b3q g3q | c4w | b3w | c4h g3h | c4q g3q c4h |: b3w | c4w | b3w | c4h b3q g3q | c4w | b3w | c4w | b3q d4q b3q g3q | c4w | b3w | c4h g3h | c4q g3q c4h :|',
    'c5', 'd4', { name: 'No. 35 · Hep bağlı (legato)' }),
  E('36', 4, 'c5q e5q d5q c5q | d5q f5q e5q d5q | e5q g5q e5q c5q | d5w | c5q e5q d5q c5q | d5q f5q e5q d5q | e5q c5q d5q g5q | c5h. c5q |: ' +
    'd5w | e5q c5q g5q e5q | d5w | e5q g5q f5q d5q | c5q e5q d5q c5q | d5q f5q e5q d5q | e5q c5q g5q e5q | d5w | c5q e5q d5q c5q | d5q f5q e5q d5q | e5q c5q d5q g5q | c5w :|',
    'c4w | b3w | c4w | b3q d4q b3q g3q | c4w | b3w | c4h b3q g3q | c4q g3q c4h |: b3q d4q b3q g3q | c4w | b3q d4q b3q g3q | c4h d4q b3q | c4w | b3w | c4w | b3q d4q b3q g3q | c4w | b3w | c4h b3q g3q | c4q g3q c4h :|',
    'c5', 'd4'),
  E('37', 3, 'g4q b4q g4q | a4h. | g4q b4q g4q | a4h. | g4q b4q d5q | d5q c5q a4q | b4q c5q a4q | g4h. |: ' +
    'a4q b4q a4q | g4q b4q d5q | a4q b4q a4q | g4q b4q d5q | a4q b4q a4q | g4q b4q d5q | d5q c5q b4q | a4h. | g4q b4q g4q | a4h. | g4q b4q g4q | a4h. | g4q b4q d5q | d5q c5q a4q | b4q c5q a4q | g4h. :|',
    'b3h. | c4q d4q c4q | b3h. | c4q d4q c4q | b3h. | c4h. | d4h c4q | b3q d4q g3q |: ' +
    'c4h. | b3h. | c4h. | b3h. | c4q d4q c4q | b3h. | b3q a3q g3q | d4q c4q a3q | b3h. | c4q d4q c4q | b3h. | c4q d4q c4q | b3h. | c4h. | d4h c4q | b3q d4q g3q :|',
    'g4', 'd4', { bpm: 108 }),
  E('38', 4, 'g4h b4h | d5h. c5q | b4q b4q a4q a4q | g4h rh | d5q d5q c5q c5q | b4q b4q a4q a4q | d5q d5q c5q c5q | b4q b4q a4q a4q | g4h b4h | d5h. c5q | b4q b4q a4q a4q | g4w',
    'b3q g3q d4q g3q | b3q a3q b3q c4q | d4q g3q c4q d4q | b3q d4q b3q g3q | b3q d4q a3q d4q | g3q d4q c4q d4q | b3q d4q a3q d4q | g3q d4q c4q d4q | b3q a3q g3q a3q | b3q c4q b3q a3q | g3q d4q c4q d4q | b3q d4q g3h',
    'g4', 'd4', { name: 'No. 38 · Çocuk şarkısı (Kış geldi)' }),
  E('39', 4, 'b4h c5h | d5h c5h | b4h a4h | g4w | a4h g4h | a4h g4h | c5h b4h | a4q d5q c5q a4q | b4h c5h | d5h c5h | b4h a4h | g4w | a4h g4h | c5h b4h | a4q c5q b4q a4q | g4q b4q g4h',
    'g3q d4q a3q d4q | b3q d4q a3q d4q | g3q d4q c4q d4q | b3q d4q b3q d4q | c4q d4q b3q d4q | c4q d4q b3q d4q | a3q d4q g3q b3q | d4w | ' +
    'g3q d4q a3q d4q | b3q d4q a3q d4q | g3q d4q c4q d4q | b3q d4q b3q d4q | c4q d4q b3q d4q | a3q d4q g3q b3q | c4q a3q d4q c4q | b3q d4q g3h',
    'g4', 'd4'),
  E('40', 4, 'g4h b4q a4q | g4q b4q d5q b4q | g4q b4q d5q b4q | a4q c5q b4q a4q | g4h b4q a4q | g4q b4q d5q b4q | g4q b4q d5q b4q | a4q b4q g4h |: ' +
    'a4q d5q g4q d5q | c5q d5q b4q d5q | a4q d5q g4q d5q | c5q d5q b4q d5q | g4h b4q a4q | g4q b4q d5q b4q | g4q b4q d5q b4q | a4q b4q g4h :|',
    'g3q b3q d4q c4q | b3q g3q b3q d4q | b3q g3q b3q d4q | c4q a3q d4h | g3q b3q d4q c4q | b3q g3q b3q d4q | b3q g3q b3q d4q | c4q d4q b3q g3q |: ' +
    'c4q d4q b3q d4q | a3q d4q g3q d4q | c4q d4q b3q d4q | a3q d4q g3q d4q | g3q b3q d4q c4q | b3q g3q b3q d4q | b3q g3q b3q d4q | c4q d4q b3q g3q :|',
    'g4', 'd4'),
];

// ── No. 41–49 ────────────────────────────────────────────────────────────
// 41–43: düet, La minör (öğrenci sağ el La5–Mi6, sol el La4–Mi5). 44: sekizliğe kadar nota
// değerleri, sağ elde oktav işareti (8va: Do6–Sol6), öğretmen eşlikli. Ardından kitaptaki
// numarasız "sekizlik alıştırması" ve 45–49 (iki el, öğretmensiz). 46–49'da sol el Si3'e uzanır:
// kitabın parmakları elle verildi (Si3 = 5, Re4 = 3, 49'da Do4 = 4); 47'de Mi4'te başparmak.

/** Belirli tek notalara kitabın parmağını ekle: fing('b3q d4q', {b3: 5}) → 'b3q-5 d4q' */
const fing = (src, map) => src.split(' ').map((tk) => {
  const m = /^([a-g][#b]*\d)([whqes]\.?)(~?)$/.exec(tk);
  return m && map[m[1]] ? `${m[1]}${m[2]}-${map[m[1]]}${m[3]}` : tk;
}).join(' ');

const AM = 'e3+a3+c4+e4w', E7 = 'e3+g#3+b3+d4w';
const A41 = [
  `${AM} | e3+a3+c4w | ${E7} | ${AM} | ${AM} | ${AM} | ${E7} | ${'e3+a3+c4+e4q '.repeat(4).trim()} |: ` +
  `f3+g3+b3+d4w | e3+g3+c4w | g3+b3+d4+f4w | g3+c4+e4h g#3+b3+d4+e4h | ${AM} | ${AM} | ${E7} | ${AM} | ${AM} | ${AM} | ${E7} | e3+a3+c4+e4q e3+a3+c4+e4q c3+e3+a3h :|`,
  `a1+a2w | a1+a2w | e2w | a1+a2w | a1+a2w | a1+a2w | e2w | ${'a1+a2q '.repeat(4).trim()} |: ` +
  'g1+g2w | c2+c3w | g1+g2w | c2+c3h e2+e3h | a1+a2w | a1+a2w | e2w | a1+a2w | a1+a2w | a1+a2w | e2w | a1+a2q a1+a2q a1+a2h :|',
];
const R41 = 'e6q d6q c6q b5q | a5q b5q c6q a5q | b5q c6q d6q b5q | c6q e6q c6q a5q | e6q d6q c6q b5q | a5q b5q c6q a5q | b5q c6q d6q e6q | a5w |: ' +
  'b5q c6q d6q b5q | c6q d6q e6q c6q | b5q c6q d6q b5q | c6q d6q e6q e6q | e6q d6q c6q b5q | a5q b5q c6q a5q | b5q c6q d6q b5q | c6q e6q c6q a5q | ' +
  'e6q d6q c6q b5q | a5q b5q c6q a5q | b5q c6q d6q e6q | a5w :|';

const T42a = 'e4e e3e d4e e3e c4e e3e', T42b = 'c4e e3e b3e e3e a3e e3e', T42c = 'g#3e e3e a3e e3e g#3e e3e';
const A42 = [
  `${T42a} | ${T42b} | ${T42c} | c3e e3e a3e c4e a3e e3e | ${T42a} | ${T42b} | ${T42c} | c3e e3e a3e c4e e4e c4e |: ` +
  `d4e g3e c4e g3e d4e g3e | e4e g3e f4e g3e g4e g3e | f4e g3e g4e g3e f4e g3e | e4e c4e a3e e3e a3e c4e | ${T42a} | c4e e4e b3e e4e a3e e4e | g#3e e3e a3e e3e g#3e d3e | c3e e3e a3e c4e a3q :|`,
  'a1h. | a2h. | e2h. | a2h. | a1h. | a2h. | e2h. | a1+a2h. |: g1+g2h. | c2+c3h. | g1+g2h. | a1+a2h. | f2+f3h. | e2+e3h. | e2h. | a1+a2h. :|',
];
const R42 = 'c6q b5q a5q | e6q d6q c6q | b5q c6q b5q | a5h. | c6q b5q a5q | e6q d6q c6q | b5q c6q b5q | a5h. |: ' +
  'b5q a5q b5q | c6q d6q e6q | d6q e6q d6q | c6h. | c6q b5q a5q | e6q d6q c6q | b5q c6q b5q | a5h. :|';

const A43 = [
  'a3q b3q c4q a3q | a3+c4+e4h a3+c4+e4h | g#3+b3+e4h a3+c4+e4q g#3+d4+e4q | a3+c4+e4h rh | a3q b3q c4q a3q | a3+c4+e4h a3+c4+e4h | g#3+b3+e4h a3+c4+e4q g#3+d4+e4q | a3+c4+e4h rh |: ' +
  'g#3+b3q a3+c4q b3+d4q c4+e4q | b3+d4q a3+c4q d3+b3q c3+a3q | b3+d4q c4+e4q d4+f4q g3+g4q | d4+f4q c4+e4q e3+c4q d3+b3q | a3q b3q c4q a3q | a3+c4+e4h a3+c4+e4h | g#3+b3+e4h a3+c4+e4q g#3+d4+e4q | a3+c4+e4w :|',
  'rw | a1+a2q b1+b2q c2+c3q a1+a2q | e2+e3w | a1+a2q c2+c3q e2+e3q a2+a3q | a1+a2q rq rh | a1+a2q b1+b2q c2+c3q a1+a2q | e2+e3h e2+e3h | a1+a2q c2+c3q e2+e3q a2+a3q |: ' +
  'e2+e3q rq rh | a1+a2w | g1+g2w | c2+c3q rq e2h | a1+a2q rq rh | a1+a2q b1+b2q c2+c3q a1+a2q | e2+e3h e2+e3q e2+e3q | a1+a2q e2+e3q a1+a2h :|',
];
const R43 = 'a5q b5q c6q a5q | e6h e6h | b5q d6q c6q b5q | a5w | a5q b5q c6q a5q | e6h e6h | b5q d6q c6q b5q | a5w |: ' +
  'b5q c6q d6q e6q | d6q c6q b5q a5q | b5q c6q d6q e6q | d6q c6q c6q b5q | a5q b5q c6q a5q | e6h e6h | b5q d6q c6q b5q | a5w :|';

// No. 44: öğrenci melodisi (sağ el 8va = Do6–Sol6, sol el Do5–Sol5), öğretmen eşliği
const M44 = 'c5w | d5w | e5w | f5w | g5w | f5w | e5w | d5w | c5h d5h | e5h f5h | g5h f5h | e5h d5h | c5q d5q e5q f5q | g5q f5q e5q d5q | c5q d5q e5q f5q | g5q f5q e5q d5q | ' +
  `${'c5e d5e e5e f5e g5e f5e e5e d5e | '.repeat(4)}c5q d5q e5q f5q | g5q f5q e5q d5q | c5h d5h | e5h f5h | g5h f5h | e5h d5h | c5w | d5w | e5w | f5w | g5w | f5w | e5w | d5w | c5h e5h | c5h. e5q | c5q e5q g5q e5q | c5w`;
const up = (s) => s.replace(/([a-g][#b]*)(\d)/g, (_, p, o) => p + (Number(o) + 1));
const T44 = {
  C: 'c4e g3e e3e g3e c4e e3e g3e c4e', D: 'd4e b3e g3e b3e d4e g3e b3e d4e', E: 'e4e c4e g3e c4e e4e g3e c4e e4e', F: 'f4e c4e f3e c4e f4e f3e c4e f4e',
  G: 'g4e c4e g3e c4e g4e g3e c4e g4e', f: 'f4e c4e a3e c4e f4e a3e d4e f4e', d: 'd4e b3e g3e b3e d4e f3e b3e d4e',
  1: 'c4e e3e g3e c4e d4e f3e g3e d4e', 2: 'e4e g3e c4e e4e f4e f3e c4e f4e', 3: 'g4e g3e c4e g4e f4e a3e d4e f4e', 4: 'e4e g3e c4e e4e d4e f3e b3e d4e',
  u: 'c4q d4q e4q f4q', v: 'g4q f4q e4q d4q', w: 'c4e d4e e4e f4e g4e f4e e4e d4e', g: 'd4e g3e f3e g3e d4e f3e g3e d4e', c: 'c4e g3e e3e g3e c4e g3e e3e g3e',
  z: 'c4q e3+g3+c4q e3+g3+c4h',
};
const B44 = {
  C: 'c3w', D: 'g2w', E: 'c3h bb2h', F: 'a2w', G: 'e2w', f: 'f2w', d: 'g2w', e: 'g2w', 1: 'c3h b2h', 2: 'bb2h a2h', 3: 'e2h f2h', 4: 'g2h g2h',
  u: 'c3e g3e b2e g3e c3e g3e d3e g3e', v: 'e3e g3e d3e g3e c3e g3e f3e g3e', U: 'e3e g3e b2e g3e c3e g3e d3e g3e', V: 'e3e g3e d3e g3e c3e g3e b2e g3e',
  w: 'c3+e3q g3q b2+d3q g3q', b: 'b2w', a: 'bb2w', z: 'c3q c2+c3q c2+c3h',
};
const SEQ44_T = 'CDEFGfEd1234uvuvwwwwuv1234CgEFGfEdcccz'.split('');
const SEQ44_B = 'CDEFGfed1234uvUVwwwwuV1234CbaFGfdeCCCz'.split('');
const A44 = [SEQ44_T.map((k) => T44[k]).join(' | '), SEQ44_B.map((k) => B44[k]).join(' | ')];

const Q = (a) => `|: ${a} :|`;
const ACH = [Q('c5q d5e e5e f5q g5e f5e | e5q f5e e5e d5q e5e d5e'), Q('c5e d5e e5q d5e e5e f5q | e5e f5e g5q f5e e5e d5q'),
  Q('c5e d5e e5e f5e g5e f5e e5e d5e'), 'c5e d5e e5e f5e g5e f5e e5e d5e | c5w'].join(' ');

const R45 = 'c5e d5e c5e d5e e5e f5e e5e f5e | g5e f5e g5e f5e e5e d5e e5e d5e | c5w | g5w | c5e d5e c5e d5e e5e f5e e5e f5e | g5e f5e g5e f5e e5e d5e e5e d5e | ' +
  'c5e d5e c5e d5e e5e f5e e5e f5e | g5e f5e g5e f5e e5e d5e e5e d5e | c5h e5h | g5h e5h | c5e e5e g5e e5e c5e e5e g5e e5e | c5e e5e g5e e5e c5e e5e g5e e5e | ' +
  'c5q e5q g5q e5q | c5e e5e g5e e5e c5e e5e g5e e5e | c5e d5e e5e f5e g5e f5e e5e d5e | c5e e5e g5e e5e c5h';
const L45 = 'c4w | g4w | c4e d4e c4e d4e e4e f4e e4e f4e | g4e f4e g4e f4e e4e d4e e4e d4e | c4e d4e c4e d4e e4e f4e e4e f4e | g4e f4e g4e f4e e4e d4e e4e d4e | ' +
  'c4e d4e c4e d4e e4e f4e e4e f4e | g4e f4e g4e f4e e4e d4e e4e d4e | c4e e4e g4e e4e c4e e4e g4e e4e | c4e e4e g4e e4e c4e e4e g4e e4e | c4h e4h | g4h e4h | ' +
  'c4e e4e g4e e4e c4e e4e g4e e4e | c4q e4q g4q e4q | c4e d4e e4e f4e g4e f4e e4e d4e | c4e e4e g4e e4e c4h';

const S46 = 'f5e e5e d5e e5e f5q d5q | e5e d5e c5e d5e e5q c5q | d5e e5e f5e d5e e5e d5e c5e e5e | d5e e5e f5e e5e g5e f5e e5e d5e | c5e d5e e5e f5e g5e f5e e5e d5e | c5e d5e e5e f5e g5h | f5e e5e d5e e5e f5e e5e d5e g5e';
const R46 = 'c5e d5e e5e f5e g5e f5e e5e d5e | c5e d5e e5e f5e g5h | f5e e5e d5e e5e f5q g5q | e5e d5e c5e d5e e5h | c5e d5e e5e f5e g5e f5e e5e d5e | c5e d5e e5e f5e g5h | ' +
  `f5e e5e d5e e5e f5e e5e d5e g5e | c5h~ c5e c5e d5e e5e | ${S46} | c5h~ c5e c5e d5e e5e | ${S46} | c5w`;
const CG = 'c4q g4q e4q g4q', BG = 'b3q g4q d4q g4q', END46 = 'c4e e4e g4e e4e c4e re rq';
const S46L = `${BG} | ${CG} | b3q g4q c4q e4q | g4w | ${CG} | ${CG} | ${BG}`;
const L46 = fing(`${CG} | ${CG} | ${BG} | ${CG} | ${CG} | ${CG} | ${BG} | ${END46} | ${S46L} | ${END46} | ${S46L} | c4e e4e g4e e4e c4h`, { b3: 5, d4: 3 });

const L47 = fing('c4e b3e c4e g3e b3e g3e | c4e g3e c4e e4e c4q | c4e b3e c4e g3e b3e g3e | c4e g3e c4e e4e c4q | c4e g3e d4e g3e e4e g3e | e4e g3e d4e c4e d4e g3e | ' +
  'b3e g3e c4e g3e d4e g3e | d4e g3e c4e b3e c4e g3e | c4e b3e c4e b3e a3e g3e | e4e c4e b3e c4e g3e c4e~ | c4e b3e c4e a3e b3e g3e | c4e g3e c4e e4e c4q', { e4: 1 });

const S48 = 'd5q. e5e f5q | e5q. d5e c5q | d5q. e5e f5q | e5h. | e5q. d5e c5q | e5q. d5e c5q | d5q. e5e d5q';
const R48 = `e5q~ e5e d5e c5q | e5q. d5e c5q | d5q. e5e f5q | e5h. | e5q~ e5e d5e c5q | e5q. d5e c5q | d5q. e5e d5q | c5h. | ${S48} | c5h. | ${S48} | c5h.`;
const CEG = 'c4q e4q g4q', BDG = 'b3q d4q g4q';
const S48L = `${BDG} | ${CEG} | ${BDG} | ${CEG} | ${CEG} | ${CEG} | ${BDG}`;
const L48 = fing(`${CEG} | ${CEG} | ${BDG} | ${CEG} | ${CEG} | ${CEG} | ${BDG} | ${CEG} | ${S48L} | ${CEG} | ${S48L} | c4h.`, { b3: 5, d4: 3 });

const H49 = 'e5q d5q d5q | c5q e5q e5q | g5q d5q d5q';
const H49b = 'e5q d5q d5q | c5q e5q e5q | g5q d5q d5e e5e';
const R49 = `rh e5e f5e | ${H49} | g5h e5e f5e | ${H49b} | c5h e5e f5e | ${H49} | g5h e5e f5e | ${H49b} | c5h rq`;
const L49 = fing('rh. | b3q g4q f4q | e4q g4q c4q | b3q f4q g4q | c4q e4q g4q | b3q g4q f4q | e4q g4q c4q | b3q f4q g4q | c4q e4+g4q rq | ' +
  'b3e f4e g4h | c4e e4e g4h | b3e f4e g4h | c4e e4e g4h | b3e f4e g4h | c4e e4e g4h | b3e f4e g4q g4q | e4e g4e c4q rq', { b3: 5, c4: 4 });

NO32_49.push(
  E('41', 4, R41, down(R41), 'a5', 'e5', { a: A41, bpm: 108 }),
  E('42', 3, R42, down(R42), 'a5', 'e5', { a: A42, bpm: 76 }),
  E('43', 4, R43, down(R43), 'a5', 'e5', { a: A43 }),
  E('44', 4, up(M44), M44, 'c6', 'g5', { a: A44, name: 'No. 44 · Oktav işareti (8va)' }),
  E('♪', 4, ACH, down(ACH), 'c5', 'g4', { name: 'Sekizlik alıştırması' }),
  E('45', 4, R45, L45, 'c5', 'g4'),
  E('46', 4, R46, L46, 'c5', 'g4', { name: 'No. 46 · Birinci ve ikinci son' }),
  E('47', 3, 'e5q e5q d5q | c5h. | e5q e5q d5q | c5h. | e5q f5q g5q | g5q f5e e5e f5q | d5q e5q f5q | f5q e5e d5e e5q | e5q e5q f5q | g5h. | e5q e5q d5q | c5h.',
    L47, 'c5', 'd4', { name: 'No. 47 · Çocuk şarkısı (Elveda kış)' }),
  E('48', 3, R48, L48, 'c5', 'g4', { bpm: 108 }),
  E('49', 3, R49, L49, 'c5', 'g4', { bpm: 108, name: 'No. 49 · Halk şarkısı' }),
);
