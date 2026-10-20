// ── Passacaglia Kursu ─────────────────────────────────────────────────────
// Sıfırdan başlayan öğrenci için Handel'in Passacaglia'sı bölüm bölüm, seviye seviye.
//
//   Başlangıç: "Klavyeyi tanı" — Do'yu bul, orta Do, parmak numaraları, parçanın notaları,
//              ilk el pozisyonu (ekranda tuşlar işaretlenir)
//   16 bölüm : tema + 15 varyasyon; Handel'in yazdığı gibi her biri 4 ölçü
//   6 seviye : sağ el ezgi → sağ el tam → sol el bas → sol el tam → iki el yavaş → iki el tempo
//   Final    : parçanın tamamı (yavaş, sonra tempo)
//
// Notalar Handel'in orijinalinden gelir; "ezgi" ve "bas" seviyelerinde yalnızca sağ
// elin en üst / sol elin en alt notası ayrılır — nota uydurulmaz.
// İlerleme bu tarayıcıda saklanır (localStorage, yalnız kolaylık; yoksa sıfırdan başlar).

import { MEASURES } from './songs/handel-passacaille.data.js';
import { buildTimeline } from './timeline.js';
import { noteLabel } from './tuning.js';

const BPM = 84;
const STORE_KEY = 'piyano-kurs-passacaglia-v1';

export const LEVELS = [
  { id: 1, name: 'Sağ el — ezgi', short: 'Ezgi', hands: 'R', pick: 'top', speed: 0.5,
    hint: 'Sadece sağ elin en üstteki notasını çal. Çubuktaki beyaz dairedeki numara hangi parmakla basacağını söyler. Bölüm döngüde tekrar eder; rahatlayana kadar çal.' },
  { id: 2, name: 'Sağ el — tam', short: 'Sağ el', hands: 'R', pick: 'all', speed: 0.6,
    hint: 'Sağ elin bütün notaları: aynı anda düşen çubuklar birlikte basılır (akor). Önce yavaş, akorlar temiz çıkınca hızı biraz artır.' },
  { id: 3, name: 'Sol el — bas', short: 'Bas', hands: 'L', pick: 'bottom', speed: 0.5,
    hint: 'Sadece sol elin en alttaki notası (bas). Sol elde 5 serçe parmaktır ve en pes notaya basar.' },
  { id: 4, name: 'Sol el — tam', short: 'Sol el', hands: 'L', pick: 'all', speed: 0.6,
    hint: 'Sol elin bütün notaları. Akorlarda parmakları önceden tuşların üstüne yerleştir, sonra birlikte bas.' },
  { id: 5, name: 'İki el — yavaş', short: 'İki el', hands: 'RL', pick: 'all', speed: 0.5,
    hint: 'İki el birlikte, yavaş. Takılırsan ⏮ ile ölçüye dön ya da hızı 0,5×\'in altına indir.' },
  { id: 6, name: 'İki el — tempo', short: 'Tempo', hands: 'RL', pick: 'all', speed: 0.8,
    hint: 'İki el birlikte, hıza yaklaşarak. Rahat çalınca alttaki 1× düğmesiyle asıl tempoya çık.' },
];

/** Bölümler: tema + 15 varyasyon (4'er ölçü) */
export const SECTIONS = Array.from({ length: MEASURES.length / 4 }, (_, k) => {
  const from = k * 4 + 1, to = k * 4 + 4;
  return { no: k + 1, from, to, title: k === 0 ? 'Tema' : `Varyasyon ${k}`, texture: describe(from, to) };
});

function romanNum(n) { return roman(n); }

/** Bölümün dokusunu notalardan çıkar: "sağ el on altılık · sol el akor" gibi */
function describe(from, to) {
  const kind = (hand) => {
    let onsets = 0, chordy = 0, triplet = false;
    for (let m = from; m <= to; m++) {
      for (const [d, r = [], , l = []] of MEASURES[m - 1]) {
        const notes = hand === 'R' ? r : l;
        if (!notes.length) continue;
        onsets++;
        if (notes.length > 1) chordy++;
        if (Math.abs(d * 3 - Math.round(d * 3)) < 1e-6 && Math.abs(d - Math.round(d)) > 1e-6 && Math.abs(d * 2 - Math.round(d * 2)) > 1e-6) triplet = true;
      }
    }
    const per = onsets / (to - from + 1);
    if (triplet) return 'üçleme';
    if (per >= 13) return 'on altılık';
    if (per >= 7) return chordy / onsets > 0.5 ? 'sekizlik akor' : 'sekizlik';
    if (per >= 3) return chordy / onsets > 0.5 ? 'akor' : 'dörtlük';
    return 'uzun akor';
  };
  return `sağ el ${kind('R')} · sol el ${kind('L')}`;
}

/** Ölçü aralığını seviyeye göre şarkı adımlarına çevir */
function stepsFor(from, to, level) {
  const out = [];
  for (let m = from; m <= to; m++) {
    for (const [d, r = [], hr = 0, l = [], hl = 0] of MEASURES[m - 1]) {
      let R = level.hands.includes('R') ? r : [];
      let L = level.hands.includes('L') ? l : [];
      if (level.pick === 'top' && R.length) R = [Math.max(...R)];
      if (level.pick === 'bottom' && L.length) L = [Math.min(...L)];
      if (!R.length && !L.length) { out.push({ rest: true, d }); continue; }
      const step = { d, v: 0.75 };
      if (R.length) { step.r = R; step.hr = hr; }
      if (L.length) { step.l = L; step.hl = hl; }
      out.push(step);
    }
  }
  return out;
}

/** Seviyenin çalınabilir şarkısı */
export function levelSong(sectionNo, levelId) {
  const s = SECTIONS[sectionNo - 1];
  const lv = LEVELS[levelId - 1];
  return {
    id: `kurs-${sectionNo}-${levelId}`,
    level: 'kurs',
    title: `${s.title} · ${lv.name}`,
    desc: lv.hint,
    bpm: BPM,
    beatsPerMeasure: 4,
    notes: stepsFor(s.from, s.to, lv),
    course: { section: sectionNo, level: levelId, speed: lv.speed, hint: lv.hint },
  };
}

/** Final: parçanın tamamı */
export const FINAL_LEVELS = [
  { id: 'F1', name: 'Parçanın tamamı — yavaş', speed: 0.6, hint: 'Bütün bölümler art arda. Bölüm geçişlerinde elin yeni pozisyonuna önceden hazırlan.' },
  { id: 'F2', name: 'Parçanın tamamı — tempo', speed: 1.0, hint: 'Handel\'in Passacaglia\'sı, baştan sona, asıl temposunda. Tebrikler!' },
];
export function finalSong(fid) {
  const lv = FINAL_LEVELS.find((x) => x.id === fid);
  return {
    id: `kurs-final-${fid}`, level: 'kurs', title: lv.name, desc: lv.hint, bpm: BPM, beatsPerMeasure: 4,
    notes: stepsFor(1, MEASURES.length, { hands: 'RL', pick: 'all' }),
    course: { final: fid, speed: lv.speed, hint: lv.hint },
  };
}

// ── Başlangıç: klavyeyi tanı ──────────────────────────────────────────────
function firstPositions() {
  const tl = buildTimeline({ notes: stepsFor(1, 1, { hands: 'RL', pick: 'all' }) });
  const first = (hand) => tl.notes.filter((n) => n.hand === hand && n.t === 0);
  return { R: first('R'), L: first('L') };
}

// Hazırlık adımları: her biri çubukların düştüğü, tuşlara basılan küçük bir çalışma
export const INTRO = (() => {
  const C = [24, 36, 48, 60, 72, 84, 96, 108];
  const scale = [55, 57, 58, 60, 62, 63, 66, 67];
  const pos = firstPositions();
  const fmt = (ns) => ns.map((n) => `${noteLabel(n.midi)} (${n.finger}. parmak)`).join(', ');
  // Kısayollar: sağ / sol el tek nota, elle verilen parmakla
  const r = (m, f, d = 1) => ({ r: [m], fr: [f], d, hr: d * 0.9, v: 0.7 });
  const l = (m, f, d = 1) => ({ l: [m], fl: [f], d, hl: d * 0.9, v: 0.7 });
  const rest = (d) => ({ rest: true, d });
  const song = (i, title, notes, bpm = 72) => ({
    id: `kurs-hazirlik-${i}`, level: 'kurs', title: `Hazırlık ${i} — ${title}`,
    bpm, beatsPerMeasure: 4, notes, course: { intro: i - 1, speed: 1 },
  });
  return [
    { title: 'Siyah tuşlar ve Do', keys: C.map((midi) => ({ midi })),
      text: 'Siyah tuşlar 2\'li ve 3\'lü gruplar halinde dizilir. Her 2\'li grubun hemen SOLUNDAKİ beyaz tuş Do\'dur. Çubuklar Do\'ları pesten tize sırayla çalıyor: düştükleri tuşa ve beyaz dairedeki parmak numarasına bak.',
      song: song(1, 'Do\'lar', [l(36, 3), l(48, 3), r(60, 3), r(72, 3), r(84, 3), rest(1), l(48, 3), r(72, 3)]) },
    { title: 'Orta Do', keys: [{ midi: 60 }],
      text: 'Klavyenin ortasına en yakın Do, "orta Do"dur (Do4). Önce sağ elin başparmağı (1), sonra sol elin başparmağı (1) aynı tuşa basıyor. Bu parça orta Do\'nun çevresinde geçer.',
      song: song(2, 'Orta Do', [r(60, 1, 2), l(60, 1, 2), r(60, 1, 2), l(60, 1, 2)]) },
    { title: 'Parmak numaraları', hand: true,
      text: 'İki elde de: başparmak 1, işaret 2, orta 3, yüzük 4, serçe 5. Sağ el Sol\'den Re\'ye 1-2-3-4-5 çalıyor; sonra sol el aynı beş notayı serçeden başlayarak 5-4-3-2-1 çalıyor.',
      song: song(3, 'Parmak numaraları', [
        r(67, 1), r(69, 2), r(70, 3), r(72, 4), r(74, 5), rest(1),
        l(55, 5), l(57, 4), l(58, 3), l(60, 2), l(62, 1), rest(1),
      ]) },
    { title: 'Bu parçanın notaları', keys: [],
      text: 'Passacaglia sol minördür: Sol, La, Si♭, Do, Re, Mi♭, Fa♯, Sol. Si♭, Mi♭ ve Fa♯ siyah tuştur. Çıkarken 3. parmaktan sonra başparmak altından geçer (Do), inerken 3. parmak başparmağın üstünden aşar.',
      song: song(4, 'Sol minör gamı', [
        r(67, 1), r(69, 2), r(70, 3), r(72, 1), r(74, 2), r(75, 3), r(78, 4), r(79, 5),
        r(78, 4), r(75, 3), r(74, 2), r(72, 1), r(70, 3), r(69, 2), r(67, 1, 2),
      ]) },
    { title: 'İlk el pozisyonu', keys: [],
      text: `Parçanın ilk akoru. Sağ el: ${fmt(pos.R)}. Sol el: ${fmt(pos.L)}. Parmakları tuşlara koy, çubuk değdiğinde birlikte bas.`,
      song: song(5, 'İlk akor', [
        { r: pos.R.map((n) => n.midi), fr: pos.R.map((n) => n.finger), l: pos.L.map((n) => n.midi), fl: pos.L.map((n) => n.finger), d: 2, hr: 1.8, hl: 1.8, v: 0.7 },
        rest(2),
        { r: pos.R.map((n) => n.midi), fr: pos.R.map((n) => n.finger), l: pos.L.map((n) => n.midi), fl: pos.L.map((n) => n.finger), d: 2, hr: 1.8, hl: 1.8, v: 0.7 },
        rest(2),
      ], 60) },
  ];
})();

// ── Puan ve unvan ─────────────────────────────────────────────────────────
// Uygulama çalışı duymadığı için puan ÇALIŞMAYA dayanır (doğruluğu ölçmez):
//   • seviye bitirme: 40 + 20 × seviye no (zor seviye daha değerli); final 400 / 600
//   • öz değerlendirme: bitirirken 1–3 yıldız → yıldız başına +25 (en iyi derece sayılır;
//     sonradan daha yüksek yıldız verilirse yalnız fark eklenir)
//   • çalışma: kurs seviyesinde çalınan her dakika +5, her tam tekrar (döngü) +3
//   • günlük seri: arka arkaya çalışılan her gün +15 × gün (en çok 7 günlük bonus)
export const RANKS = [
  { min: 0,     title: 'Çırak',          latin: 'Discipulus' },
  { min: 300,   title: 'Kalfa',          latin: 'Socius' },
  { min: 900,   title: 'Usta',           latin: 'Magister' },
  { min: 2000,  title: 'Saray Müzisyeni', latin: 'Musicus Aulicus' },
  { min: 3800,  title: 'Kapellmeister',  latin: 'Kapellmeister' },
  { min: 6000,  title: 'Maestro',        latin: 'Maestro' },
  { min: 9000,  title: 'Virtüöz',        latin: 'Virtuoso' },
];
export const STAR_LABELS = ['Zorlandım', 'İdare eder', 'Kusursuz'];
const levelPoints = (s, l) => (s === 'F' ? (l === 'F1' ? 400 : 600) : 40 + 20 * l);
const today = () => new Date().toISOString().slice(0, 10);

// ── İlerleme ──────────────────────────────────────────────────────────────
export class CourseProgress {
  constructor() {
    this.state = this._blank();
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) this.state = Object.assign(this.state, JSON.parse(raw));
    } catch { /* depolama yok: sıfırdan */ }
  }
  _blank() {
    return { intro: false, done: {}, stars: {}, points: 0, practiceSec: 0, loops: 0, streak: 0, lastDay: null, log: [] };
  }
  save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(this.state)); } catch { /* */ } }
  isDone(s, l) { return !!this.state.done[`${s}-${l}`]; }
  stars(s, l) { return this.state.stars[`${s}-${l}`] || 0; }
  introDone() { this.state.intro = true; this._award(20, 'Klavyeyi tanı'); this.save(); }
  reset() { this.state = this._blank(); this.save(); }

  _award(pts, why) {
    if (pts <= 0) return 0;
    this.state.points += pts;
    this.state.log = [{ pts, why, at: Date.now() }, ...this.state.log].slice(0, 20);
    return pts;
  }

  /** Günlük seri: bugün ilk kez çalışılıyorsa güncelle, bonusu ver */
  touchDay() {
    const d = today();
    if (this.state.lastDay === d) return 0;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    this.state.streak = this.state.lastDay === y ? this.state.streak + 1 : 1;
    this.state.lastDay = d;
    const bonus = this._award(15 * Math.min(7, this.state.streak), `${this.state.streak}. gün serisi`);
    this.save();
    return bonus;
  }

  /** Seviye bitti: puanı ve yıldızı yaz; kazanılan puanı döndür (pts: Beyer gibi başka kurslar için) */
  complete(s, l, stars, pts = levelPoints(s, l)) {
    const key = `${s}-${l}`;
    let gained = 0;
    if (!this.state.done[key]) gained += this._award(pts, 'Seviye tamamlandı');
    this.state.done[key] = true;
    const prev = this.state.stars[key] || 0;
    if (stars > prev) { gained += this._award(25 * (stars - prev), `${stars} yıldız`); this.state.stars[key] = stars; }
    gained += this.touchDay();
    this.save();
    return gained;
  }

  /** Çalışma süresi ve tekrarlar (çalarken çağrılır) */
  practice(sec, loops = 0) {
    const before = Math.floor(this.state.practiceSec / 60);
    this.state.practiceSec += sec;
    this.state.loops += loops;
    const minutes = Math.floor(this.state.practiceSec / 60) - before;
    let gained = 0;
    if (minutes > 0) gained += this._award(5 * minutes, 'Çalışma');
    if (loops > 0) gained += this._award(3 * loops, 'Tekrar');
    if (sec > 0 && this.state.lastDay !== today()) gained += this.touchDay();
    this.save();
    return gained;
  }

  rank() {
    const p = this.state.points;
    let i = 0;
    while (i + 1 < RANKS.length && p >= RANKS[i + 1].min) i++;
    const cur = RANKS[i], nxt = RANKS[i + 1] || null;
    return { ...cur, index: i, next: nxt, toNext: nxt ? nxt.min - p : 0,
      ratio: nxt ? (p - cur.min) / (nxt.min - cur.min) : 1 };
  }
  totalStars() { return Object.values(this.state.stars).reduce((a, b) => a + b, 0); }

  /** Seviye açık mı: bölüm içinde sırayla; sonraki bölüm, öncekinin "iki el yavaş"ı bitince açılır */
  isOpen(s, l) {
    if (!this.state.intro) return false;
    if (l > 1) return this.isDone(s, l - 1);
    return s === 1 || this.isDone(s - 1, 5);
  }
  finalOpen(fid) {
    const all = SECTIONS.every((s) => this.isDone(s.no, 5));
    if (fid === 'F1') return all;
    return this.isDone('F', 'F1');
  }
  /** Sıradaki önerilen seviye */
  next() {
    if (!this.state.intro) return { intro: true };
    for (const s of SECTIONS) for (const lv of LEVELS) {
      if (!this.isDone(s.no, lv.id) && this.isOpen(s.no, lv.id)) return { section: s.no, level: lv.id };
    }
    for (const f of FINAL_LEVELS) if (!this.isDone('F', f.id) && this.finalOpen(f.id)) return { final: f.id };
    return null;
  }
  /** 0..1: Passacaglia'da bitirilen seviye oranı (anahtarları "3-2", "F-F1"; kitaplarınki harfle başlar) */
  ratio() {
    const total = SECTIONS.length * LEVELS.length + FINAL_LEVELS.length;
    return Object.keys(this.state.done).filter((k) => /^(\d+|F)-/.test(k)).length / total;
  }
  /** 0..1: bir kitapta (Beyer "B", Parçalar "S") bitirilen alıştırma oranı */
  bookRatio(prefix, total) {
    const re = new RegExp(`^${prefix}[0-9]`);
    return total ? Object.keys(this.state.done).filter((k) => re.test(k)).length / total : 0;
  }
}

/** Roma rakamı (bölüm numaraları için) */
export function roman(n) {
  const t = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, r] of t) while (n >= v) { out += r; n -= v; }
  return out;
}
