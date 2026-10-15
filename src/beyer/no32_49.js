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
