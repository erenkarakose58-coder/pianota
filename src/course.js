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
  return { no: k + 1, from, to, title: k === 0 ? 'Tema' : `${k}. varyasyon`, texture: describe(from, to) };
});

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
    title: `Bölüm ${sectionNo} (${s.title}) · ${lv.name}`,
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

export const INTRO = (() => {
  const C = [24, 36, 48, 60, 72, 84, 96, 108];
  const scale = [55, 57, 58, 60, 62, 63, 66, 67];
  const pos = firstPositions();
  const fmt = (ns) => ns.map((n) => `${noteLabel(n.midi)} (${n.finger}. parmak)`).join(', ');
  return [
    { title: 'Siyah tuşlar ve Do', keys: C.map((midi) => ({ midi })), play: [60],
      text: 'Siyah tuşlar 2\'li ve 3\'lü gruplar halinde dizilir. Her 2\'li grubun hemen SOLUNDAKİ beyaz tuş Do\'dur. Klavyede 8 Do var; hepsi işaretli.' },
    { title: 'Orta Do', keys: [{ midi: 60 }], play: [60],
      text: 'Klavyenin ortasına en yakın Do, "orta Do"dur (Do4). Sağ el genelde bunun sağında, sol el solunda çalar. Bu parça da orta Do\'nun çevresinde geçer.' },
    { title: 'Parmak numaraları', keys: [], play: [], hand: true,
      text: 'Her iki elde: başparmak 1, işaret 2, orta 3, yüzük 4, serçe 5. Düşen çubuklardaki beyaz dairedeki sayı hangi parmakla basacağını gösterir.' },
    { title: 'Bu parçanın notaları', keys: scale.map((midi) => ({ midi })), play: scale,
      text: 'Passacaglia sol minördür. Kullandığı temel notalar: Sol, La, Si♭, Do, Re, Mi♭ ve Fa♯. Si♭ ve Mi♭ siyah tuştur (bir alttaki beyazın hemen sağı); Fa♯ da siyahtır (Fa\'nın sağı).' },
    { title: 'İlk el pozisyonu', keys: [...pos.R, ...pos.L].map((n) => ({ midi: n.midi, finger: n.finger })), play: [...pos.R, ...pos.L].map((n) => n.midi),
      text: `Parçanın ilk akoru. Sağ el: ${fmt(pos.R)}. Sol el: ${fmt(pos.L)}. Parmakları işaretli tuşlara koy, birlikte bas ve sesi dinle.` },
  ];
})();

// ── İlerleme ──────────────────────────────────────────────────────────────
export class CourseProgress {
  constructor() {
    this.state = { intro: false, done: {} };
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) this.state = Object.assign(this.state, JSON.parse(raw));
    } catch { /* depolama yok: sıfırdan */ }
  }
  save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(this.state)); } catch { /* */ } }
  isDone(s, l) { return !!this.state.done[`${s}-${l}`]; }
  markDone(s, l) { this.state.done[`${s}-${l}`] = true; this.save(); }
  introDone() { this.state.intro = true; this.save(); }
  reset() { this.state = { intro: false, done: {} }; this.save(); }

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
  /** 0..1: bitirilen seviye oranı */
  ratio() {
    const total = SECTIONS.length * LEVELS.length + FINAL_LEVELS.length;
    return Object.keys(this.state.done).length / total;
  }
}
