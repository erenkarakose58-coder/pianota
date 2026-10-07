// ── Şarkılar ve nota biçimi ───────────────────────────────────────────────
// Bir nota kaydı bir ADIM'dır: aynı anda basılacak notalar (iki elde de olabilir).
//   { r: [midi…], l: [midi…], d }   r = sağ el, l = sol el, d = vuruş süresi
//   { rest: true, d }               sessizlik
// Kısayollar: R(p,d) yalnız sağ el · L(p,d) yalnız sol el · B(rp,lp,d) iki el.
// Notalar `n('C4')` / `n('F#3')` / `n('Bb3')` ile yazılır (orta Do = C4 = 60).

import { chordMidis } from './tuning.js';
import { passacagliaFull, passacagliaTheme } from './songs/passacaglia.js';

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** 'C4' → 60, 'F#3' → 54, 'Bb3' → 58 */
export function n(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`geçersiz nota adı: ${name}`);
  return 12 * (Number(m[3]) + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}

const arr = (p) => (Array.isArray(p) ? p : [p]).map((x) => (typeof x === 'string' ? n(x) : x));
const R = (p, d = 1) => ({ r: arr(p), d });
const L = (p, d = 1) => ({ l: arr(p), d });
const B = (rp, lp, d = 1) => ({ r: arr(rp), l: arr(lp), d });
const rest = (d = 1) => ({ rest: true, d });
/** Sol el akoru: akor adı → bir oktav pes üçlü */
const lc = (id) => chordMidis(id, -1);

/**
 * Bir nota kaydını çalınabilir hale getirir. Player, 3B görünüm, porte ve
 * klavye hep bunu kullanır; nota biçimi tek yerde yorumlanır.
 * Alanlar: r/l notalar, d adım süresi, hr/hl elin basılı tutma süresi (verilmezse d),
 * v vuruş gücü 0..1, sus sesin çınlama süresi (pedal; görüntüyü değil yalnız sesi uzatır).
 * @returns {null | {kind:'step', right:number[], left:number[], holdR:number, holdL:number, v:number, sus:number,
 *                   notes:{midi:number, hand:'R'|'L'}[], d:number}}
 */
export function resolveNote(note) {
  if (!note || note.rest) return null;
  const right = note.r || [], left = note.l || [];
  if (!right.length && !left.length) return null;
  return {
    kind: 'step', right, left, d: note.d, holdR: note.hr ?? note.d, holdL: note.hl ?? note.d,
    fingersR: note.fr || null, fingersL: note.fl || null,   // ders adımlarında elle verilen parmaklar
    v: note.v ?? 0.8, sus: note.sus ?? 0,
    notes: [...left.map((midi) => ({ midi, hand: 'L' })),
            ...right.map((midi) => ({ midi, hand: 'R' }))],
  };
}

/** Sağ el melodisine her ölçünün İLK adımında sol el notası/akoru ekler */
function withLeft(melody, bars, perBar) {
  const out = [], done = new Set();
  let t = 0;
  for (const ev of melody) {
    const bar = Math.round(t / perBar);
    const atStart = Math.abs(t - bar * perBar) < 1e-9 && bar < bars.length && !done.has(bar);
    if (atStart) { done.add(bar); out.push({ ...ev, l: arr(bars[bar]) }); } else out.push(ev);
    t += ev.d;
  }
  return out;
}

// ── Melodiler ─────────────────────────────────────────────────────────────
const ODE = [
  'E4','E4','F4','G4', 'G4','F4','E4','D4', 'C4','C4','D4','E4', 'E4','D4','D4',
  'E4','E4','F4','G4', 'G4','F4','E4','D4', 'C4','C4','D4','E4', 'D4','C4','C4',
];
const odeSong = () => ODE.map((p, i) => {
  // ölçü sonları: 3. notada 1.5+0.5, 4'te 2 (klasik ritim)
  if (i === 12) return R(p, 1.5);
  if (i === 13) return R(p, 0.5);
  if (i === 14) return R(p, 2);
  if (i === 27) return R(p, 1.5);
  if (i === 28) return R(p, 0.5);
  if (i === 29) return R(p, 2);
  return R(p, 1);
});

const TWINKLE = [
  ['C4',1],['C4',1],['G4',1],['G4',1], ['A4',1],['A4',1],['G4',2],
  ['F4',1],['F4',1],['E4',1],['E4',1], ['D4',1],['D4',1],['C4',2],
  ['G4',1],['G4',1],['F4',1],['F4',1], ['E4',1],['E4',1],['D4',2],
  ['G4',1],['G4',1],['F4',1],['F4',1], ['E4',1],['E4',1],['D4',2],
  ['C4',1],['C4',1],['G4',1],['G4',1], ['A4',1],['A4',1],['G4',2],
  ['F4',1],['F4',1],['E4',1],['E4',1], ['D4',1],['D4',1],['C4',2],
];

export const SONGS = [
  // ── ACEMİ ────────────────────────────────────────────────────────────
  {
    id: 'orta-do',
    level: 'acemi',
    title: '1. Orta Do ve Beş Parmak',
    desc: 'Sağ elin beş parmağı Do–Re–Mi–Fa–Sol üzerinde: başparmak Do\'da, serçe Sol\'de.',
    bpm: 72,
    notes: [
      R('C4'), R('D4'), R('E4'), R('F4'), R('G4'), R('F4'), R('E4'), R('D4'),
      R('C4'), R('E4'), R('G4'), R('E4'), R('C4', 2), rest(2),
    ],
  },
  {
    id: 'do-gami',
    level: 'acemi',
    title: '2. Do Majör Gamı (sağ el)',
    desc: 'Bir oktav çıkış ve iniş. Üçüncü parmaktan sonra başparmak altından geçer.',
    bpm: 80,
    notes: [
      ...['C4','D4','E4','F4','G4','A4','B4','C5'].map((p) => R(p, 1)),
      ...['B4','A4','G4','F4','E4','D4','C4'].map((p) => R(p, 1)), R('C4', 1),
    ],
  },
  {
    id: 'sevinc-sarkisi',
    level: 'acemi',
    title: '3. Sevinç Ezgisi (Beethoven)',
    desc: 'Dokuzuncu Senfoni\'nin ezgisi, yalnızca sağ elle.',
    bpm: 88,
    notes: odeSong(),
  },
  {
    id: 'mutlu-yillar',
    level: 'acemi',
    title: '4. Mutlu Yıllar',
    desc: '3/4\'lük ölçü. Sağ el: Do, Re, Mi, Fa, Sol ve La üzerinde.',
    bpm: 84,
    beatsPerMeasure: 3,
    notes: [
      R('C4', 0.75), R('C4', 0.25), R('D4'), R('C4'), R('F4'), R('E4', 2),
      R('C4', 0.75), R('C4', 0.25), R('D4'), R('C4'), R('G4'), R('F4', 2),
      R('C4', 0.75), R('C4', 0.25), R('C5'), R('A4'), R('F4'), R('E4'), R('D4'),
      R('Bb4', 0.75), R('Bb4', 0.25), R('A4'), R('F4'), R('G4'), R('F4', 2),
    ],
  },

  {
    id: 'passacaglia-tema',
    level: 'acemi',
    title: '5. Passacaglia — Tema (Handel)',
    desc: "Handel'in orijinalinden ilk 4 ölçü, tekrarıyla: sağ elde noktalı ritimli üçlüler, sol elde akorlar.",
    bpm: 66,
    notes: passacagliaTheme(),
  },

  // ── ORTA ─────────────────────────────────────────────────────────────
  {
    id: 'twinkle-iki-el',
    level: 'orta',
    title: '6. Küçük Yıldız — iki el',
    desc: 'Sağ el ezgiyi çalar, sol el her ölçünün başında kök notayı basılı tutar.',
    bpm: 84,
    notes: withLeft(TWINKLE.map(([p, d]) => R(p, d)),
      ['C3', 'F2', 'C3', 'G2', 'C3', 'G2', 'C3', 'G2', 'C3', 'F2', 'C3', 'C3'], 4),
  },
  {
    id: 'jingle',
    level: 'orta',
    title: '7. Jingle Bells (nakarat)',
    desc: 'Sağ elde ezgi, sol elde Do ve Sol akorları.',
    bpm: 108,
    notes: [
      B(['E4'], lc('Do'), 1), R('E4'), R('E4', 2),
      R('E4'), R('E4'), R('E4', 2),
      R('E4'), R('G4'), B(['C4'], lc('Do'), 1.5), R('D4', 0.5), R('E4', 4),
      B(['F4'], lc('Fa'), 1), R('F4'), R('F4', 1.5), R('F4', 0.5),
      R('F4'), R('E4'), R('E4'), R('E4', 0.5), R('E4', 0.5),
      R('E4'), R('D4'), R('D4'), R('E4'), R('D4', 2), B(['G4'], lc('Sol'), 2),
    ],
  },
  {
    id: 'sol-el-gami',
    level: 'orta',
    title: '8. Sol El Gamı',
    desc: 'Do majör gamı, bir oktav aşağıda, sol elle. Serçe Do\'da, başparmak Sol\'de.',
    bpm: 76,
    notes: [
      ...['C3','D3','E3','F3','G3','A3','B3','C4'].map((p) => L(p, 1)),
      ...['B3','A3','G3','F3','E3','D3'].map((p) => L(p, 1)), L('C3', 2),
    ],
  },

  // ── PROFESYONEL ──────────────────────────────────────────────────────
  {
    id: 'passacaglia',
    level: 'pro',
    title: '9. Passacaglia (Handel, HWV 432)',
    desc: "Handel'in orijinal Passacaille'ı, 64 ölçünün tamamı: tema ve 15 varyasyon (~3 dakika).",
    bpm: 84,
    notes: passacagliaFull(),
  },
  {
    id: 'alberti',
    level: 'pro',
    title: '10. Küçük Yıldız — Alberti bas',
    desc: 'Sol el sekizlik "Do–Sol–Mi–Sol" kırık akoru, sağ el ezgiyi çalar.',
    bpm: 72,
    notes: (() => {
      const out = [];
      const bass = {
        C: ['C3', 'G3', 'E3', 'G3'], F: ['F2', 'C3', 'A2', 'C3'], G: ['G2', 'D3', 'B2', 'D3'],
      };
      const harm = ['C', 'F', 'C', 'G', 'C', 'G', 'C', 'G', 'C', 'F', 'C', 'C'];
      // Ezgi vuruşlarına göre: her ölçü (4 vuruş) için bir bas kalıbı, ezgi notaları ayrıca
      let ti = 0, bar = 0;
      while (ti < TWINKLE.length) {
        // Bu ölçünün 8 sekizliği: sağ el notaları [vuruşlar] + sol el kırık akor
        const pattern = bass[harm[bar]];
        const slots = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
        const rh = {}; let beat = 0;
        while (beat < 4 && ti < TWINKLE.length) {
          const [p, d] = TWINKLE[ti++];
          rh[beat] = [p, d];
          beat += d;
        }
        for (const s of slots) {
          const lh = pattern[(s * 2) % 4];
          const r = rh[s];
          out.push(r ? { ...B([r[0]], [lh], 0.5), hr: r[1] } : L([lh], 0.5));
        }
        bar++;
      }
      return out;
    })(),
  },
  {
    id: 'akor-dizisi',
    level: 'pro',
    title: '11. Akor Dizisi: Do – Fa – Sol – Do',
    desc: 'İki elle üçlü akorlar; sağ el kök pozisyonunda, sol el bir oktav aşağıda.',
    bpm: 66,
    notes: [
      B(chordMidis('Do'), lc('Do'), 2), rest(2),
      B(chordMidis('Fa'), lc('Fa'), 2), rest(2),
      B(chordMidis('Sol'), lc('Sol'), 2), rest(2),
      B(chordMidis('Do'), lc('Do'), 4),
    ],
  },
  {
    id: 'iki-el-gam',
    level: 'pro',
    title: '12. İki El Gam (iki oktav)',
    desc: 'İki el aynı anda, iki oktav arayla. Çapraz parmak geçişlerine dikkat.',
    bpm: 80,
    notes: [
      ...['C3','D3','E3','F3','G3','A3','B3','C4'].map((p) => B([n(p) + 12], [p], 1)),
      ...['B3','A3','G3','F3','E3','D3'].map((p) => B([n(p) + 12], [p], 1)), B(['C4'], ['C3'], 2),
    ],
  },
];
