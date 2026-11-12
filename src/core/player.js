// ── Çalma motoru ──────────────────────────────────────────────────────────
// Şarkıyı vuruş tabanlı zamanlamayla çalar: hız çarpanı, döngü, ÖLÇÜ ARALIĞI
// ve İSTENEN ANA ATLAMA (geri/ileri sarma) desteklenir.
//
// Konum tek bir değerle tutulur: şarkı vuruşu. Çalarken ses saatinden hesaplanır
// (`songBeat()`), dururken donmuş konum döner — böylece duraklatınca düşen
// notalar ve nota kâğıdı olduğu yerde kalır, sararken de yeni yere gelir.
//
// Her notada onNote geri çağrısı tetiklenir (görsel vurgulama için).

import { audio } from './audio.js';
import { resolveNote } from './steps.js';

const LOOKAHEAD = 0.15;  // saniye: bu kadar ilerisi önceden zamanlanır
const START_DELAY = 0.08;

export class Player {
  constructor({ onNote, onProgress, onEnd } = {}) {
    this.onNote = onNote;
    this.onProgress = onProgress;
    this.onEnd = onEnd;
    this.song = null;
    this.speed = 1;
    this.loop = false;
    this.accomp = true;   // eşlik (öğretmen partisi, adımdaki `a`) çalınsın mı
    this.playing = false;
    this._timer = null;
    this._noteIndex = 0;
    this._nextTime = 0;
    this._startIdx = 0;
    this._endIdx = 0;     // dahil değil (exclusive)
    this._marks = [];
    this._pos = null;     // dururken konum (vuruş)
    this._gen = 0;        // sarınca eski zamanlanmış görsel olaylar düşsün
  }

  load(song) {
    this.stop();
    this.song = song;
    this._computeMeasures();
    this.setRange(1, this.measureCount);
  }

  /** Her notanın başladığı vuruş ve ölçü */
  _computeMeasures() {
    const per = this.song.beatsPerMeasure || 4;
    this.beatsPerMeasure = per;
    this._noteMeasure = [];
    this._noteBeat = [];
    let beats = 0;
    for (const note of this.song.notes) {
      this._noteBeat.push(beats);
      this._noteMeasure.push(Math.floor(beats / per + 1e-9) + 1); // 1 tabanlı
      beats += note.d;
    }
    this._noteBeat.push(beats);   // son: şarkının bitişi
    this.totalBeats = beats;
    this.measureCount = Math.max(1, Math.ceil(beats / per - 1e-9));
  }

  /** Çalınacak ölçü aralığını ayarla (1 tabanlı, uçlar dahil) */
  setRange(startMeasure, endMeasure) {
    startMeasure = Math.max(1, Math.min(startMeasure, this.measureCount));
    endMeasure = Math.max(startMeasure, Math.min(endMeasure, this.measureCount));
    this.rangeStart = startMeasure;
    this.rangeEnd = endMeasure;
    this._startIdx = this._noteMeasure.findIndex((m) => m >= startMeasure);
    if (this._startIdx === -1) this._startIdx = 0;
    const after = this._noteMeasure.findIndex((m) => m > endMeasure);
    this._endIdx = after === -1 ? this.song.notes.length : after;
    this._noteIndex = this._startIdx;
    this._pos = this.rangeStartBeat;
  }

  get rangeStartBeat() { return this._noteBeat[this._startIdx]; }
  get rangeEndBeat() { return this._noteBeat[this._endIdx]; }
  get rangeBeats() { return this.rangeEndBeat - this.rangeStartBeat; }

  /** Bir vuruşun şu anki saniyesi */
  beatSec() { return this.song ? 60 / (this.song.bpm * this.speed) : 0.5; }

  /** Konumdan başlayan ilk notanın sırası */
  _indexAtBeat(beat) {
    for (let i = this._startIdx; i < this._endIdx; i++) {
      if (this._noteBeat[i] >= beat - 1e-6) return i;
    }
    return this._endIdx;
  }

  /** Verilen vuruştan itibaren zamanlamayı yeniden kur (çalarken) */
  _scheduleFrom(beat) {
    this._gen++;
    this._marks = [];
    const i = this._indexAtBeat(beat);
    this._noteIndex = i;
    const t0 = audio.now() + START_DELAY;
    this._marks.push({ when: t0, beat, beatSec: this.beatSec() });
    this._nextTime = t0 + (this._noteBeat[i] - beat) * this.beatSec();
  }

  play() {
    if (!this.song || this.playing) return;
    this.playing = true;
    let beat = this._pos ?? this.rangeStartBeat;
    if (beat < this.rangeStartBeat || beat >= this.rangeEndBeat - 1e-6) beat = this.rangeStartBeat;
    this._scheduleFrom(beat);
    this._tick();
    // 25 ms'de bir ileriye bak, gerekli notaları zamanla (lookahead scheduler)
    this._timer = setInterval(() => this._tick(), 25);
  }

  _tick() {
    const beatSec = this.beatSec();
    while (this.playing && this._nextTime < audio.now() + LOOKAHEAD) {
      if (this._noteIndex >= this._endIdx) {
        if (this.loop) {
          // Döngü: sonraki turun ilk notası da diğerleri gibi önceden zamanlanır;
          // beklenirse her tur başında nota bir zamanlayıcı adımı (25 ms) gecikirdi
          this._noteIndex = this._startIdx;
          this.onLoop?.();          // bir tam tekrar bitti (kursta çalışma puanı)
        } else {
          // Son notanın süresi dolmadan bitirme: kuyruğun çalmasına izin ver
          if (this._nextTime > audio.now()) return;
          this.stop(false);
          if (this.onEnd) this.onEnd();
          return;
        }
      }
      const note = this.song.notes[this._noteIndex];
      const when = this._nextTime;
      // Şarkı saati için iz: bu vuruş, ses saatinde şu anda çalınacak
      this._marks.push({ when, beat: this._noteBeat[this._noteIndex], beatSec });
      if (this._marks.length > 64) this._marks.splice(0, this._marks.length - 64);
      const ev = resolveNote(note);
      // Eşlik: yalnız ses — düşen çubuk, el ve nota kâğıdı öğrencinin partisini gösterir
      if (note.a && this.accomp) {
        for (const [midi, hold] of note.a) audio.playNotes([midi], when, note.va ?? 0.5, Math.max(0.08, hold * beatSec * 0.95));
      }
      if (ev) {
        // Ses ve görünüm AYNI olaydan çıkar: tuşun basılı kalma süresi her ikisinde de aynı.
        const holdSec = (beats) => Math.max(0.08, beats * beatSec * 0.92);
        // Pedal (`sus`) yalnız sesi uzatır: tuş bırakılsa da tel çınlamaya devam eder
        if (ev.right.length) audio.playNotes(ev.right, when, ev.v, holdSec(Math.max(ev.holdR, ev.sus)));
        if (ev.left.length) audio.playNotes(ev.left, when, ev.v * 0.95, holdSec(Math.max(ev.holdL, ev.sus)));

        const measure = this._noteMeasure[this._noteIndex];
        const gen = this._gen;
        const delay = Math.max(0, (when - audio.now()) * 1000);
        setTimeout(() => {
          if (this.playing && gen === this._gen && this.onNote) this.onNote(ev, measure, beatSec);
        }, delay);
      }
      this._nextTime += note.d * beatSec;
      this._noteIndex++;
    }
  }

  /**
   * Şu anki şarkı konumu (vuruş). Çalarken ses saatinden hesaplanır; dururken
   * donmuş konum döner. Şarkı yoksa null.
   */
  songBeat() {
    if (!this.song) return null;
    if (!this.playing) return this._pos;
    if (!this._marks.length) return this._pos;
    const now = audio.now();
    let m = this._marks[0];
    for (const x of this._marks) if (x.when <= now) m = x;
    return m.beat + (now - m.when) / m.beatSec;
  }

  /** Aralık içindeki ilerleme 0..1 */
  progress() {
    const b = this.songBeat();
    if (b == null || !this.rangeBeats) return 0;
    return Math.min(1, Math.max(0, (b - this.rangeStartBeat) / this.rangeBeats));
  }

  /** İstenen vuruşa atla (çalarken de dururken de) */
  seek(beat) {
    if (!this.song) return;
    beat = Math.min(Math.max(beat, this.rangeStartBeat), this.rangeEndBeat - 1e-3);
    audio.stopAll();
    if (this.playing) this._scheduleFrom(beat);
    else { this._pos = beat; this._noteIndex = this._indexAtBeat(beat); this._gen++; }
    if (this.onProgress) this.onProgress(this.progress());
  }

  /** Ölçü kadar geri/ileri (−1 / +1). Geri giderken ölçünün ortasındaysa önce başına döner. */
  stepMeasure(dir) {
    const b = this.songBeat() ?? this.rangeStartBeat;
    const per = this.beatsPerMeasure;
    const cur = Math.floor(b / per + 1e-9);
    let target;
    if (dir < 0) target = (b - cur * per > per * 0.15 ? cur : cur - 1) * per;
    else target = (cur + 1) * per;
    this.seek(target);
  }

  /** Ölçünün başına atla (1 tabanlı) */
  seekMeasure(measure) { this.seek((measure - 1) * this.beatsPerMeasure); }

  /** @param {boolean} [rewind=true] başa sar */
  stop(rewind = true) {
    this.playing = false;
    this._marks = [];
    this._gen++;
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    if (rewind) audio.stopAll();
    this._noteIndex = this._startIdx || 0;
    this._pos = this.song ? this.rangeStartBeat : null;
    if (this.onProgress) this.onProgress(0);
  }

  pause() {
    if (!this.playing) return;
    this._pos = this.songBeat();
    this.playing = false;
    this._marks = [];
    this._gen++;
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    audio.stopAll();
  }

  /** Hız değişimi çalarken de konumu korur */
  setSpeed(mult) {
    if (this.playing) {
      const b = this.songBeat();
      this.speed = mult;
      // önceden zamanlanmış ama henüz çalmamış notalar eski hızdaydı: onları iptal
      // et, konumdan yeni hızla yeniden kur (çalmakta olan notalar kesilmez)
      audio.cancelFuture();
      this._scheduleFrom(b);
    } else {
      this.speed = mult;
    }
  }
}
