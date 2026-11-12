// ── Kurslar ───────────────────────────────────────────────────────────────
// Kurs ekranındaki seçici, adresler (#beyer, #parca/1, #passacaglia) ve başlıklar
// bu listeden çıkar. Yeni bir kitap eklemek: makeBook(...) ile tanımla, buraya ekle.
//   book    varsa bölüm bölüm kitap (bölüm haritası + bölüm sayfaları)
//   yoksa   Passacaglia: bölüm × seviye ızgarası (passacaglia-course.js)

import { BEYER } from './beyer/course.js';
import { PIECES } from './pieces/course.js';

export const COURSES = [
  {
    id: 'beyer', label: 'Beyer Op. 101 · temel', book: BEYER, levelsLabel: 'Bölümler',
    over: 'Vorschule im Klavierspiel · Op. 101 · 1851', title: 'Beyer',
    sub: 'Ferdinand Beyer — piyanoya ilk adımdan, kitabın sırasıyla seviye seviye',
  },
  {
    id: 'parca', label: 'Parçalar', book: PIECES, levelsLabel: 'Parçalar',
    over: 'Türküler ve sevilen ezgiler', title: 'Parçalar',
    sub: 'Sevdiğin ezgiyi adım adım: önce sağ el, sonra sol el, sonra iki el',
  },
  {
    id: 'passacaglia', label: 'Händel · Passacaglia', book: null,
    over: 'Süit No. 7 · HWV 432 · Londra, 1720', title: 'Passacaglia',
    sub: 'G. F. Händel — sıfırdan parçanın tamamına, bölüm bölüm',
  },
];

export const DEFAULT_COURSE = 'beyer';
export const courseById = (id) => COURSES.find((c) => c.id === id) || null;
/** Kitap kimliğinden kitap (alıştırma kayıtlarındaki `book` alanı) */
export const bookById = (id) => courseById(id)?.book || null;
