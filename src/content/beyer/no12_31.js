// ── Beyer Op. 101, No. 12–31 — iki elli alıştırma parçaları (Do–Sol bölgesi) ──
// Kaynak: Edition Peters No. 2721, s. 24–29 (IMSLP #81208, kamu malı).
// Öğretmensiz; iki el de Sol anahtarında: sağ el Do5–Sol5 (başparmak Do5), sol el Do4–Sol4
// (serçe Do4, başparmak Sol4). 29. parçadan itibaren bağ (~): bağlı nota yeniden basılmaz.
// Audiveris çıktısı sayfayla ölçü ölçü karşılaştırıldı; eksik ve yanlış ölçüler sayfadan yazıldı.

const E = (label, meter, r, l, opt = {}) => ({ label, meter, r, l, thumbR: 'c5', thumbL: 'g4', ...opt });

export const NO12_31 = [
  E('12', 4, 'c5q d5q e5q f5q | g5q f5q e5q d5q | c5q d5q e5q f5q | g5q f5q e5q d5q | c5q d5q e5q f5q | g5q f5q e5q d5q | e5q c5q e5q d5q | c5w',
    'c4w | g4w | c4w | g4w | c4w | g4w | c4h g4h | c4w'),
  E('13', 4, 'c5w | g5w | c5w | g5w | c5w | g5w | c5h g5h | c5w',
    'c4q d4q e4q f4q | g4q f4q e4q d4q | c4q d4q e4q f4q | g4q f4q e4q d4q | c4q d4q e4q f4q | g4q f4q e4q d4q | e4q g4q e4q g4q | c4w'),
  E('14', 4, '|: c5q d5q e5q f5q | g5q f5q e5q d5q | c5w | g5w :| c5q d5q e5q f5q | g5q f5q e5q d5q | c5q g5q c5q g5q | c5w',
    '|: c4w | g4w | c4q d4q e4q f4q | g4q f4q e4q d4q :| c4q d4q e4q f4q | g4q f4q e4q d4q | c4q g4q c4q g4q | c4w'),
  E('15', 4, 'c5q d5q e5q f5q | g5q f5q e5q d5q | c5q d5q e5q f5q | e5h d5h | c5q d5q e5q f5q | g5q f5q e5q d5q | c5q d5q e5q f5q | e5q d5q c5h |: ' +
    'd5q e5q f5q e5q | d5w | e5q f5q g5q f5q | e5h. d5q | c5q d5q e5q f5q | g5q f5q e5q d5q | c5q d5q e5q f5q | e5q d5q c5h :|',
    'c4w | g4w | c4w | g4q g4q g4q g4q | c4w | g4w | c4h. f4q | g4h c4h |: g4w | g4q f4q e4q d4q | c4w | c4q g4q e4q g4q | c4w | g4w | c4h. f4q | g4h c4h :|'),
  E('16', 2, 'c5q e5q | d5q f5q | e5q c5q | d5h | c5q e5q | d5q f5q | e5q d5q | c5h |: d5q e5q | c5q g5q | f5q e5q | d5h | c5q e5q | d5q f5q | e5q d5q | c5h :|',
    'c4h | g4h | c4h | g4q f4q | e4q c4q | f4q d4q | g4h | c4q e4q |: f4q g4q | e4h | d4q c4q | g4q f4q | e4q c4q | f4q d4q | g4h | c4h :|'),
  E('17', 4, 'c5w | g5w | f5w | e5w | c5w | g5w | f5h d5h | c5w | d5w | c5w | f5w | e5w | d5h c5h | f5h e5h | d5q e5q d5q e5q | d5q f5q e5q d5q | ' +
    'c5w | g5w | f5w | e5w | c5w | g5w | f5h d5h | c5w',
    'e4q g4q e4q g4q | e4q g4q e4q g4q | d4q g4q d4q g4q | c4q g4q c4q g4q | e4q g4q e4q g4q | e4q g4q e4q g4q | d4q g4q f4q g4q | e4q g4q c4h | ' +
    'f4q g4q f4q g4q | e4q g4q e4q g4q | d4q g4q d4q g4q | c4q g4q c4q g4q | f4q g4q e4q g4q | d4q g4q c4q e4q | g4w | rw | ' +
    'e4q g4q e4q g4q | e4q g4q e4q g4q | d4q g4q d4q g4q | c4q g4q c4q g4q | e4q g4q e4q g4q | e4q g4q e4q g4q | d4q g4q f4q g4q | e4q g4q c4h', { bpm: 108 }),
  E('18', 3, 'c5q d5q e5q | e5q d5q c5q | d5q e5q d5q | c5q g5q g5q | c5q d5q e5q | e5q d5q c5q | d5q e5q d5q | c5h. |: d5q e5q d5q | c5q g5q g5q | d5q e5q d5q | c5q g5q g5q | c5q d5q e5q | e5q d5q c5q | d5q e5q d5q | c5h. :|',
    'e4+g4h. | e4+g4h. | f4+g4h. | e4+g4h. | e4+g4h. | e4+g4h. | f4+g4h. | e4q g4q c4q |: f4+g4h. | e4+g4h. | f4+g4h. | e4+g4h. | rh. | g4q f4q e4q | f4q g4q f4q | e4q g4q c4q :|', { bpm: 108 }),
  E('19', 3, 'c5q d5q e5q | c5q d5q e5q | d5q c5q d5q | e5q e5q e5q | c5q d5q e5q | c5q d5q e5q | d5q e5q d5q | c5h. |: d5q c5q d5q | e5q e5q c5q | d5q c5q d5q | e5q e5q e5q | c5q d5q e5q | c5q d5q e5q | d5q e5q d5q | c5h. :|',
    'rh. | e4q f4q g4q | f4q e4q f4q | g4h. | e4q f4q g4q | e4q f4q g4q | f4q g4q f4q | e4q g4q c4q |: f4q e4q f4q | g4h e4q | f4q e4q f4q | g4h. | e4q f4q g4q | e4q f4q g4q | f4q g4q f4q | e4q g4q c4q :|', { bpm: 108 }),
  E('20', 4, 'c5h. e5q | c5h. e5q | d5h d5h | e5h c5h | c5h. e5q | c5h. e5q | d5h d5q e5q | c5w |: d5h d5h | c5q e5q g5q c5q | d5h d5h | e5h d5h | c5h. e5q | c5h. e5q | d5h d5q e5q | c5w :|',
    'e4q g4q e4q g4q | e4q g4q e4q g4q | f4q g4q f4q g4q | e4q g4q e4q g4q | e4q g4q e4q g4q | e4q g4q e4q g4q | f4q g4q f4q g4q | e4q g4q c4q e4q |: ' +
    'f4q g4q f4q g4q | e4w | f4q g4q f4q g4q | e4q g4q f4q g4q | e4q g4q e4q g4q | e4q g4q e4q g4q | f4q g4q f4q g4q | e4q g4q c4h :|', { bpm: 108 }),
  E('21', 4, 'e5h c5h | e5h c5h | d5h d5h | g5h f5h | e5h c5h | e5h c5h | d5q f5q e5q d5q | c5q e5q c5h |: d5h d5h | g5h c5h | d5h d5h | g5h f5h | e5h c5h | e5h c5h | d5q f5q e5q d5q | c5q e5q c5h :|',
    'c4q g4q e4q g4q | c4q g4q e4q g4q | f4q g4q f4q g4q | e4q g4q d4q g4q | c4q g4q e4q g4q | c4q g4q e4q g4q | f4h g4h | c4h. e4q |: ' +
    'f4q g4q f4q g4q | e4q g4q e4q g4q | f4q g4q f4q g4q | e4q g4q d4q g4q | c4q g4q e4q g4q | c4q g4q e4q g4q | f4h g4h | c4w :|'),
  E('22', 4, 'rw | c5q e5q g5q e5q | d5q f5q e5q d5q | e5w | c5q e5q g5q e5q | c5h e5h | d5q f5q e5q d5q | c5q e5q c5h |: ' +
    'd5q e5q c5h | d5q e5q c5h | d5q e5q f5q g5q | f5q e5q d5q c5q | d5q e5q c5h | d5q e5q c5h | d5q f5q e5q d5q | c5q e5q c5h :|',
    'c4q e4q g4q e4q | c4h e4h | f4h g4h | c4q e4q g4q e4q | c4h rh | c4q e4q g4q e4q | f4h g4h | c4h. e4q |: ' +
    'f4q g4q e4q c4q | f4q g4q e4q c4q | d4q e4q f4q g4q | f4q e4q d4q c4q | f4q g4q e4q c4q | f4q g4q e4q c4q | f4q d4q g4q f4q | e4q g4q c4h :|'),
  E('23', 4, 'e5q c5q d5q e5q | f5q d5q e5q f5q | g5q c5q d5q e5q | d5w | e5q c5q d5q e5q | f5q d5q e5q f5q | g5q c5q e5q d5q | c5w |: ' +
    'f5q d5q e5q f5q | g5q c5q d5q e5q | f5q d5q e5q c5q | d5w | e5q c5q d5q e5q | f5q d5q e5q f5q | g5q c5q e5q d5q | c5w :|',
    'c4w | d4w | e4w | g4q f4q e4q d4q | c4w | d4w | e4h g4q f4q | e4q g4q e4q c4q |: d4w | e4w | g4h g4h | g4q f4q e4q d4q | c4w | d4w | e4h g4q f4q | e4q g4q c4h :|'),
  E('24', 4, 'g5h f5h | e5w | d5q e5q f5q d5q | c5w | e5q f5q g5q e5q | d5q e5q f5q d5q | e5q f5q g5q e5q | d5q e5q f5q d5q | g5h f5h | e5w | d5q e5q f5q d5q | c5w',
    'e4q c4q d4q g4q | c4q d4q e4q c4q | f4q e4q d4q f4q | e4q f4q g4q e4q | c4q d4q e4q g4q | f4q e4q d4q f4q | c4q d4q e4q g4q | f4q e4q d4q f4q | e4q c4q d4q g4q | c4q d4q e4q c4q | f4q e4q d4q f4q | e4q d4q c4h',
    { name: 'No. 24 · Çocuk şarkısı (Arı vızıldar)' }),
  E('25', 3, 'g5q f5q e5q | e5q d5q c5q | d5q e5q d5q | c5q d5q e5q | g5q f5q e5q | e5q d5q c5q | d5q e5q d5q | c5h. |: f5q g5q f5q | e5q d5q c5q | d5q e5q d5q | c5q d5q e5q | g5q f5q e5q | e5q d5q c5q | d5q e5q d5q | c5h. :|',
    'rh. | g4q f4q e4q | f4q g4q f4q | e4q d4q c4q | rh. | g4q f4q e4q | f4q g4q f4q | e4q g4q c4q |: d4q e4q d4q | c4q d4q e4q | f4q g4q f4q | e4q d4q c4q | rh. | g4q f4q e4q | f4q g4q f4q | e4q g4q c4q :|'),
  E('26', 4, 'c5q e5q c5q e5q | g5q e5q g5q e5q | d5q f5q d5q f5q | g5q f5q e5q d5q | c5q e5q c5q e5q | g5q e5q g5q e5q | d5q f5q e5q d5q | c5q e5q c5h |: ' +
    'f5q d5q f5q d5q | e5q c5q e5q c5q | f5q d5q e5q c5q | d5q g5q f5q d5q | c5q e5q c5q e5q | g5q e5q g5q e5q | d5q f5q e5q d5q | c5q e5q c5h :|',
    'c4w | e4w | f4w | d4h g4h | c4w | e4w | f4q d4q g4h | c4h. e4q |: g4w | c4h. e4q | g4h c4q e4q | g4w | c4w | e4w | f4q d4q g4h | c4w :|'),
  E('27', 4, 'c5q d5q e5q d5q | c5w | d5q e5q f5q e5q | d5w | e5q f5q g5q f5q | e5w | d5q e5q f5q d5q | c5w |: d5q e5q f5q e5q | d5w | e5q f5q g5q f5q | e5q c5q e5q d5q | c5q d5q e5q d5q | c5w | d5q e5q f5q d5q | c5q e5q c5h :|',
    'e4h g4h | e4q f4q g4q e4q | f4h d4h | f4q e4q d4q g4q | c4h e4h | g4q e4q g4q e4q | f4q e4q d4q g4q | e4q f4q g4q c4q |: f4h d4h | f4q e4q d4q g4q | c4h e4h | g4h. f4q | e4h g4h | e4q f4q g4q e4q | f4q e4q d4q g4q | e4q g4q c4h :|'),
  E('28', 4, 'e5q g5q d5q g5q | c5q g5q d5q g5q | e5q g5q d5q g5q | c5q g5q e5q c5q | d5q g5q c5q g5q | f5q g5q e5q g5q | d5q g5q c5q e5q | d5w | ' +
    'e5q g5q d5q g5q | c5q g5q d5q g5q | e5q g5q d5q g5q | c5w | d5q g5q c5q g5q | f5q g5q e5q g5q | e5q g5q d5q e5q | c5q e5q c5h',
    'g4h f4h | e4h f4h | g4h f4h | e4w | f4h e4h | d4h c4h | f4h e4q c4q | g4q d4q e4q f4q | g4h f4h | e4h f4h | g4h f4h | e4q g4q e4q c4q | f4h e4h | d4h c4h | g4h f4q g4q | e4q g4q c4h'),
  E('29', 4, 'c5q d5q e5q c5q | g5w~ | g5q f5q d5q f5q | e5w | c5q d5q e5q c5q | g5w~ | g5q f5q d5q e5q | c5w |: d5q e5q f5q d5q | g5w~ | g5q f5q d5q f5q | e5w | c5q d5q e5q c5q | g5w~ | g5q f5q d5q e5q | c5w :|',
    'c4w~ | c4q d4q e4q c4q | g4w~ | g4q e4q g4q e4q | c4w~ | c4q d4q e4q c4q | g4w~ | g4q e4q c4h |: g4w~ | g4q e4q c4q e4q | g4w~ | g4q e4q g4q e4q | c4w~ | c4q d4q e4q c4q | g4w~ | g4q e4q c4h :|',
    { name: 'No. 29 · Bağ' }),
  E('30', 4, 'e5q f5q g5q e5q | d5q e5q f5q d5q | c5q d5q e5q c5q | d5w | e5q f5q g5q e5q | d5q e5q f5q d5q | c5q e5q d5q e5q | c5h. e5q |: ' +
    'd5q e5q c5q g5q | d5q e5q c5q g5q | e5q f5q g5q e5q | d5q f5q e5q d5q | c5q d5q e5q c5q | d5q e5q f5q d5q | c5q e5q d5q e5q | c5w :|',
    'c4h e4h | g4w | e4h c4h | rq g4q f4q d4q | c4h e4h | g4w | e4q g4q f4q g4q | e4q g4q c4h |: f4q g4q e4h | f4q g4q e4h | c4h e4h | g4w | e4h c4h | f4h d4h | e4q g4q f4q g4q | e4q g4q c4h :|'),
  E('31', 4, 'e5h c5q d5q | e5h c5q d5q | e5h c5q e5q | d5q e5q f5q d5q | e5h c5q d5q | e5h c5q d5q | e5q g5q e5q d5q | c5w |: d5q e5q f5q d5q | e5h c5h | d5q e5q f5q d5q | e5h g5h | e5h c5q d5q | e5h c5q d5q | e5q g5q e5q d5q | c5w :|',
    'c4q g4q e4q g4q | c4q g4q e4q g4q | c4q g4q e4q g4q | f4q e4q d4q g4q | c4q g4q e4q g4q | c4q g4q e4q g4q | c4q e4q g4q f4q | e4q g4q e4q c4q |: ' +
    'f4q e4q d4q g4q | c4q g4q e4q g4q | f4q e4q d4q g4q | c4q g4q e4q g4q | c4q g4q e4q g4q | c4q g4q e4q g4q | c4q e4q g4q f4q | e4q g4q c4h :|'),
];
