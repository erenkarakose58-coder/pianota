// ── Beyer Op. 101, No. 3–11 — ilk düetler: iki el birlikte (dört el) ────────
// Kaynak: Edition Peters No. 2721, s. 18–23 (IMSLP #81208, kamu malı).
// Öğrenci = Prima (s. 19, 21, 23): iki el de Sol anahtarında; sağ el Do5–Sol5, sol el
// Do4–Sol4 (çoğu yerde aynı ezgi bir oktav arayla). Öğretmen = Seconda (s. 18, 20, 22):
// eşlik (`a`), uygulama yalnız sesini çalar. Seconda Audiveris ile okunup sayfayla düzeltildi.

const n = (tok, k) => Array(k).fill(tok).join(' ');
const bars = (map, seq) => seq.split('').map((c) => map[c]).join(' | ');

const D = (label, meter, r, l, a, opt = {}) => ({ label, meter, r, l, a, thumbR: 'c5', thumbL: 'g4', ...opt });

// No. 8 Seconda: dörtlük akorlar (sus ile başlar); C = Do, G = Sol7
const S8 = { C: 'rq g3+c4+e4q g3+c4+e4q g3+c4+e4q', G: 'rq g3+b3+f4q g3+b3+f4q g3+b3+f4q',
  g: 'rq g3+b3+f4q rq g3+b3+f4q', x: 'rq g3+c4+e4q rq g3+b3+f4q', E: 'g3+c4+e4q g3+c4+e4q g3+c4+e4h' };
const S8b = { C: 'c2+c3w', c: 'c3w', G: 'g2w', g: 'g2h g2h', x: 'c2+c3h g1+g2h', E: 'c2+c3q c2+c3q c2+c3h' };

// No. 9 Seconda (3/4): arpej dörtlükler, bas oktav
const S9 = { C: 'e3q g3q c4q', G: 'f3q g3q b3q', E: 'e3+g3+c4h.' };
const S9b = { C: 'c2+c3h.', G: 'g1+d2+g2h.', E: 'c2+c3h.' };
const S9_A = 'CCGGCCGG' + 'CCGGCCGC';
const S9_B = 'GGCCGGCG' + 'CCGGCCGE';

export const NO3_11 = [
  D('3', 4, '|: c5w | d5w | e5w | f5w | g5w | f5w | e5w | d5w :| c5w | rw',
    '|: c4w | d4w | e4w | f4w | g4w | f4w | e4w | d4w :| c4w | rw',
    ['|: rq e3+g3q e3+g3q e3+g3q | rq f3+g3q f3+g3q f3+g3q | rq g3+c4q g3+c4q g3+c4q | rq f3+c4q f3+c4q f3+c4q | ' +
     `rq ${n('e3+g3+c4q', 3)} | rq f3+a3+c4q f3+a3+c4q f3+a3+d4q | rq ${n('e3+g3+c4q', 3)} | rq ${n('f3+g3+b3q', 3)} :| ` +
     'e3+g3q f3+a3q e3+g3q f3+a3q | e3+g3+c4w',
     '|: c3w | b2w | bb2w | a2w | e2w | f2w | g2w | g2w :| c2w | c3w']),
  D('4', 4, '|: c5h d5h | e5h f5h | g5h f5h | e5h d5h :| c5h e5h | g5h e5h | c5h rh | rw',
    '|: c4h d4h | e4h f4h | g4h f4h | e4h d4h :| c4h e4h | g4h e4h | c4h rh | rw',
    ['|: e3+g3q e3+g3q f3+g3q f3+g3q | g3+c4q g3+c4q f3+c4q f3+c4q | g3+c4q g3+c4q f3+a3+c4q f3+a3+d4q | e3+g3+c4q e3+g3+c4q f3+g3+b3q f3+g3+b3q :| ' +
     `${n('e3+g3q', 4)} | ${n('e3+g3q', 4)} | e3+g3q f3+a3q e3+g3q f3+a3q | e3+g3q e3+g3+c4q e3+g3+c4h`,
     '|: c3h b2h | bb2h a2h | e2h f2h | g2h g2h :| c2h g2h | e2h g2h | c2h c3h | c2q c3q c2h']),
  D('5', 4, '|: c5h. d5q | e5h. f5q | g5h. f5q | e5h. d5q :| c5h. e5q | g5h. e5q | c5h g5h | c5h. rq',
    '|: c4h. d4q | e4h. f4q | g4h. f4q | e4h. d4q :| c4h. e4q | g4h. e4q | c4h g4h | c4h. rq',
    ['|: e3+g3h. f3+g3q | g3+c4h. f3+c4q | g3+c4h. f3+a3+c4q | e3+g3+c4h. f3+g3+b3q :| e3+g3h. e3+g3q | e3+g3h. e3+g3q | e3+g3h e3+g3h | e3+g3h e3+g3+c4h',
     '|: c3q c2e rs c2s c3q b2q | bb2q g2e rs g2s bb2q a2q | e2q c3e rs c3s e2q f2q | g2q g1e rs g1s g2q g2q :| ' +
     'c3q c2e rs c2s c3h | c2q c3e rs c3s c2h | c3q c2e rs c2s c3q c2e rs c2s | c3q g2q c2h']),
  D('6', 3, 'c5h d5q | e5h f5q | g5h f5q | e5h d5q | c5h d5q | e5h f5q | g5h f5q | e5h d5q | c5h. | g5h. | c5h. | rh.',
    'c4h d4q | e4h f4q | g4h f4q | e4h d4q | c4h d4q | e4h f4q | g4h f4q | e4h d4q | c4h. | g4h. | c4h. | rh.',
    [`${n('e3q g3q g3q |', 2)} ${n('f3+b3q g3q g3q |', 2)} ${n('e3q g3q g3q |', 2)} ${n('f3+b3q g3q g3q |', 2)} ${n('e3q g3q g3q |', 3)} e3+c4h.`,
     'c3h. | c3h. | g2h. | g2h. | c3h. | c3h. | g2h. | g2h. | c3h. | c3h. | c3h. | c2+c3h.']),
  D('7', 4, 'c5q d5q e5q f5q | g5q f5q e5q d5q | c5q d5q e5q f5q | g5q f5q e5q d5q | c5q e5q g5q e5q | c5w | rq e5q g5q e5q | c5q rq rh',
    'c4q d4q e4q f4q | g4q f4q e4q d4q | c4q d4q e4q f4q | g4q f4q e4q d4q | c4w | c4q e4q g4q e4q | c4q e4q g4q e4q | c4q rq rh',
    ['e3+g3w | g3w | e3+g3w | g3w | e3+g3w | e3+g3w | e3+g3w | rq e3+g3+c4q e3+g3+c4q rq',
     'rw | d3h. f3q | rw | d3h. f3q | rw | rw | rw | rw',
     'c2+c3w | b1+b2w | c2+c3w | b1+b2w | c2+c3w | c2+c3w | c2+c3w | rq c2+c3q c2+c3q rq']),
  D('8', 4, 'c5q e5q c5q e5q | g5q c5q c5q c5q | d5q d5q d5q d5q | e5q e5q e5q e5q | c5q e5q c5q e5q | g5q c5q c5q c5q | d5q d5q e5q d5q | c5q e5q c5h |: ' +
    'g5q d5q d5q d5q | e5q c5q c5q c5q | g5q d5q d5q d5q | e5q c5q e5q d5q | c5q e5q c5q e5q | g5q c5q c5q c5q | d5q d5q e5q d5q | c5q e5q c5h :|',
    'g4w | g4w | g4w | g4w | g4w | g4w | g4h g4h | g4w |: g4w | g4w | g4w | g4h g4h | g4w | g4w | g4h g4h | g4w :|',
    [`${bars(S8, 'CCGCCCgC')} |: ${bars(S8, 'GCGxCCgE')} :|`, `${bars(S8b, 'CCGcCCgC')} |: ${bars(S8b, 'GCGxCCgE')} :|`],
    { thumbL: 'a4' }),
  D('9', 3, 'c5h. | e5q d5q c5q | d5h. | g5h. | c5h. | e5q d5q c5q | d5h. | d5q e5q d5q | c5h. | e5q d5q c5q | d5h. | g5h. | c5h. | e5q d5q c5q | d5h g5q | c5h. |: ' +
    'd5h. | g5h. | c5h. | e5h. | d5h. | g5h. | c5h. | d5q e5q d5q | c5h. | e5q d5q c5q | d5h. | g5h. | c5h. | e5q d5q c5q | d5h g5q | c5h. :|',
    `${n('g4q g4q g4q |', 1)} g4h. | g4q g4q g4q | g4q g4q g4q | g4q g4q g4q | g4h. | g4q g4q g4q | g4h. | g4q g4q g4q | g4h. | g4q g4q g4q | g4q g4q g4q | g4q g4q g4q | g4h. | g4q g4q g4q | g4q g4q g4q |: ` +
    `${n('g4q g4q g4q |', 7)} g4h. | g4q g4q g4q | g4h. | g4q g4q g4q | g4q g4q g4q | g4q g4q g4q | g4h. | g4q g4q g4q | g4h. :|`,
    [`${bars(S9, S9_A)} |: ${bars(S9, S9_B)} :|`, `${bars(S9b, S9_A)} |: ${bars(S9b, S9_B)} :|`],
    { thumbL: 'b4', bpm: 112 }),
  D('10', 4, 'g5q e5q e5h | f5q d5q d5h | c5q d5q e5q f5q | g5q g5q g5h | g5q e5q e5h | f5q d5q d5h | c5q e5q g5q g5q | c5w | d5q d5q d5q d5q | d5q e5q f5h | e5q e5q e5q e5q | e5q f5q g5h | g5q e5q e5h | f5q d5q d5h | c5q e5q g5q g5q | c5w',
    'g4h g4h | g4h g4h | g4h g4h | g4q g4q g4q g4q | g4h g4h | g4h g4h | g4h g4h | g4q g4q g4q g4q | g4h g4h | rq g4q g4q g4q | g4h g4h | rq g4q g4q g4q | g4h g4h | g4h g4h | g4h g4h | g4w',
    ['e4q c4q g3q a3e g3e | d4q b3q g3q a3e g3e | e4q d4q c4q d4e c4e | b3e c4e d4e b3e g3h | e4q c4q g3q a3e g3e | d4q b3q g3q a3e g3e | e4q d4e c4e d4q c4e b3e | e3e f3e g3e f3e e3h | ' +
     'b3q g3q b3q d4e e4e | f4e e4e d4e c4e b3q a3e b3e | c4q g3q c4q e4e f4e | g4e f4e e4e d4e c4q d4e d#4e | e4q c4q g3q a3e g3e | d4q b3q g3q a3e g3e | e4e d4e c4q d4e c4e b3q | c4q d4q e4h',
     'rw | rw | rw | rw | rw | rw | rw | c4w | rw | rw | rw | rw | rw | rw | rw | rw',
     'c2q g2q c3q g2q | b1q g2q b2q g2q | c3q b2q a2q g2q | g3q g2q g2e f2e e2e d2e | c2q g2q c3q g2q | b1q g2q b2q g2q | c3q g2q b2q g2q | c3q c2q c3h | ' +
     'g2q d3q g2q d3q | g2q d3q g2q d3q | g2q c3q g2q c3q | g2q c3q e3q b2e g2e | c2q g2q c3q g2q | b1q g2q b2q g2q | c3q g2q c3q d3q | e3q c3e g2e c2h'],
    { thumbL: 'b4', bpm: 100, name: 'No. 10 · Çocuk şarkısı' }),
  D('11', 3, 'd5h b4q | d5h b4q | a4q g4q a4q | g4h. | a4q a4q b4q | c5h a4q | b4q b4q c5q | d5h b4q | d5h b4q | d5h b4q | a4q g4q a4q | g4h. | ' +
    'rq g5q-5 g5q-5 | rq g5q-5 g5q-5 | rq d5q-2 d5q-2 | rq d5q-2 g5q-5 | rq d5q-2 d5q-2 | rq d5q-2 d5q-2 | rq g5q-5 g5q-5 | rq g5q-5 g5q-5 | rq g5q-5 g5q-5 | rq g5q-5 g5q-5 | rq d5q-2 d5q-2 | rq d5q-2 g5q-5',
    'rq g4h | rq g4h | rq d4h | rh. | rq d4q d4q | rq d4q d4q | rq g4q g4q | rq g4q g4q | rq g4h | rq g4h | rq d4h | rh. | ' +
    'd5h-1 b4q-3 | d5h-1 b4q-3 | a4q-4 g4q-5 a4q-4 | g4h.-5 | a4q-4 a4q-4 b4q-3 | c5h-2 a4q-4 | b4q-3 b4q-3 c5q-2 | d5h-1 b4q-3 | d5h-1 b4q-3 | d5h-1 b4q-3 | a4q-4 g4q-5 a4q-4 | g4h.-5',
    ['rq b3q g3q | rq b3q g3q | f#3+c4q e3+c4q f#3+c4q | g3+b3q. a3+c4e b3+d4q | rq c4e b3e a3e g3e | rq a3e b3e c4q | rq d4e c4e b3e a3e | rq b3e c4e d4q | ' +
     'rq b3q g3q | rq b3q g3q | f#3+c4q e3+c4q f#3+c4q | b3q. a3e g3q | re g3e b3e c4e d4q | re g3e b3e c4e d4q | re f#3e a3e c4e d4e c4e | re g3+b3e g3+b3e a3+c4e b3+d4q | ' +
     'c4e b3e a3e g3e f#3e g3e | a3q a3e b3e c4q | d4e c4e b3e a3e g3e a3e | b3q b3e c4e d4q | re g3e b3e c4e d4q | re g3e b3e c4e d4q | c4e a3e d4e c4e b3e c4e | g3+b3e b3+d4e b3+d4e a3+c4e g3+b3q',
     'rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | g3h rq | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh.',
     'g2+d3h rq | g2+d3h rq | d2+d3h rq | g2+d3h. | d2+d3q rh | d2+d3q rh | g2+d3q rh | g2+d3q rh | g2+d3h rq | g2+d3h rq | d2+d3h rq | g2h. | ' +
     'g2q rh | g2q rh | d2q rh | g2q rh | d2h. | d2e e2e f#2e g2e a2q | g2h. | g2e d2e g2e a2e b2q | g2q rh | g2q rh | d2h e2e f#2e | g2h.',
     'rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | d3q. c3e b2q | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh. | rh.'],
    { thumbR: 'g4', thumbL: 'a4', bpm: 112, name: 'No. 11 · Guguk kuşu' }),
];
