// ── Beyer Op. 101 kursu ───────────────────────────────────────────────────
// Ferdinand Beyer, "Vorschule im Klavierspiel" Op. 101 (1851) — sıfırdan başlayan için
// klasik piyano metodu. Seviyeler kitabın kendi sırasından (Peters baskısı içindekiler
// sayfası, s. 3): Birinci Kademe (Erster Grad) → İkinci Kademe → Ek.
// Kitabın her bölümü bir seviye; notaları aktarılmış alıştırmalar çalınabilir,
// henüz aktarılmamışlar "hazırlanıyor" olarak kilitli görünür.

import { toSteps } from './notation.js';
import { RIGHT, LEFT, BOTH } from './stufe1.js';
import { NO1 } from './no1.js';
import { NO2 } from './no2.js';
import { NO3_11 } from './no3_11.js';
import { NO12_31 } from './no12_31.js';
import { NO32_49 } from './no32_49.js';

const BPM = 80;

/** Seviye listesi — kitabın bölümleri, sayfaları ve numaraları */
export const BEYER_LEVELS = [
  {
    id: 1, stage: 1, title: 'Parmak vuruşu', pages: '8–9', range: 'Ön alıştırmalar',
    goal: 'Beş parmak pozisyonu: her parmak tek tek, eşit ve yumuşak basar; bir parmak basarken öncekini kaldır.',
    groups: [
      { key: 'R', title: 'Sağ el', list: RIGHT,
        hint: 'Sağ el beş parmak: başparmak Do5\'te (orta Do\'nun bir oktav üstü), serçe Sol5\'te. Her parmak bir sonraki basarken kalkar. Yavaş ve eşit.' },
      { key: 'L', title: 'Sol el', list: LEFT,
        hint: 'Sol el beş parmak: serçe (5) orta Do\'da, başparmak (1) Sol4\'te. Sol elde numaralar tersinedir: pesten tize 5-4-3-2-1.' },
      { key: 'B', title: 'İki el birlikte', list: BOTH,
        hint: 'İki el aynı anda. 1–12\'de eller karşıt yönde gider (biri çıkarken öteki iner); 13–24\'te iki el aynı notaları bir oktav arayla çalar.' },
    ],
  },
  { id: 2, stage: 1, title: 'Tema ve 12 çeşitleme — sağ el', pages: '10–13', range: 'No. 1', bpm: 92,
    goal: 'İlk ezgi: öğretmen eşlik eder (üç el), öğrenci yalnız sağ elle Do–Sol arasında çalar. Bağlı (legato) çalma ve susları sayma.',
    groups: [
      { key: 'N', title: 'Tema ve çeşitlemeler', list: NO1, name: (ex) => (ex.label === 'Tema' ? 'No. 1 · Tema' : `No. 1 · Çeşitleme ${ex.label}`),
        hint: 'Sağ el beş parmak, başparmak Do5\'te. Eşliği uygulama çalıyor (kitapta öğretmen). Notalar bağlı (legato): parmak, bir sonraki basana kadar tuşta kalır; başta yüksek sesle say.' },
    ] },
  { id: 3, stage: 1, title: 'Tema ve 8 çeşitleme — sol el', pages: '14–17', range: 'No. 2', bpm: 92,
    goal: 'Aynı fikir sol elde: öğretmen eşliğinde sol elle ezgiler. 6. çeşitlemeden sonra el beş parmak pozisyonuna açılır.',
    groups: [
      { key: 'N', title: 'Tema ve çeşitlemeler', list: NO2, name: (ex) => (ex.label === 'Tema' ? 'No. 2 · Tema' : `No. 2 · Çeşitleme ${ex.label}`),
        hint: 'Sol el, Sol anahtarında: Sol–La–Si (3-2-1, başparmak Si4). 6. çeşitlemeden itibaren Sol–Re beş parmak (başparmak Re5). Eşliği uygulama çalıyor.' },
    ] },
  { id: 4, stage: 1, title: 'İlk düetler: iki el birlikte', pages: '18–23', range: 'No. 3–11', bpm: 96,
    goal: 'İki el ilk kez birlikte çalar (dört elli parçalar). "Çocuk şarkısı" (No. 10) ve "Guguk kuşu" (No. 11) bu bölümde.',
    groups: [
      { key: 'D', title: 'Düetler (öğrenci: Prima)', list: NO3_11, name: (ex) => ex.name || `No. ${ex.label}`,
        hint: 'İki el birlikte: sağ el Do5–Sol5, sol el Do4–Sol4 (kitapta ikisi de Sol anahtarında). Her tuşa elin pozisyonundaki parmakla bas. Eşliği (Seconda) uygulama çalıyor.' },
    ] },
  { id: 5, stage: 1, title: 'İki el, Do–Sol bölgesinde', pages: '24–29', range: 'No. 12–31', bpm: 96,
    goal: 'İki elli küçük parçalar; iki el de Sol anahtarında, beş parmak bölgesinde. Vücut, kol ve el duruşu; düzgün tempo. No. 29’da bağ: bağlı nota yeniden basılmaz.',
    groups: [
      { key: 'P', title: 'İki elli parçalar', list: NO12_31, name: (ex) => ex.name || `No. ${ex.label}`,
        hint: 'Kitap: "İyi bir vücut, kol, el ve parmak duruşu ile iyi bir vuruş ve sıkı tempo, iyi çalmanın temelidir." Sağ el Do5–Sol5, sol el Do4–Sol4.' },
    ] },
  { id: 6, stage: 1, title: 'Notaları genişletmek ve sekizlikler', pages: '30–39', range: 'No. 32–49', bpm: 96,
    goal: 'Yeni el pozisyonları: Sol–Re (sağ elde), Sol–Re ve Si–Re (sol elde); daha yüksek ve daha pes notalar, ek çizgiler; sonra sekizlikler.',
    groups: [
      { key: 'P', title: 'Parçalar', list: NO32_49, name: (ex) => ex.name || `No. ${ex.label}`,
        hint: 'El pozisyonu değişti: parmak numaraları yeni pozisyona göre. 32–34’te öğretmen eşliği var; sonra iki elli parçalar.' },
    ] },
  { id: 7, stage: 1, title: 'Fa anahtarı (bas)', pages: '40–47', range: 'No. 50–64',
    goal: 'Bas anahtarındaki notalar ve iki anahtarın karşılaştırılması; sekizlikli düetler: "Çocuk şarkısı" (No. 63), "Oh! Susanna" (No. 64). Birinci kademenin sonu.' },
  { id: 8, stage: 2, title: 'Gamlar, çift sesler, üçlemeler', pages: '48–60', range: 'No. 65–85',
    goal: 'İkinci kademe: en kolay gamlar (Do majörle başlar), başparmağın altından geçiş, çift sesler, üçlemeler, çarpma (appoggiatura).' },
  { id: 9, stage: 2, title: 'On altılıklar ve akıcılık', pages: '61–73', range: 'No. 86–107',
    goal: 'On altılığa kadar nota değerleri, noktalı sekizlikler; akıcılık. "Halk şarkısı" (No. 106) ve "Noel şarkısı" (No. 107).' },
  { id: 10, stage: 2, title: 'Kromatik gam', pages: '74–76', range: 'I–VIII · No. 108–109',
    goal: 'Kromatik gam (sağ, sol, iki el) ve onun üzerine iki alıştırma. Kitabın son parçaları.' },
  { id: 11, stage: 3, title: 'Ek: parmak alıştırmaları ve 24 gam', pages: '77–88', range: 'Ek',
    goal: 'Çalışmanın arasına serpiştirilecek günlük parmak alıştırmaları ve bütün majör/minör gamlar.' },
];

export const STAGE_TITLES = { 1: 'Birinci kademe', 2: 'İkinci kademe', 3: 'Ek' };

/** Seviye çalınabilir mi (notaları aktarıldı mı) */
export const isReady = (lv) => !!lv.groups;

/** İlerleme anahtarı: B<seviye><grup>-<numara>  (ör. B1R-3) */
export const beyerKey = (levelId, groupKey) => `B${levelId}${groupKey}`;

/** Bir alıştırmanın şarkısı */
export function beyerSong(levelId, groupKey, no) {
  const lv = BEYER_LEVELS.find((x) => x.id === levelId);
  const g = lv.groups.find((x) => x.key === groupKey);
  const ex = g.list[no - 1];
  const label = `Beyer ${lv.title} · ${g.title} ${no}`;
  return {
    id: `kurs-beyer-${levelId}${groupKey}-${no}`,
    level: 'kurs',
    title: `Beyer · ${g.name ? g.name(ex) : `${g.title} ${no}`}`,
    desc: g.hint,
    bpm: ex.bpm || lv.bpm || BPM,
    beatsPerMeasure: ex.meter,
    notes: toSteps(ex, label),
    course: { beyer: { level: levelId, group: groupKey, no }, speed: 0.75, hint: g.hint },
  };
}

/** Kursun sırası: hazır seviyelerin bütün alıştırmaları, kitaptaki sırayla */
export function beyerOrder() {
  const out = [];
  for (const lv of BEYER_LEVELS) {
    if (!isReady(lv)) continue;
    for (const g of lv.groups) g.list.forEach((_, i) => out.push({ level: lv.id, group: g.key, no: i + 1 }));
  }
  return out;
}

/** Toplam hazır alıştırma sayısı */
export const beyerTotal = () => beyerOrder().length;
