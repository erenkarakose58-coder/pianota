// ── Beyer Op. 101 — Parmak vuruşu alıştırmaları (Übungen im Anschlage) ──────
// Kaynak: F. Beyer, Vorschule im Klavierspiel Op. 101, Edition Peters No. 2721
// (rev. A. Ruthardt, Leipzig ~1895), s. 8–9. IMSLP #81208, kamu malı.
// Notalar kitaptaki gibidir (perdeler sayfadan ölçülerek okundu, parmaklar kitabın
// beş parmak pozisyonundan); kitap her numaranın "öğretmen memnun kalana kadar"
// tekrarlanmasını ister — tekrar işaretli kısım iki kez çalınır, uygulama döngüde tekrarlar.
//
// Pozisyon (kitaptaki gibi, G anahtarı):
//   sağ el  : Do5–Sol5 (orta Do'nun bir oktav üstü), başparmak Do5
//   sol el  : Do4–Sol4 (orta Do'dan), başparmak Sol4, serçe orta Do
//   iki el  : 1–12 sağ Si4–Fa5 / sol Si3–Fa4 (karşıt hareket); 13–24 iki el oktav aralıkla

const R = (meter, r) => ({ meter, r, thumbR: 'c5' });
const L = (meter, l) => ({ meter, l, thumbL: 'g4' });
const B = (meter, r, l, thumbR = 'b4', thumbL = 'f4') => ({ meter, r, l, thumbR, thumbL });

export const RIGHT = [
  R(4, '|: c5q d5q c5q d5q :| c5w'),
  R(3, '|: c5q d5q e5q :| c5h.'),
  R(3, '|: e5q d5q c5q :| e5h.'),
  R(4, '|: c5q d5q e5q d5q :| c5w'),
  R(4, '|: c5q d5q e5q f5q :| c5w'),
  R(4, '|: f5q e5q d5q c5q :| f5w'),
  R(3, '|: c5q d5q e5q | f5q e5q d5q :| c5h.'),
  R(4, '|: c5q d5q e5q f5q | g5w :|'),
  R(4, '|: g5q f5q e5q d5q | c5w :|'),
  R(4, '|: c5q d5q e5q f5q | g5q f5q e5q d5q :| c5w'),
  R(4, '|: c5q d5q c5q e5q | c5q f5q c5q g5q :| c5w'),
  R(3, '|: c5q e5q g5q :| c5h.'),
  R(4, '|: g5q f5q g5q f5q :| g5w'),
  R(4, '|: g5q f5q e5q f5q :| g5w'),
  R(3, '|: g5q f5q e5q | d5q e5q f5q :| g5h.'),
  R(4, '|: g5q f5q e5q d5q | c5q d5q e5q f5q :| g5w'),
  R(4, '|: g5q f5q g5q e5q | g5q d5q g5q c5q :| g5w'),
  R(4, '|: c5q e5q g5q e5q :| c5w'),
  R(4, '|: c5q d5q e5q f5q | d5q e5q f5q g5q :| c5w'),
  R(4, '|: f5q e5q d5q c5q | g5q f5q e5q d5q :| c5w'),
  R(4, '|: c5q d5q e5q d5q | c5q d5q e5q f5q | g5q f5q e5q f5q | g5q f5q e5q d5q :| c5w'),
  R(4, '|: d5q c5q e5q c5q | f5q c5q g5q c5q | f5q c5q e5q c5q :| d5w'),
  R(4, '|: c5q g5q d5q g5q | e5q g5q f5q g5q | e5q g5q d5q g5q :| c5w'),
  R(4, '|: c5q e5q d5q f5q | e5q g5q f5q d5q :| c5w'),
];

export const LEFT = [
  L(4, '|: g4q f4q g4q f4q :| g4w'),
  L(3, '|: g4q f4q e4q :| g4h.'),
  L(3, '|: e4q f4q g4q :| e4h.'),
  L(4, '|: g4q f4q e4q f4q :| g4w'),
  L(4, '|: g4q f4q e4q d4q :| g4w'),
  L(4, '|: d4q e4q f4q g4q :| d4w'),
  L(3, '|: g4q f4q e4q | d4q e4q f4q :| g4h.'),
  L(4, '|: g4q f4q e4q d4q | c4w :|'),
  L(4, '|: c4q d4q e4q f4q | g4w :|'),
  L(4, '|: g4q f4q e4q d4q | c4q d4q e4q f4q :| g4w'),
  L(4, '|: g4q f4q g4q e4q | g4q d4q g4q c4q :| g4w'),
  L(3, '|: g4q e4q c4q :| g4h.'),
  L(4, '|: c4q d4q c4q d4q :| c4w'),
  L(4, '|: c4q d4q e4q d4q :| c4w'),
  L(3, '|: c4q d4q e4q | f4q e4q d4q :| c4h.'),
  L(4, '|: c4q d4q e4q f4q | g4q f4q e4q d4q :| c4w'),
  L(4, '|: c4q d4q c4q e4q | c4q f4q c4q g4q :| c4w'),
  L(4, '|: c4q e4q g4q e4q :| c4w'),
  L(4, '|: c4q d4q e4q f4q | d4q e4q f4q g4q :| c4w'),
  L(4, '|: f4q e4q d4q c4q | g4q f4q e4q d4q :| c4w'),
  L(4, '|: c4q d4q e4q d4q | c4q d4q e4q f4q | g4q f4q e4q f4q | g4q f4q e4q d4q :| c4w'),
  L(4, '|: f4q g4q e4q g4q | d4q g4q c4q g4q | d4q g4q e4q g4q :| f4w'),
  L(4, '|: d4q c4q e4q c4q | f4q c4q g4q c4q | f4q c4q e4q c4q :| d4w'),
  L(4, '|: c4q e4q d4q f4q | e4q g4q f4q d4q :| c4w'),
];

// İki el: 13–24'te sağ el Do5'te; sol elin başparmağı kitaptaki parmak numaralarından
export const BOTH = [
  B(4, '|: b4q c5q b4q c5q :| b4w', '|: f4q e4q f4q e4q :| f4w'),
  B(4, '|: b4q c5q d5q c5q :| b4w', '|: f4q e4q d4q e4q :| f4w'),
  B(3, '|: b4q c5q d5q | e5q d5q c5q :| b4h.', '|: f4q e4q d4q | c4q d4q e4q :| f4h.'),
  B(4, '|: b4q c5q d5q e5q | f5q e5q d5q c5q :| b4w', '|: f4q e4q d4q c4q | b3q c4q d4q e4q :| f4w'),
  B(4, '|: f5q e5q f5q e5q :| f5w', '|: b3q c4q b3q c4q :| b3w'),
  B(4, '|: f5q e5q d5q e5q :| f5w', '|: b3q c4q d4q c4q :| b3w'),
  B(3, '|: f5q e5q d5q | c5q d5q e5q :| f5h.', '|: b3q c4q d4q | e4q d4q c4q :| b3h.'),
  B(4, '|: f5q e5q d5q c5q | b4q c5q d5q e5q :| f5w', '|: b3q c4q d4q e4q | f4q e4q d4q c4q :| b3w'),
  B(4, '|: b4q d5q f5q d5q :| b4w', '|: f4q d4q b3q d4q :| f4w'),
  B(2, '|: b4q d5q | c5q e5q | d5q f5q :|', '|: f4q d4q | e4q c4q | d4q b3q :|'),
  B(2, '|: f5q d5q | e5q c5q | d5q b4q :|', '|: b3q d4q | c4q e4q | d4q f4q :|'),
  B(4, '|: b4q d5q c5q e5q | d5q f5q e5q c5q :| b4w', '|: f4q d4q e4q c4q | d4q b3q c4q e4q :| f4w'),
  B(4, '|: c5q d5q c5q d5q :| c5w', '|: c4q d4q c4q d4q :| c4w', 'c5', 'd4'),
  B(4, '|: c5q d5q e5q d5q :| c5w', '|: c4q d4q e4q d4q :| c4w', 'c5', 'e4'),
  B(3, '|: c5q d5q e5q | f5q e5q d5q :| c5h.', '|: c4q d4q e4q | f4q e4q d4q :| c4h.', 'c5', 'f4'),
  B(4, '|: c5q d5q e5q f5q | g5q f5q e5q d5q :| c5w', '|: c4q d4q e4q f4q | g4q f4q e4q d4q :| c4w', 'c5', 'g4'),
  B(4, '|: g5q f5q g5q f5q :| g5w', '|: g4q f4q g4q f4q :| g4w', 'c5', 'g4'),
  B(4, '|: g5q f5q e5q f5q :| g5w', '|: g4q f4q e4q f4q :| g4w', 'c5', 'g4'),
  B(3, '|: g5q f5q e5q | d5q e5q f5q :| g5h.', '|: g4q f4q e4q | d4q e4q f4q :| g4h.', 'c5', 'g4'),
  B(4, '|: g5q f5q e5q d5q | c5q d5q e5q f5q :| g5w', '|: g4q f4q e4q d4q | c4q d4q e4q f4q :| g4w', 'c5', 'g4'),
  B(4, '|: c5q d5q c5q d5q :| c5w', '|: c4q d4q c4q d4q :| c4w', 'c5', 'g4'),
  B(4, '|: c5q d5q e5q d5q :| c5w', '|: c4q d4q e4q d4q :| c4w', 'c5', 'g4'),
  B(3, '|: c5q d5q e5q | f5q e5q d5q :| c5h.', '|: c4q d4q e4q | f4q e4q d4q :| c4h.', 'c5', 'g4'),
  B(4, '|: c5q d5q e5q f5q | g5q f5q e5q d5q :| c5w', '|: c4q d4q e4q f4q | g4q f4q e4q d4q :| c4w', 'c5', 'g4'),
];
