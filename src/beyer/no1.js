// ── Beyer Op. 101, No. 1 — Tema ve 12 çeşitleme (üç el) ────────────────────
// Kaynak: Edition Peters No. 2721, s. 10–13 (IMSLP #81208, kamu malı).
// Öğrenci (s. 11, 13): yalnız sağ el, Do5–Sol5 beş parmak pozisyonu (kitaptaki gibi).
// Öğretmen (s. 10, 12): eşlik (`a`), uygulama yalnız sesini çalar.
// Öğretmen partisi Audiveris ile okunup sayfayla karşılaştırılarak düzeltildi; öğrenci
// partisi sayfadan elle okundu. 4. ile 10., 6. ile 11. çeşitlemenin eşliği kitapta aynıdır.

const n = (tok, k) => Array(k).fill(tok).join(' ');
const C = 'g3+c4+e4', G = 'g3+b3+d4', G7 = 'g3+d4+f4', G7b = 'f3+b3+d4', V2 = 'g3+d4', END = 'e3+g3+c4';

// Temanın armonisi: I · V · I · V · V7 · I · V–V7 · I
const CHORDS4 = [n(C + 'q', 4), n(V2 + 'q', 4), n(C + 'q', 4), n(G + 'q', 4), n(G7 + 'q', 4), n(C + 'q', 4),
  `${G}q ${G}q ${G7b}q ${G7b}q`, `${END}q ${END}q ${END}h`].join(' | ');

const ACC_4_10 = [
  [`${C}h ${C}q ${C}q | ${G7}h ${G7}q ${G7}q | ${C}h ${C}q ${C}q | ${G}w | ${G7}h ${G7}q ${G7}q | ${C}h a3+c4+e4q a3+c4+e4q | a3+c4+d4q a3+c4+d4q ${G7b}h | ${END}q ${END}q ${END}h`,
   'c3h c3q c3q | b2h b2q b2q | c3h e3q c3q | g2q d3q b2q g2q | b2h b2q b2q | c3h a2q a2q | f2q f2q g2h | c3q g2q c2h'],
];
const ACC_6_11 = [
  'e4q d4q c4h | f4q e4q d4h | c4q d4q e4q c4q | b3+d4w | b3q c4q d4h | c4q d4q e4q c4q | d4h e4q d4q | c4w',
  'rw | rw | rw | rw | rw | rw | c4h g3q f3q | e3w',
  'rw | rw | rw | rw | rw | rw | a3q ab3q rh | rw',
  'c2+c3h. g2+g3q | g1+g2h. g2+g3q | c2+c3h. e2+e3q | g1+g2q b1+b2q d2+d3q g2+g3q | g1+g2h. g2+g3q | c2+c3h. e2+e3q | f2h g1+g2h | c2+c3q g1+g2q c2+c3h',
];
const dot = (ch) => `rq ${ch}e. ${ch}s ${ch}q ${ch}q`;

/** Her parça: öğrenci (r) + öğretmen eşliği (a) */
const P = (label, meter, r, a) => ({ label, meter, r, a, thumbR: 'c5' });

export const NO1 = [
  P('Tema', 4, 'c5w | d5w | e5w | d5w | f5w | e5w | d5w | c5w',
    [CHORDS4, 'c3w | b2w | c3w | g2w | b2w | c3w | g2w | c3w']),
  P('1', 4, 'c5h c5h | d5h d5h | e5h e5h | d5h d5h | f5h f5h | e5h e5h | d5h d5h | c5w',
    [CHORDS4, 'c3h c3h | b2h b2h | c3h c3h | g2h g2h | b2h b2h | c3h c3h | g2h g2h | c3h c2h']),
  P('2', 4, 'c5h. c5q | d5h. d5q | e5h. e5q | d5h. d5q | f5h. d5q | e5h. c5q | d5h e5q d5q | c5w',
    [CHORDS4, `${n('c3q', 4)} | ${n('b2q', 4)} | ${n('c3q', 4)} | ${n('g2q', 4)} | ${n('b2q', 4)} | ${n('c3q', 4)} | ${n('g2q', 4)} | c3q g2q c2h`]),
  P('3', 3, 'c5h d5q | e5h c5q | d5h e5q | f5h d5q | e5h c5q | g5h c5q | d5q e5q d5q | c5h.',
    ['e3+c4q g3q g3q | e3+c4q g3q g3q | f3+b3q g3q g3q | f3+b3q g3q g3q | e3+c4q g3q g3q | e3+c4q g3q g3q | f3+b3q g3q g3q | e3+c4h.',
     'c2+c3h. | c2+c3h. | g1+g2h. | g1+g2h. | c2+c3h. | c2+c3h. | g1+g2h. | c2+c3q g2q c2q']),
  P('4', 4, 'c5q c5q e5h | d5q d5q f5h | e5q e5q c5h | d5w | f5q f5q d5h | e5q e5q c5h | d5h e5q d5q | c5w', ACC_4_10[0]),
  P('5', 4, 'c5q c5h e5q | d5q d5h f5q | e5q e5h c5q | d5w | f5q f5h d5q | e5q e5h c5q | d5q d5q e5q d5q | c5w',
    [[dot(C), dot(G), dot(C), dot(G), dot(G7), dot(C), dot(G7b), `rq ${END}e. ${END}s ${END}h`].join(' | '),
     'c2+c3w | g1+g2w | c2+c3w | g1+g2w | b1+b2w | c2+c3w | g1+g2w | c2+c3h c2+c3h']),
  P('6', 4, 'c5q d5q e5h | d5q e5q f5h | e5q d5q c5h | d5w | d5q e5q f5h | e5q d5q c5h | d5h e5q d5q | c5w', ACC_6_11),
  P('7', 4, 'rq c5q d5q e5q | rq d5q e5q f5q | rq e5q d5q c5q | d5w | rq f5q e5q d5q | rq e5q d5q c5q | rq d5q e5q d5q | c5w',
    ['c4+e4w | d4+f4w | c4+e4w | b3+d4w | d4+f4w | c4+e4w | b3+d4h. b3+d4q | e3+c4q e3+c4q e3+c4h',
     `${n('rq g3q g3q g3q |', 6)} rq g3q g3q f3q | rw`,
     'c2w | b1+b2w | c2+c3w | g1w | b1+b2w | c2+c3w | g1+g2h. g1+g2q | c2+c3q c2+c3q c2+c3h']),
  P('8', 3, 'c5q d5q e5q | e5q d5q c5q | d5q e5q f5q | f5q e5q d5q | e5q c5q g5q | rq c5q e5q | d5q g5q g5q | c5q e5q c5q',
    ['c4+e4h. | c4+e4h. | d4+f4h. | d4+f4h. | c4+e4h. | c4+e4h. | b3+d4+g4h. | c4h.',
     'c3+g3h. | c3+g3h. | b2+g3h. | b2+g3h. | c3+g3h. | c3+g3h. | g2+f3h. | c3+e3h.']),
  P('9', 4, 'c5q c5q c5q g5q | d5q d5q d5q g5q | e5q e5q e5q c5q | d5q d5q d5h | f5q d5q d5q g5q | e5q c5q c5q e5q | d5q f5q e5q d5q | c5q e5q c5h',
    [`${C}h. ${C}q | ${G}h. ${G7}q | ${C}h. ${C}q | ${G}q ${G}e. ${C}s ${G}h | ${G7}h. ${G7}q | ${C}h. a3+c4+e4q | a3+c4+d4q ab3+f4q g3+e4q f3+d4q | e3+c4h e3+c4h`,
     'c2+c3h. c2+c3q | b1+b2h. b1+b2q | c2+c3h. e2+e3q | g1+g2h. g1+g2q | b1+b2h. b1+b2q | c2+c3h. a1+a2q | f1+f2h g1+g2h | c2+c3h c2+c3h']),
  P('10', 4, 'c5q e5q rq c5q | d5q f5q rq d5q | e5q g5q rq c5q | d5w | f5q d5q rq d5q | e5q c5q rq c5q | d5q d5q d5q g5q | c5q e5q c5h', ACC_4_10[0]),
  P('11', 4, 'c5q d5q e5q e5q | d5q e5q f5q f5q | e5q d5q c5q c5q | d5w | d5q e5q f5q f5q | e5q d5q c5q c5q | d5q d5q e5q d5q | c5q g5q c5h', ACC_6_11),
  P('12', 4, 'c5q d5q e5q c5q | d5q e5q f5q d5q | e5q c5q g5q e5q | d5w | f5q e5q d5q f5q | e5q d5q c5q e5q | d5q g5q d5q e5q | c5q e5q c5h',
    ['e3e g3e b3e g3e c4e g3e e4e g3e | b3e g3e c4e g3e d4e g3e b3e g3e | c4e g3e e4e g3e re g3+g4e re g3+e4e | re g3+d4q. c4e b3s a3s g3+b3+d4e re | ' +
     'b3+d4e g3e c4+e4e g3e d4+f4e g3e b3+d4e g3e | c4+e4e g3e d4+f4e g3e e4+g4e g3e c4+e4e g3e | b3+d4e g3e g3+f4e g3e b3+d4e g3e f4e g3e | c4+e4e g3e c4+e4e g3e c4+e4h',
     'c2+c3w | g1+g2w | c2+c3h e2+e3q c2+c3q | g1+g2h re g2+g3e d2+d3e b1+b2e | g1+g2w | c2+c3w | g1+g2w | c2+c3w']),
];
