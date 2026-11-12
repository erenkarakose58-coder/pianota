// ── İlerleme, puan ve unvan ───────────────────────────────────────────────
// Bütün kursların (Passacaglia, Beyer, Parçalar) ilerlemesi tek kayıtta durur.
// Anahtarlar: Passacaglia "bölüm-seviye" ("3-2", final "F-F1"); kitaplar
// "<önek><bölüm><grup>-<no>" ("B1R-3", "S1B-2") — önek kitabı ayırır (bkz. book.js).
//
// Uygulama çalışı duymadığı için puan ÇALIŞMAYA dayanır (doğruluğu ölçmez):
//   • seviye bitirme: 40 + 20 × seviye no (zor seviye daha değerli); final 400 / 600
//   • öz değerlendirme: bitirirken 1–3 yıldız → yıldız başına +25 (en iyi derece sayılır;
//     sonradan daha yüksek yıldız verilirse yalnız fark eklenir)
//   • çalışma: kurs seviyesinde çalınan her dakika +5, her tam tekrar (döngü) +3
//   • günlük seri: arka arkaya çalışılan her gün +15 × gün (en çok 7 günlük bonus)
// Kayıt bu tarayıcıda saklanır (localStorage, yalnız kolaylık; yoksa sıfırdan başlar).

import { SECTIONS, LEVELS, FINAL_LEVELS } from './passacaglia-course.js';

const STORE_KEY = 'piyano-kurs-passacaglia-v1';   // eski ad: kayıtlı ilerleme kaybolmasın diye değişmedi

export const RANKS = [
  { min: 0,     title: 'Çırak' },
  { min: 300,   title: 'Kalfa' },
  { min: 900,   title: 'Usta' },
  { min: 2000,  title: 'Saray Müzisyeni' },
  { min: 3800,  title: 'Kapellmeister' },
  { min: 6000,  title: 'Maestro' },
  { min: 9000,  title: 'Virtüöz' },
];

const levelPoints = (s, l) => (s === 'F' ? (l === 'F1' ? 400 : 600) : 40 + 20 * l);

/** Yerel takvim günü "2026-11-12" (UTC değil: gece yarısından sonra seri bozulmasın) */
export function dayKey(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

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
  save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(this.state)); } catch { /* depolama kapalı */ } }
  isDone(s, l) { return !!this.state.done[`${s}-${l}`]; }
  stars(s, l) { return this.state.stars[`${s}-${l}`] || 0; }
  /** Hazırlık bitti; puan yalnız ilk seferde verilir */
  introDone() {
    if (!this.state.intro) this._award(20, 'Klavyeyi tanı');
    this.state.intro = true;
    this.save();
  }
  reset() { this.state = this._blank(); this.save(); }

  _award(pts, why) {
    if (pts <= 0) return 0;
    this.state.points += pts;
    this.state.log = [{ pts, why, at: Date.now() }, ...this.state.log].slice(0, 20);
    return pts;
  }

  /** Günlük seri: bugün ilk kez çalışılıyorsa güncelle, bonusu ver */
  touchDay(now = new Date()) {
    const d = dayKey(now);
    if (this.state.lastDay === d) return 0;
    const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
    this.state.streak = this.state.lastDay === dayKey(yesterday) ? this.state.streak + 1 : 1;
    this.state.lastDay = d;
    const bonus = this._award(15 * Math.min(7, this.state.streak), `${this.state.streak}. gün serisi`);
    this.save();
    return bonus;
  }

  /** Seviye bitti: puanı ve yıldızı yaz; kazanılan puanı döndür (pts: kitap alıştırmaları için) */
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
    if (sec > 0) gained += this.touchDay();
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

  // ── Passacaglia kursunun kilit düzeni ──
  /** Seviye açık mı: bölüm içinde sırayla; sonraki bölüm, öncekinin "iki el yavaş"ı bitince açılır */
  isOpen(s, l) {
    if (!this.state.intro) return false;
    if (l > 1) return this.isDone(s, l - 1);
    return s === 1 || this.isDone(s - 1, 5);
  }
  finalOpen(fid) {
    if (fid === 'F1') return SECTIONS.every((s) => this.isDone(s.no, 5));
    return this.isDone('F', 'F1');
  }
  /** Passacaglia'da sıradaki önerilen seviye */
  next() {
    if (!this.state.intro) return { intro: true };
    for (const s of SECTIONS) for (const lv of LEVELS) {
      if (!this.isDone(s.no, lv.id) && this.isOpen(s.no, lv.id)) return { section: s.no, level: lv.id };
    }
    for (const f of FINAL_LEVELS) if (!this.isDone('F', f.id) && this.finalOpen(f.id)) return { final: f.id };
    return null;
  }
  /** 0..1: Passacaglia'da bitirilen seviye oranı */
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
