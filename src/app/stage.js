// ── Sahne ─────────────────────────────────────────────────────────────────
// Çalınan parçanın göründüğü yer: iki görünüm (Şov: düşen notalar · Karakter 3D:
// üçüncü kişi kamerası) ve yanında nota kâğıdı. İkisi de aynı oturumu izler; görünüm
// değişince parça kaldığı yerden sürer.

import { ShowView } from '../scene/show/show-view.js';
import { ThreeView } from '../scene/three-view.js';
import { SheetMusic } from '../ui/sheet.js';
import { prefs } from '../core/prefs.js';
import { emitter } from '../core/emitter.js';
import { byId, $$ } from './dom.js';

const NARROW = '(max-width: 900px)';   // bu genişliğin altında nota kâğıdı kendiliğinden açılmaz

export function createStage({ session }) {
  const bus = emitter();
  const panel = byId('stage-panel');
  const sheetPanel = byId('sheet-panel');
  const clock = {
    songBeat: () => session.player.songBeat(),
    beatSec: () => session.player.beatSec(),
    isPlaying: () => session.playing,
  };

  const show = new ShowView(byId('show-container'), clock);
  const three = new ThreeView(byId('three-container'));
  const sheet = new SheetMusic(sheetPanel, clock, (measure) => session.player.seekMeasure(measure));
  let view = 'show';

  session.on('song', (song) => { show.setSong(song); sheet.setSong(song); });
  session.on('note', (ev, beatSec) => { if (view === 'three') three.show(ev, beatSec); });
  session.on('rest', () => three.clearHighlight());

  // ── Görünüm: 'show' | 'three' ──
  function setView(name) {
    view = name === 'three' ? 'three' : 'show';
    panel.dataset.view = view;
    if (view === 'show') show.init(); else three.init();
    bus.emit('view', view);
  }

  // Karakter 3D kamera ön ayarları
  for (const btn of $$('.view-tab', panel)) {
    btn.addEventListener('click', () => {
      for (const b of $$('.view-tab', panel)) b.classList.toggle('active', b === btn);
      three.setView(btn.dataset.view);
    });
  }

  // ── Nota kâğıdı: geniş ekranda açık başlar, dar ekranda kapalı; seçim hatırlanır ──
  const sheetDefault = () => !window.matchMedia(NARROW).matches;
  function setSheet(on, remember = true) {
    sheetPanel.classList.toggle('hidden', !on);
    if (remember) prefs.setFlag('sheet', on);
    bus.emit('sheet', on);
  }
  const sheetOn = () => !sheetPanel.classList.contains('hidden');

  // ── Şov görünümü: düz (varsayılan) ↔ gerçekçi piyano ──
  function setRealistic(on) {
    show.setRealistic(on);
    prefs.setFlag('showRealistic', on);
    bus.emit('realistic', on);
  }

  // ── Tam ekran: tarayıcı destekliyorsa gerçek tam ekran, yoksa (iPhone) sayfayı kaplar ──
  const isFull = () => document.fullscreenElement === panel || document.body.classList.contains('immersive');
  function setFull(on) {
    if (panel.requestFullscreen && document.fullscreenEnabled) {
      if (on && !document.fullscreenElement) panel.requestFullscreen().catch(() => document.body.classList.add('immersive'));
      else if (!on && document.fullscreenElement) document.exitFullscreen();
    } else {
      document.body.classList.toggle('immersive', on);
    }
    if (!on) document.body.classList.remove('immersive');
    queueMicrotask(() => bus.emit('full', isFull()));
  }
  document.addEventListener('fullscreenchange', () => bus.emit('full', isFull()));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('immersive')) setFull(false);
  });

  return {
    on: bus.on,
    panel, show, three, sheet,
    get view() { return view; },
    setView,
    get sheetOn() { return sheetOn(); },
    setSheet,
    get realistic() { return show.realistic; },
    setRealistic,
    get full() { return isFull(); },
    setFull,
    /** Kayıtlı tercihleri uygula (açılışta bir kez) */
    restore() {
      setSheet(prefs.flag('sheet', sheetDefault()), false);
      show.setRealistic(prefs.flag('showRealistic', false));
      bus.emit('realistic', show.realistic);
    },
  };
}
