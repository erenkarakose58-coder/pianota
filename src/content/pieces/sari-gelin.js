// ── Sarı Gelin — geleneksel türkü (Anadolu ve Kafkasya) ─────────────────────
// Ezgi: geleneksel, kamu malı. Perdeler ve ritim iki kaynakla karşılaştırıldı:
//   • "Sari Gelin notes and text in Azerbaijani" — nota, kamu malı (Wikimedia Commons)
//   • "Sari Gelin.mid" — ezgi + düzenleme, Peter Gerloff 2021, CC0 (Wikimedia Commons)
// Re şur (bayati) dizisi, 6/8 (burada 3 dörtlük vuruş = bir ölçü), 17 ölçü.
// Piyano düzenlemesi (sol el beşlileri, armoni, parmaklar) Pianota'nındır.
//
// Sağ el: başparmak Re4'te başlar; '@mi4' gibi işaretler elin kaydığı yerdir
// (parmaklar başparmağın tuşundan sayılır: Re pozisyonu Re1 Mi2 Fa3 Sol4 La5).
// Sol el: her ölçüde bir beşli (alt 5, üst 1), ölçü boyunca tutulur.

// ── Sağ el: ezgi ──
const RA = [
  're. d4s d4e d4e a4q',                          // 1  Re pozisyonu
  '@e4 a4e. bb4s g4e g4s f4s a4q',                // 2  Mi pozisyonu
  'g4e. a4s f4e f4s e4s g4q',                     // 3
  '@d4 f4e. g4s e4e e4s d4s f4q',                 // 4  Re
  'e4e. f4s d4e d4q.',                            // 5  "Sarı gelin"
  're. d4s d4e d4e @f4 c5e a4e',                  // 6  Do'ya uzanırken Fa pozisyonu
  'a4e. bb4s g4e g4s f4s a4q',                    // 7
  '@e4 g4e. a4s f4e f4s e4s g4q',                 // 8  Mi
  '@d4 f4e. g4s e4e e4s d4s f4e g4e',             // 9  Re
  'e4e. f4s d4e d4q.',                            // 10
];
const RB = [
  're. e4s f4e g4e g4q',                          // 11 Re pozisyonu
  'g4e. ab4s g4e ab4e g4s f4s f4s e4s',           // 12 La♭: hüzünlü renk
  '@f4 f4e g4e a4q c5e a4e',                      // 13 Fa
  'a4e. bb4s g4e g4s f4s a4q',                    // 14
  '@e4 g4e. a4s f4e f4s e4s g4e g4e',             // 15 Mi
  '@d4 f4e. g4s e4e e4s d4s f4e g4e',             // 16 Re
  'e4e. f4s d4e d4q.',                            // 17 "Sarı gelin"
];

// ── Sol el: beşliler (armoni: Re | Re | Do | Sol | La→Re …) ──
const L = (bass, fifth, d = 'h.') => `${bass}+${fifth}${d}-51`;
const CAD = `${L('a2', 'e3', 'q.')} ${L('d3', 'a3', 'q.')}`;   // La → Re kapanışı
const LA = [L('d3', 'a3'), L('d3', 'a3'), L('c3', 'g3'), L('g2', 'd3'), CAD,
  L('d3', 'a3'), L('bb2', 'f3'), L('c3', 'g3'), L('g2', 'd3'), CAD];
const LB = [L('c3', 'g3'), L('bb2', 'f3'), L('f3', 'c4'), L('d3', 'a3'), L('c3', 'g3'), L('g2', 'd3'), CAD];

const bars = (arr) => arr.join(' | ');
const P = (label, name, { r, l, speed } = {}) => ({
  label, name, meter: 3, meterLabel: '6/8', r, l, thumbR: 'd4', thumbL: 'a3', speed,
});

export const SARI_GELIN = {
  right: [
    P('A', 'A bölümü (ölçü 1–10)', { r: bars(RA), speed: 0.6 }),
    P('B', 'B bölümü (ölçü 11–17)', { r: bars(RB), speed: 0.6 }),
    P('1', 'Ezginin tamamı', { r: bars([...RA, ...RB]), speed: 0.75 }),
  ],
  left: [
    P('1', 'Sol elin tamamı', { l: bars([...LA, ...LB]), speed: 0.6 }),
  ],
  both: [
    P('A', 'A bölümü — yavaş', { r: bars(RA), l: bars(LA), speed: 0.5 }),
    P('B', 'B bölümü — yavaş', { r: bars(RB), l: bars(LB), speed: 0.5 }),
    P('1', 'Tamamı — yavaş', { r: bars([...RA, ...RB]), l: bars([...LA, ...LB]), speed: 0.6 }),
    P('♪', 'Tamamı — tempo', { r: bars([...RA, ...RB]), l: bars([...LA, ...LB]), speed: 1 }),
  ],
};
