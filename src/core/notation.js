// ── Kısa nota yazımı (Beyer alıştırmalarını kitaptan aktarmak için) ─────────
// Bir ses (el) bir dizgidir; boşlukla ayrılmış simgeler:
//   c5q        nota: harf + [#|b]* + oktav, ardından süre (w=4 h=2 q=1 e=½ s=¼, nokta: ×1.5)
//   c4+e4+g4h  akor (aynı anda)
//   rq         sus
//   c5q-3      parmak elle verilir (verilmezse başparmak notasından hesaplanır)
//   g5w~ g5q   bağ: aynı perdedeki sonraki notaya bağlanır, yeniden basılmaz (süreler toplanır)
//   @d5        el pozisyonu değişir: bundan sonra başparmak Re5'te (parmaklar buna göre hesaplanır)
//   |          ölçü çizgisi (yalnız denetim: her ölçü `meter` vuruş olmalı)
//   |: ... :|  tekrar (kitaptaki gibi iki kez çalınır)
// Sağ ve sol el ayrı yazılır, sonra uygulamanın adım biçimine ({r,l,d,hr,hl,fr,fl}) birleştirilir.
// Eşlik (kitapta öğretmenin partisi) `a` ile verilir: bir ya da birkaç ses; uygulama yalnız
// sesini çalar, adımda `a: [[midi, tutma_vuruşu], ...]` olarak durur.

const LETTERS = 'cdefgab';
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const DUR = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };
const TOKEN = /^((?:[a-g][#b]*\d\+?)+|r)([whqes])(\.?)(?:-(\d+))?(~?)$/;

/** 'c5' → { midi: 72, white: beyaz tuş sırası (perde harfi + oktav, arızasız) } */
export function parsePitch(p) {
  const m = /^([a-g])([#b]*)(\d)$/.exec(p);
  if (!m) throw new Error(`perde okunamadı: ${p}`);
  const li = LETTERS.indexOf(m[1]), oct = Number(m[3]);
  let semi = SEMI[li];
  for (const a of m[2]) semi += a === '#' ? 1 : -1;
  return { midi: 12 * (oct + 1) + semi, white: 7 * oct + li };
}

/**
 * Bir sesi olaylara çevir (tekrarlar açılır).
 * @returns {{t:number, d:number, notes:{midi:number, white:number}[], finger:number[]|null}[]}
 */
export function parseVoice(src, meter = 4, label = '') {
  const toks = src.trim().split(/\s+/).filter(Boolean);
  const out = [];
  let t = 0, bar = 0, repStart = 0, repT = 0;
  const err = (msg) => { throw new Error(`${label}: ${msg}`); };
  const checkBar = (end) => {
    if (bar > 1e-9 && Math.abs(bar - meter) > 1e-9 && !end) err(`ölçü ${bar} vuruş (beklenen ${meter})`);
    bar = 0;
  };
  for (const tk of toks) {
    if (tk === '|') { checkBar(); continue; }
    if (tk[0] === '@') { parsePitch(tk.slice(1)); out.push({ t, d: 0, notes: [], thumb: tk.slice(1) }); continue; }
    if (tk === '|:') { checkBar(); repStart = out.length; repT = t; continue; }
    if (tk === ':|') {
      checkBar();
      const seg = out.slice(repStart), len = t - repT;
      for (const ev of seg) out.push({ ...ev, t: ev.t + len });
      t += len;
      repStart = out.length; repT = t;
      continue;
    }
    const m = TOKEN.exec(tk);
    if (!m) err(`simge okunamadı: ${tk}`);
    const d = DUR[m[2]] * (m[3] ? 1.5 : 1);
    const notes = m[1] === 'r' ? [] : m[1].split('+').map(parsePitch);
    const finger = m[4] ? [...m[4]].map(Number) : null;
    const prev = [...out].reverse().find((e) => !e.thumb);
    const same = prev && prev.tie && prev.notes.length === notes.length && prev.notes.every((n, i) => n.midi === notes[i].midi);
    if (same) { prev.d += d; prev.tie = !!m[5]; }          // bağlı nota: önceki uzar, yeniden basılmaz
    else out.push({ t, d, notes, finger, tie: !!m[5] });
    t += d; bar += d;
  }
  checkBar(true);
  return out;
}

/** Başparmak notasından parmak: sağ el yukarı 1→5, sol el aşağı 1→5 (beş parmak pozisyonu) */
function fingerFrom(white, thumbWhite, hand) {
  const f = hand === 'R' ? white - thumbWhite + 1 : thumbWhite - white + 1;
  return f >= 1 && f <= 5 ? f : null;
}

/**
 * Sağ ve sol eli adım listesine birleştir.
 * @param {{r?:string, l?:string, meter:number, thumbR?:string, thumbL?:string, v?:number}} ex
 */
export function toSteps(ex, label = '') {
  const voices = [];
  for (const hand of ['R', 'L']) {
    const src = hand === 'R' ? ex.r : ex.l;
    if (!src) continue;
    const thumb = hand === 'R' ? ex.thumbR : ex.thumbL;
    let tw = thumb ? parsePitch(thumb).white : null;
    for (const ev of parseVoice(src, ex.meter, `${label} ${hand}`)) {
      if (ev.thumb) { tw = parsePitch(ev.thumb).white; continue; }
      if (!ev.notes.length) { voices.push({ hand, t: ev.t, d: ev.d, rest: true }); continue; }
      const fingers = ev.finger && ev.finger.length === ev.notes.length ? ev.finger
        : tw != null ? ev.notes.map((n) => fingerFrom(n.white, tw, hand)) : null;
      voices.push({ hand, t: ev.t, d: ev.d, midis: ev.notes.map((n) => n.midi),
        fingers: fingers && fingers.every(Boolean) ? fingers : null });
    }
  }
  for (const src of [].concat(ex.a || [])) {
    for (const ev of parseVoice(src, ex.meter, `${label} eşlik`)) {
      if (ev.notes.length) voices.push({ hand: 'A', t: ev.t, d: ev.d, midis: ev.notes.map((n) => n.midi) });
      else voices.push({ hand: 'A', t: ev.t, d: ev.d, rest: true });
    }
  }
  // Adım sınırları: bütün seslerin başlangıçları
  const end = Math.max(...voices.map((e) => e.t + e.d));
  const times = [...new Set(voices.map((e) => e.t).concat([end]))].sort((a, b) => a - b);
  const steps = [];
  for (let i = 0; i < times.length - 1; i++) {
    const t = times[i], d = times[i + 1] - t;
    const step = { d, v: ex.v ?? 0.72 };
    for (const e of voices) {
      if (e.rest || Math.abs(e.t - t) > 1e-9) continue;
      if (e.hand === 'A') {
        (step.a ||= []).push(...e.midis.map((m) => [m, e.d]));
        continue;
      }
      const k = e.hand === 'R' ? 'r' : 'l';
      step[k] = e.midis;
      step['h' + k] = e.d * 0.92;                 // tuş bir sonraki basışa kadar tutulur (legato)
      if (e.fingers) step['f' + k] = e.fingers;
    }
    if (step.r || step.l) steps.push(step);
    else steps.push(step.a ? { d, a: step.a } : { rest: true, d });
  }
  return steps;
}
