// ── Beyer Op. 101, No. 2 — Tema ve 8 çeşitleme (üç el, öğrenci sol el) ──────
// Kaynak: Edition Peters No. 2721, s. 14–17 (IMSLP #81208, kamu malı).
// Öğrenci (s. 15, 17): yalnız sol el, Sol anahtarında. Tema–5. çeşitleme: Sol4–La4–Si4
// (3-2-1, başparmak Si4); 6–8: Sol4–Re5 beş parmak (5-4-3-2-1, başparmak Re5).
// Öğretmen (s. 14, 16): Sol majör eşlik (`a`); Audiveris ile okunup sayfayla düzeltildi.

const n = (tok, k) => Array(k).fill(tok).join(' ');
const bars = (map, seq) => seq.split('').map((c) => map[c]).join(' | ');

// Tema ve 1. çeşitleme (eşlikleri aynı): G = Sol majör, D = Re7
const T = { G: 'b3q d4q b3q d4q', D: 'c4q d4q c4q d4q', E: 'b3q d4q b3h' };
const TB = { G: 'g2+d3+g3w', D: 'd3+f#3w', E: 'g2+d3+g3w' };
const THEME_SEQ = 'GGDGGGDGDGDGGGDE';
const ACC_T = [bars(T, THEME_SEQ), bars(TB, THEME_SEQ)];

// 2. çeşitleme: üst ses aynı; iç ses dörtlük, bas Sol2'de tutulur
const V2 = { G: 'b3q d4q b3q d4q', D: 'c4q d4q c4q d4q', d: 'c4q d4h c4q', E: 'b3q d4q b3h' };
const V2i = { G: 'g3q d3q g3q d3q', D: 'f#3q d3q f#3q d3q', d: 'f#3q d3q f#3q d3q', E: 'g3q d3q g3+b3h' };
const V2_SEQ = 'GGDGGGdGDGDGGGdE';

// 3. çeşitleme (3/4): G = Sol; A = La7→Re7 (Do♯ ile)
const V3 = { G: 'g3+b3+d4h.', A: 'g3+a3+c#4q g3+a3+c#4q f#3+c4+d4q', a: 'g3+a3+c#4h f#3+c4+d4q', g: 'g3+b3+d4q g3+b3+d4q g3+b3+d4q' };
const V3b = { G: 'g1+g2h.', A: 'e2+e3q e2+e3q d2+d3q', a: 'e2+e3h d2+d3q', W: 'g1+g2q b1+b2q d2+d3q', w: 'g1+g2q b1+b2q g1+g2q', g: 'g1+g2h b1+b2q', e: 'g1+g2q d2+d3q g1+g2q' };
const V3_UP = 'GGAGGGAG' + 'agAGGGAG';
const V3_LO = ['G', 'G', 'A', 'W', 'G', 'G', 'A', 'w', 'a', 'g', 'A', 'W', 'G', 'G', 'A', 'e'];

// 4. çeşitleme (2/4): sekizlik kırık akor, sus ile başlar
const V4 = { G: 're g3e b3e d4e', D: 're f#3e c4e d4e', X: 're g3+b3+d4e re f#3+c4+d4e', E: 'g3+b3+d4h' };
const V4b = { G: 'g1+g2h', D: 'd2+d3h', X: 'g1+g2q d2+d3q', E: 'g1+d2+g2h' };
const V4_SEQ = 'GGDDGGDGDGDXGGDE';

// 5. çeşitleme (3/4, ikinci yarı tekrarlı)
const V5 = { G: n('b3e d4e', 3), D: n('c4e d4e', 3), A: n('g3+a3e c#4e', 3), F: 'f#3+a3e d4e c#4e d4e c4e d4e', E: 'b3+d4h.' };
const V5b = { G: 'g2+g3h.', D: 'd3+f#3h.', A: 'e2+e3h.', a: 'a1+a2h.', F: 'd2+d3h.', E: 'g2+g3h.' };

// 6. çeşitleme: dörtlük akorlar; Re ölçüsünde iç seste Sol–Fa♯–Mi–Fa♯
const V6 = { G: n('g3+b3+d4q', 4), D: 'g3+a3+d4q f#3+a3+d4q e3+g3+d4q f#3+a3+d4q', W: 'a3+d4q a3+d4q g3+d4q f#3+a3+d4q', E: 'g3+b3+d4q g3+b3+d4q g3+b3+d4h' };
const V6b = { G: n('g2+d3q', 4), D: n('d2+d3q', 4), W: 'g2+g3q f#2+f#3q e2+e3q d2+d3q', H: 'g1+g2w', E: 'g2+d3q g2+d3q g2+d3h' };
const V6_UP = 'GGDGGGDG' + 'DGWGGGDE';
const V6_LO = 'GGDGGGDG' + 'DGWHGGDE';

// 7. çeşitleme: noktalı ritimli akorlar, bas birlik
const dot = (ch) => `${ch}q ${ch}e. ${ch}s ${ch}q ${ch}q`;
const V7 = { G: dot('g3+b3+d4'), D: dot('f#3+a3+d4'), E: 'g3+b3+d4q g3+b3+d4e. g3+b3+d4s g3+b3+d4h' };
const V7b = { G: 'g2w', D: 'd2w', E: 'g2h g1h' };
const V7_SEQ = 'GGDGGGDGDGDGGGDE';

// 8. çeşitleme (3/4): sekizlik kırık akor, ikinci yarı tekrarlı
const V8 = { G: 're d3e g3e b3e g3e d3e', D: 're d3e f#3e a3e f#3e d3e', S: 're d3e f#3e c4e f#3e d3e' };
const V8b = { G: 'g1+g2h.', D: 'd2h.', S: 'd2h.' };

const half = (map, seq) => bars(map, seq);
const rep2 = (map, a, b) => `${half(map, a)} |: ${half(map, b)} :|`;

const P = (label, meter, l, a, thumbL = 'b4') => ({ label, meter, l, a, thumbL });

export const NO2 = [
  P('Tema', 4, 'g4w | b4w | a4w | b4w | g4w | b4w | a4w | g4w | a4w | b4w | a4w | b4w | g4w | b4w | a4w | g4w', ACC_T),
  P('1', 4, 'g4h g4h | b4h b4h | a4h a4h | b4w | g4h g4h | b4h b4h | a4h a4h | g4w | a4h a4h | b4h g4h | a4h a4h | b4w | g4h g4h | b4h b4h | a4h a4h | g4w', ACC_T),
  P('2', 4, 'g4h. a4q | b4h. g4q | a4h. a4q | b4w | g4h. a4q | b4h. g4q | a4h b4q a4q | g4w | a4h. a4q | b4h g4h | a4h. a4q | b4h. a4q | g4h. a4q | b4h. g4q | a4h b4q a4q | g4w',
    [bars(V2, V2_SEQ), bars(V2i, V2_SEQ), n('g2w', 16).split(' ').join(' | ')]),
  P('3', 3, 'g4q a4q b4q | b4q a4q g4q | a4q a4q a4q | b4h. | g4q a4q b4q | b4q a4q g4q | a4q a4q a4q | g4h. | a4q a4q a4q | b4h g4q | a4q a4q a4q | b4h. | g4q a4q b4q | b4q a4q g4q | a4q a4q a4q | g4h.',
    [bars(V3, V3_UP), V3_LO.map((k) => V3b[k]).join(' | ')]),
  P('4', 2, 'g4q g4q | b4h | a4q a4q | b4q a4q | g4q g4q | b4h | a4q a4q | g4h | a4q a4q | b4q g4q | a4q a4q | b4q a4q | g4q g4q | b4h | a4q a4q | g4h',
    [bars(V4, V4_SEQ), bars(V4b, V4_SEQ)]),
  P('5', 3, 'g4q b4q b4q | g4q b4q b4q | a4q g4q a4q | b4h. | g4q b4q b4q | g4q b4q b4q | a4q b4q a4q | g4h. |: a4q a4q a4q | b4h a4q | g4q a4q b4q | a4h. | g4q b4q b4q | g4q b4q b4q | a4q b4q a4q | g4h. :|',
    [rep2(V5, 'GGDGGGDG', 'AAAFGGDE'), `${bars(V5b, 'GGDGGGDG')} |: ${bars(V5b, 'AAaFGGDE')} :|`]),
  P('6', 4, 'g4h d5h | b4h d5h | a4h d5h | b4w | g4h d5h | b4h d5h | a4h d5h | g4w | a4h d5h | b4h g4h | a4h d5h | b4w | g4h d5h | b4h d5h | a4h d5h | g4w',
    [bars(V6, V6_UP), bars(V6b, V6_LO)], 'd5'),
  P('7', 4, 'g4q d5h b4q | g4q d5h b4q | a4q d5h c5q | b4w | g4q d5h b4q | g4q d5h b4q | a4q d5q c5q a4q | g4w | a4q d5h c5q | b4h d5h | a4q d5h c5q | b4w | g4q d5h b4q | g4q d5h b4q | a4q d5q c5q a4q | g4w',
    [bars(V7, V7_SEQ), bars(V7b, V7_SEQ)], 'd5'),
  P('8', 3, 'g4q d5q d5q | b4q d5q d5q | a4q d5q d5q | b4h d5q | g4q d5q d5q | b4q d5q d5q | c5q a4q d5q | g4h rq |: c5q d5q c5q | b4q d5q d5q | a4q d5q c5q | b4h d5q | g4q d5q d5q | b4q d5q d5q | c5q a4q d5q | g4h rq :|',
    [rep2(V8, 'GGDGGGSG', 'DGDGGGSG'), rep2(V8b, 'GGDGGGSG', 'DGDGGGSG')], 'd5'),
];
