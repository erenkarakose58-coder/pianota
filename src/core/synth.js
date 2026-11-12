// ── Yedek ses: toplamsal piyano sentezi ───────────────────────────────────
// Gerçek piyano kayıtları (Salamander) yüklenene kadar ya da yüklenemezse
// devreye girer. Kayıt gibi duyulmaz; amacı sessiz kalmamak.
//   • birkaç harmonik, her biri kendi hızıyla söner (tizler çabuk)
//   • tellerin sertliğinden gelen uyumsuzluk: k. harmonik, k·f·√(1+B·k²)
//   • çekiç tıkı: kısa, filtrelenmiş gürültü

import { midiFreq } from './tuning.js';

const PARTIALS = 8;

/** Notanın sentez tamponu (önbellekli) */
export function synthBuffer(ctx, midi, cache) {
  if (cache.has(midi)) return cache.get(midi);
  const sr = ctx.sampleRate;
  const f0 = midiFreq(midi);
  const reg = (midi - 21) / 87;                  // 0 = en pes, 1 = en tiz
  const life = 8.0 - 6.5 * reg;                  // saniye
  const seconds = Math.min(10, life * 1.2);
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);

  const B = 0.00008 + 0.0008 * reg * reg;
  const amps = [], decays = [], freqs = [];
  for (let k = 1; k <= PARTIALS; k++) {
    const f = f0 * k * Math.sqrt(1 + B * k * k);
    if (f > sr * 0.45) break;
    freqs.push(f);
    amps.push(Math.pow(k, -1.05 - 0.6 * reg) * (k % 2 === 0 ? 0.8 : 1));
    decays.push(life / (1 + 0.55 * (k - 1)));
  }
  const norm = amps.reduce((a, b) => a + b, 0);
  for (let p = 0; p < freqs.length; p++) {
    const w = 2 * Math.PI * freqs[p] / sr;
    const a = amps[p] / norm, tau = decays[p] * sr;
    const phase = (p * 1.7 + midi) % (2 * Math.PI);
    for (let i = 0; i < len; i++) d[i] += a * Math.sin(w * i + phase) * Math.exp(-i / tau);
  }
  const clickLen = Math.floor(sr * 0.025);
  let lp = 0, seed = midi * 9301 + 49297;
  for (let i = 0; i < clickLen; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const n = seed / 233280 * 2 - 1;
    lp += (n - lp) * (0.25 + 0.5 * reg);
    d[i] += lp * 0.22 * Math.exp(-i / (clickLen * 0.35));
  }
  const attack = Math.floor(sr * 0.002);
  for (let i = 0; i < attack; i++) d[i] *= i / attack;
  let peak = 0;
  for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i]));
  if (peak > 0) for (let i = 0; i < len; i++) d[i] /= peak;
  cache.set(midi, buf);
  return buf;
}
