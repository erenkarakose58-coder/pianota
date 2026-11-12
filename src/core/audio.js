// ── Ses motoru: gerçek piyano kayıtları (Salamander Grand Piano) ──────────
// Kayıtlar: Salamander Grand Piano V3, Alexander Holm — Yamaha C5 kuyruklu piyano,
// CC BY 3.0 (https://archive.org/details/SalamanderGrandPianoV3). MP3 sürümü
// @audio-samples/piano-mp3-velocityN paketlerinden; public/samples/.
//
//   • 30 nota: La0'dan Do8'e her 3 yarım tonda bir kayıt. Aradaki notalar en
//     yakın kayıttan perde kaydırılarak (en fazla ±1,5 yarım ton) çalınır.
//   • 4 vuruş katmanı (v4 yumuşak … v16 sert): yumuşak basış gerçekten yumuşak,
//     sert basış parlak duyulur. Seçilen katmanın yanındakiyle karıştırılır.
//   • tuş bırakılınca sönümleyici iner; pedal basılıysa ses akmaya devam eder
//   • hafif oda yankısı (yankı tepkisi kodla üretilir, dosya yok)
//   • kayıtlar arka planda yüklenir; yüklenmeyen nota için sentez yedeği çalar
//
// Dışarıya açık arayüz değişmedi: play, playNotes, release, setSustain,
// stopAll, cancelFuture, now, ensureContext.

import { synthBuffer } from './synth.js';

const SAMPLE_DIR = 'samples/';
const LAYERS = [4, 8, 12, 16];                        // dosya adındaki katman numarası
const LAYER_VEL = [0.30, 0.52, 0.74, 0.95];           // katmanın temsil ettiği vuruş gücü
const NAMES = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'];
const SAMPLE_MIDIS = Array.from({ length: 30 }, (_, k) => 21 + 3 * k);   // A0, C1, D#1 … C8
const fileOf = (midi, layer) => `${SAMPLE_DIR}${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}v${layer}.mp3`;
const RELEASE_TAIL = 0.28;                            // sönümleyici: tuş bırakılınca ~0,3 s

/** Kaydın başındaki sessizlik (MP3 kodlayıcı gecikmesi + kayıt boşluğu), saniye */
export function leadingSilence(buf, threshold = 0.004) {
  const d = buf.getChannelData(0);
  const max = Math.min(d.length, Math.floor(buf.sampleRate * 0.2));
  for (let i = 0; i < max; i++) if (Math.abs(d[i]) > threshold) return Math.max(0, i - 32) / buf.sampleRate;
  return 0;
}

class PianoAudio {
  constructor() {
    this.ctx = null;
    this.cache = new Map();           // sentez yedeği
    this.samples = new Map();         // `${midi}:${layer}` → AudioBuffer
    this.loaded = 0;
    this.total = SAMPLE_MIDIS.length * LAYERS.length;
    this.onProgress = null;           // (yüklenen, toplam) → arayüz
    this.master = null;
    this.sustain = false;
    this.held = new Map();
    this.voices = new Set();
    this.onset = new Map();           // AudioBuffer → MP3 başındaki sessizlik (s)
  }

  /** Sayfa açılınca: bağlamı kur ve kayıtları yüklemeye başla (ses ilk tıklamada açılır) */
  preload() {
    if (this.ctx) return;
    this.ctx = null;
    this._build(false);
  }

  ensureContext() {
    if (!this.ctx) this._build(true);
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  _build() {
    {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      const comp = this.ctx.createDynamicsCompressor(); // üst üste binen notalar patlamasın
      comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;

      // Oda yankısı: kuru sinyal + %16 yankı
      this.dry = this.ctx.createGain(); this.dry.gain.value = 1;
      this.wet = this.ctx.createGain(); this.wet.gain.value = 0.16;
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = this._impulse(2.2);
      this.master.connect(this.dry); this.master.connect(this.reverb);
      this.reverb.connect(this.wet);
      this.dry.connect(comp); this.wet.connect(comp);
      comp.connect(this.ctx.destination);
      this._loadSamples();
    }
  }

  now() { return this.ensureContext().currentTime; }

  /** Oda yankı tepkisi: sönümlenen stereo gürültü, erken yansımalar biraz daha yoğun */
  _impulse(seconds) {
    const sr = this.ctx.sampleRate, len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let seed = 12345 + ch * 777;
      for (let i = 0; i < len; i++) {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        const n = (seed / 0x7fffffff) * 2 - 1;
        const t = i / len;
        d[i] = n * Math.pow(1 - t, 3.2) * (i < sr * 0.08 ? 1.4 : 1);
      }
    }
    return buf;
  }

  /** Kayıtları arka planda yükle: önce orta katmanlar (en çok kullanılan) */
  async _loadSamples() {
    const order = [8, 12, 4, 16];
    for (const layer of order) {
      await Promise.all(SAMPLE_MIDIS.map(async (midi) => {
        try {
          const res = await fetch(fileOf(midi, layer));
          if (!res.ok) throw new Error(res.status);
          const buf = await this.ctx.decodeAudioData(await res.arrayBuffer());
          this.onset.set(buf, leadingSilence(buf));
          this.samples.set(`${midi}:${layer}`, buf);
        } catch (err) {
          console.warn('[ses] kayıt yüklenemedi', fileOf(midi, layer), err);
        }
        this.loaded++;
        this.onProgress?.(this.loaded, this.total);
      }));
    }
    console.info(`[ses] ${this.samples.size}/${this.total} piyano kaydı yüklendi`);
  }

  /** Sentez yedeği (doğrulama betiği de kullanır) */
  _buffer(midi) { return synthBuffer(this.ensureContext(), midi, this.cache); }

  /** Kayıt dosyasının yolu (doğrulama için) */
  fileOf(midi, layer) { return fileOf(midi, layer); }

  /** En yakın kayıt notası */
  _nearestSample(midi) {
    const k = Math.round((midi - 21) / 3);
    return 21 + 3 * Math.min(29, Math.max(0, k));
  }

  /** Vuruş gücüne göre iki komşu katman ve karışım oranları */
  _layersFor(vel) {
    if (vel <= LAYER_VEL[0]) return [[0, 1]];
    if (vel >= LAYER_VEL[3]) return [[3, 1]];
    let i = 0;
    while (vel > LAYER_VEL[i + 1]) i++;
    const t = (vel - LAYER_VEL[i]) / (LAYER_VEL[i + 1] - LAYER_VEL[i]);
    return [[i, 1 - t], [i + 1, t]];
  }

  /**
   * Notayı çal.
   * @param {number} midi
   * @param {number} when    ctx zamanı
   * @param {number} vel     0..1
   * @param {number} [dur]   tuşun basılı kalacağı süre (s); verilirse o süre sonra bırakılır
   */
  play(midi, when = this.now(), vel = 0.8, dur = null) {
    const ctx = this.ensureContext();
    const base = this._nearestSample(midi);
    const rate = Math.pow(2, (midi - base) / 12);
    const gain = ctx.createGain();
    // Katman zaten tınıyı taşır; ses yüksekliği vuruşla ölçülü değişir
    gain.gain.setValueAtTime(0.35 + 0.65 * vel, when);
    gain.connect(this.master);

    const sources = [];
    for (const [li, w] of this._layersFor(vel)) {
      if (w < 0.05) continue;
      let buf = this.samples.get(`${base}:${LAYERS[li]}`);
      // istenen katman henüz yüklenmediyse yüklenmiş başka bir katman
      if (!buf) for (const L of [8, 12, 4, 16]) { buf = this.samples.get(`${base}:${L}`); if (buf) break; }
      if (!buf) continue;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;
      const g = ctx.createGain(); g.gain.value = w;
      src.connect(g); g.connect(gain);
      src.start(when, this.onset.get(buf) || 0);   // MP3 kodlayıcı gecikmesini atla
      sources.push(src);
      if (!this._layersFor(vel).some(([, ww]) => ww > 0) || sources.length >= 2) break;
    }
    if (!sources.length) {
      // yedek: sentez
      const src = ctx.createBufferSource();
      src.buffer = this._buffer(midi);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1500 + 7000 * vel * vel;
      src.connect(lp); lp.connect(gain);
      src.start(when);
      sources.push(src);
    }
    const longest = Math.max(...sources.map((s) => s.buffer.duration / s.playbackRate.value));
    for (const s of sources) s.stop(when + longest + 0.05);

    // Aynı nota yeniden çalınırsa eskisi hızla söner (tel yeniden vurulur)
    const prev = this.held.get(midi);
    if (prev) this._damp(prev, when, 0.08);
    const rec = { src: sources[0], sources, gain, down: true, when };
    this.held.set(midi, rec);
    this.voices.add(rec);
    sources[0].onended = () => this.voices.delete(rec);
    if (dur != null) this.release(midi, when + dur, rec);
    return rec;
  }

  /** Birkaç notayı aynı anda çal (akor / iki el) */
  playNotes(midis, when = this.now(), vel = 0.8, dur = null) {
    midis.forEach((m, i) => this.play(m, when + i * 0.006, vel * (0.96 + 0.04 * ((i * 7) % 3) / 2), dur));
  }

  /** Tuşu bırak — pedal basılı değilse sönümleyici iner */
  release(midi, when = this.now(), rec = this.held.get(midi)) {
    if (!rec) return;
    rec.down = false;
    if (!this.sustain) this._damp(rec, when, RELEASE_TAIL);
  }

  _damp(rec, when, tail) {
    try {
      const g = rec.gain.gain;
      g.cancelScheduledValues(when);
      g.setTargetAtTime(0.0001, when, tail / 4);
      for (const s of rec.sources || [rec.src]) s.stop(when + tail * 2 + 0.05);
    } catch { /* zaten bitti */ }
  }

  /** Hepsini sustur: çalanlar kısa sürede söner, zamanlanmışlar hiç çalmaz (sarma/durdurma) */
  stopAll(tail = 0.06) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const rec of this.voices) {
      try {
        if (rec.when > now) for (const s of rec.sources || [rec.src]) s.stop(now);
        else this._damp(rec, now, tail);
      } catch { /* zaten durmuş */ }
    }
    this.voices.clear();
    this.held.clear();
  }

  /** Yalnızca henüz başlamamış (ileriye zamanlanmış) sesleri iptal et */
  cancelFuture() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const rec of this.voices) {
      if (rec.when > now) {
        try { for (const s of rec.sources || [rec.src]) s.stop(now); } catch { /* */ }
        this.voices.delete(rec);
        for (const [m, r] of this.held) if (r === rec) this.held.delete(m);
      }
    }
  }

  /** Sürdürme pedalı: bırakıldığında basılı olmayan tüm notalar söner */
  setSustain(on, when = this.now()) {
    this.sustain = on;
    if (on) return;
    for (const [midi, rec] of this.held) if (!rec.down) { this._damp(rec, when, 0.25); this.held.delete(midi); }
  }
}

export { SAMPLE_MIDIS, LAYERS };
export const audio = new PianoAudio();
