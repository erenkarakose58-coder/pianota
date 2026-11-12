// ── Çalma oturumu ─────────────────────────────────────────────────────────
// Uygulamada TEK çalar ve TEK yüklü şarkı vardır. Şarkıyı kim yüklerse yüklesin
// (Dersler listesi, şarkı seçici, kurs) buradan geçer; arayüz parçaları durumu
// kendileri tutmaz, bu oturumun olaylarını dinler:
//   song(şarkı)      yeni şarkı yüklendi
//   playing(bool)    çalıyor / duraklatıldı
//   rest()           başa sarıldı ya da parça bitti (basılı tuşlar, vurgular silinsin)
//   note(ev, s)      bir adım çalındı (ev: core/steps.js resolveNote, s: vuruş saniyesi)
//   looped()         döngüde bir tam tekrar bitti
//   speed(v) · loop(bool) · range({start, end, count})

import { audio } from '../core/audio.js';
import { Player } from '../core/player.js';
import { emitter } from '../core/emitter.js';

export const SPEED_MIN = 0.25;
export const SPEED_MAX = 1.5;

export function createSession() {
  const bus = emitter();
  let song = null;

  const player = new Player({
    onNote: (ev, measure, beatSec) => bus.emit('note', ev, beatSec),
    onEnd: () => { bus.emit('playing', false); bus.emit('rest'); },
  });
  player.onLoop = () => bus.emit('looped');

  const range = () => ({ start: player.rangeStart, end: player.rangeEnd, count: player.measureCount });

  const api = {
    player,
    on: bus.on,
    get song() { return song; },
    get playing() { return player.playing; },
    get speed() { return player.speed; },
    get loop() { return player.loop; },
    range,

    /** Şarkıyı yükle (çalmaz). `speed` verilmezse o anki hız korunur. */
    load(next, { speed = null, loop = false } = {}) {
      api.stop();
      song = next;
      player.load(next);
      player.loop = !!loop;
      bus.emit('song', next);
      bus.emit('loop', player.loop);
      bus.emit('range', range());
      if (speed != null) api.setSpeed(speed);
    },

    play() {
      if (!song || player.playing) return;
      audio.ensureContext();          // çağıran bir tıklama: ses burada açılır
      player.play();
      bus.emit('playing', true);
    },
    pause() {
      if (!player.playing) return;
      player.pause();
      bus.emit('playing', false);
    },
    toggle() { if (player.playing) api.pause(); else api.play(); },
    /** Durdur ve başa sar */
    stop() {
      const was = player.playing;
      player.stop();
      if (was) bus.emit('playing', false);
      bus.emit('rest');
    },
    restart() { api.stop(); api.play(); },

    setSpeed(v) {
      v = Math.min(SPEED_MAX, Math.max(SPEED_MIN, Math.round(v * 100) / 100));
      player.setSpeed(v);
      bus.emit('speed', v);
    },
    setLoop(on) {
      player.loop = !!on;
      bus.emit('loop', player.loop);
    },
    /** Yalnız bu ölçüleri çal (1 tabanlı, uçlar dahil); çalıyorsa yeni aralığın başından sürer */
    setRange(a, b) {
      if (!song) return;
      const was = player.playing;
      player.pause();
      player.setRange(Math.min(a, b), Math.max(a, b));
      bus.emit('range', range());
      bus.emit('rest');
      if (was) player.play();
    },
  };
  return api;
}
