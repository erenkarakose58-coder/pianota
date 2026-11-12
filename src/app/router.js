// ── Yönlendirici: adres ↔ ekran ───────────────────────────────────────────
// Ekranın tek kaynağı adresin # kısmıdır; sayfa yenilense de, geri/ileri tuşlarına
// basılsa da aynı ekran açılır:
//   #sov (ya da boş)      Şov — düşen notalar
//   #3d                   Karakter 3D (aynı sahne, üçüncü kişi kamerası)
//   #kurs                 Kurs — en son bakılan kurs
//   #beyer · #beyer/3     kitap haritası · bölüm sayfası (her kitap: content/courses.js)
//   #passacaglia          Passacaglia kursu
//   #serbest · #dersler   Serbest Çal · Dersler

import { emitter } from '../core/emitter.js';
import { COURSES } from '../content/courses.js';

const TAB_OF_HASH = { sov: 'show', '3d': 'three', kurs: 'course', serbest: 'free', dersler: 'lessons' };

/** @returns {{tab:'show'|'three'|'course'|'free'|'lessons', course?:string, level?:number|null}} */
export function parseRoute(hash) {
  const h = String(hash || '').replace(/^#\/?/, '');
  if (!h) return { tab: 'show' };
  if (TAB_OF_HASH[h]) return { tab: TAB_OF_HASH[h] };
  const m = /^([a-z0-9-]+)(?:\/(\d+))?$/.exec(h);
  const course = m && COURSES.find((c) => c.id === m[1]);
  if (!course) return { tab: 'show' };
  const level = m[2] && course.book && course.book.level(Number(m[2])) ? Number(m[2]) : null;
  return { tab: 'course', course: course.id, level };
}

/** Kurs sayfasının adresi: courseHash('beyer', 3) → "#beyer/3" */
export const courseHash = (courseId, level = null) => `#${courseId}${level ? `/${level}` : ''}`;

export function createRouter() {
  const bus = emitter();
  let route = parseRoute(location.hash);

  const sync = () => { route = parseRoute(location.hash); bus.emit('change', route); };
  window.addEventListener('hashchange', sync);

  return {
    get route() { return route; },
    on: bus.on,
    /** Adrese git. `replace`: geçmişe yeni kayıt ekleme (geri tuşu bir öncekine dönsün). */
    go(hash, { replace = false } = {}) {
      if (location.hash === hash) return;
      if (replace) { history.replaceState(null, '', hash); sync(); }
      else location.hash = hash;      // → hashchange → sync
    },
    /** İlk ekranı aç */
    start() {
      // Eski adresler: ?tab=lessons | ?tab=three
      const legacy = new URLSearchParams(location.search).get('tab');
      const map = { lessons: '#dersler', three: '#3d', course: '#kurs', free: '#serbest' };
      if (legacy && map[legacy] && !location.hash) history.replaceState(null, '', location.pathname + map[legacy]);
      sync();
    },
  };
}
