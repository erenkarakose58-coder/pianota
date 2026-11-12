// ── Şov görünümü ──────────────────────────────────────────────────────────
// Karanlık sahne, üstten (çalana doğru hafif eğik) bakan ortografik kamera,
// Karakter 3D'deki gerçek piyano: tuşlar, ahşap tuş yatağı, ön çıta, yan
// yanaklar; ışık ve ellerin gölgesi tuşlara düşer. Notalar
// yukarıdan düşer, klavyenin arka kenarındaki ışık çizgisine değince tuş
// notanın renginde aydınlanır, çizgi parlar, kıvılcımlar saçılır. Neon havası
// UnrealBloomPass'tan gelir: yalnızca eşik üstü parlaklık (bloklar, çizgi,
// kıvılcımlar, basılı tuşlar) ışır; beyaz tuşlar eşiğin altında kalır.
//
// Zaman TEK kaynaktan gelir: Player.songBeat(). Ses ve görüntü aynı saati okur.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createPiano } from '../piano.js';
import { keyX, SPEC, KEY_MIN_X, KEY_MAX_X, KEYBOARD_WIDTH } from '../../core/keys.js';
import { MIDI_MIN, MIDI_MAX } from '../../core/tuning.js';
import { buildTimeline } from '../../core/timeline.js';
import { NoteRain } from './note-rain.js';
import { Sparks } from './sparks.js';
import { GlowLine } from './glow-line.js';
import { NoteLabels } from './labels.js';
import { loadCharacter } from '../character.js';
import { RiggedPerformer } from '../performer-piano.js';

// Renkler — gümüş tema: bloklar çizgiye yaklaştıkça parlak gümüşten (neredeyse beyaz)
// koyu kalay grisine; çizgi, parıltı tozu ve basılan tuş soğuk gümüş-beyaz.
// (İlk sürüm referans videodaki gibi pembe-mordu; kullanıcı gümüş istedi.)
// El ayrımı renkle yapılmaz.
export const SHOW_COLORS = {
  ramp: [new THREE.Color('#f4f6fa'), new THREE.Color('#c9cfd8'), new THREE.Color('#9aa3b0'), new THREE.Color('#6c7480')],
  line: new THREE.Color('#aab6c8'),
  flash: new THREE.Color('#f2f5fa'),
  keyLit: new THREE.Color('#d6dde8'),
  dust: new THREE.Color('#e2e8f0'),
  bg: new THREE.Color('#221e1b'),   // sıcak abanoz (arayüzle aynı aile); simsiyahtan aydınlık, gümüş çubuklar net
};

const LINE_Z = -SPEC.whiteLen - 0.002;   // klavyenin arka kenarı
const WINDOW_SEC = 4.0;                  // ekranda görünen gelecek: çubuk tuşa 4 s kala belirir (hazırlanma payı)
// Kadraj: 88 tuşun tamamı görünür; ışık çizgisi ekranın ortasında, altında eller
// için siyah boşluk (16:9'da tuşlar yüksekliğin ~%21'i — referans videoya yakın).
// Kamera eğimi: tam tepeden değil, çalanın tarafına bu kadar yatık → tuşların
// önü, kalınlığı ve siyah tuşların yanı görünür (ortografik: çubuk genişliği bozulmaz)
const TILT = 24 * Math.PI / 180;
const LINE_FRAC = 0.62;                  // çizginin ekran tepesinden oranı (düşme alanı büyük, çubuklar uzaktan gelir)
const BELOW_MIN = 0.03, BELOW_MAX = 0.17; // çizginin altında tuş boyuna ek pay (m): en az küçük boşluk, en çok eller ve ön kollar
const MIN_KEY_PX = 13;                   // dar ekranda beyaz tuş bundan dar olmasın: parçanın aralığına yakınlaşılır

export class ShowView {
  /**
   * @param {HTMLElement} container
   * @param {{songBeat:()=>number|null, beatSec:()=>number}} clock çalar
   */
  constructor(container, clock) {
    this.container = container;
    this.clock = clock;
    this.initialized = false;
    this.timeline = null;
    this._ptr = 0;            // sıradaki başlamamış nota
    this._active = [];        // çalan notalar {n, endBeat}
    this._prevBeat = null;
    this._manual = [];        // serbest çalış: {midi, hand, until}
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.realistic = false;   // false: düz, tam tepeden (ilk görünüm) · true: eğik, ahşap çerçeve, gölge
    this._span = null;        // parçanın kullandığı tuş aralığı {lo, hi} (piyano yerel x)
    this._fixed = [];         // kalıcı tuş işaretleri (kursun tanışma adımları)
  }

  /** Görünüm: düz (tepeden, yalnız tuşlar) ya da gerçekçi (eğik kamera, ahşap, gölgeli ışık) */
  setRealistic(on) {
    this.realistic = !!on;
    if (!this.initialized) return;
    const r = this.realistic;
    const FRAME = new Set(['bed', 'slip', 'cheek']);
    // yalnız piyanonun kendi parçaları (aynı grupta duran efektlere dokunulmaz)
    for (const c of this._body) c.visible = c === this.piano.keysGroup || (r && FRAME.has(c.name));
    // Düz: önden-üstten tek yumuşak ışık (ilk sürüm). Gerçekçi: tepeden-arkadan gölgeli
    // güçlü ana ışık + dolgu; tuşlar parlak beyaz, siyahlar derin kalsın (soluk durmasın)
    this.ambient.color.set(r ? 0xffffff : 0xd8d6ee);
    this.ambient.intensity = r ? 0.5 : 0.72;
    this.hemi.intensity = r ? 0.3 : 0;
    this.keyLight.intensity = r ? 1.6 : 0.85;
    this.keyLight.castShadow = r;
    this.fillLight.intensity = r ? 0.35 : 0;
    this._frame();
  }

  init() {
    if (this.initialized) return;
    this.initialized = true;
    const w = this.container.clientWidth || 960, h = this.container.clientHeight || 540;

    this.scene = new THREE.Scene();
    // Fon: sıcak abanoz geçişi (simsiyah yorucuydu); tuşların arkası biraz daha açık
    this.scene.background = (() => {
      const c = document.createElement('canvas'); c.width = 2; c.height = 256;
      const g = c.getContext('2d').createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#2c2723'); g.addColorStop(0.6, '#221e1b'); g.addColorStop(1, '#2e2925');
      const ctx = c.getContext('2d'); ctx.fillStyle = g; ctx.fillRect(0, 0, 2, 256);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    this.camera.up.set(0, 0, -1);           // ekranın yukarısı = klavyeden uzak

    // Işık (Karakter 3D'deki stüdyo düzeni, karanlık sahneye göre): tepeden-arkadan
    // gölgeli ana ışık (ellerin gölgesi tuşlara düşer, gövdeninki düşmez), çalan
    // tarafından yumuşak dolgu (tuşların önü). Beyaz tuşlar bloom eşiğinin altında kalır.
    this.ambient = new THREE.AmbientLight(0xffffff, 0.42);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x3a2e24, 0.3);
    this.scene.add(this.ambient, this.hemi);
    this.keyLight = new THREE.DirectionalLight(0xfff4e4, 1.55);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 1024);
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.002;
    this.keyLight.shadow.radius = 3;
    this.scene.add(this.keyLight, this.keyLight.target);
    this.fillLight = new THREE.DirectionalLight(0xdce6ff, 0.35);
    this.scene.add(this.fillLight, this.fillLight.target);

    this.piano = createPiano({ floorDrop: 0.74 });
    this.piano.glowStrength = 0.45;          // basılı tuş eşiği aşsın → ışısın
    // Üst gövde (isim tahtası, kasa, nota sehpası) düşme alanını kapatır: şovda tuşlar
    // ve onları çerçeveleyen ahşap (tuş yatağı, ön çıta, yan yanaklar) kalır
    this.scene.add(this.piano.group);
    this._body = [...this.piano.group.children];   // gövde parçaları (efektler eklenmeden önce)

    // Efektler piyanonun YEREL uzayında: karakter yüklenince piyano onun oturuşuna
    // taşınır, efektler de birlikte gider
    const stage = this.piano.group;
    this._buildOctaveLines(stage);
    this.rain = new NoteRain(stage, { lineZ: LINE_Z, ramp: SHOW_COLORS.ramp });
    this.rain.setTimeline(this.timeline);   // şarkı init'ten önce seçilmiş olabilir
    this.sparks = new Sparks(stage);
    this.sparks.enabled = !this.reducedMotion;
    this.labels = new NoteLabels(stage);
    this.labels.setFixed(this._fixed);
    this.line = new GlowLine(stage, {
      x0: KEY_MIN_X - 0.01, x1: KEY_MAX_X + 0.01, lineZ: LINE_Z, keyLen: SPEC.whiteLen,
      color: SHOW_COLORS.line, flashColor: SHOW_COLORS.flash,
    });

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.42, 0.2, 0.92);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.time = new THREE.Clock();
    this._resize();
    new ResizeObserver(() => this._resize()).observe(this.container);
    this.setRealistic(this.realistic);   // ışık, çerçeve ve kadraj seçili görünüme göre
    this._loop();
    this._loadHands();
  }

  /**
   * Elleri getir: karakter piyanoya oturur, kamera üstten baktığı için kadrajda
   * yalnızca eller ve ön kollar görünür (gövde kadrajın altında kalır).
   */
  async _loadHands() {
    const character = await loadCharacter();
    if (!character?.hasFingers) return;
    try {
      const perf = new RiggedPerformer(this.scene, character);
      perf.attachPiano(this.piano);         // piyano (ve efektler) karakterin önüne taşınır
      if (perf.bench) perf.bench.visible = false;
      // Kamera ellere bakar; baş kadrajın alt kenarına girmesin diye şovda gizlenir
      this._head = character.bones.Neck || character.bones.Head || null;   // boyun da: kesik görünmesin
      this.performer = perf;
      this._frame();
    } catch (err) {
      console.error('[şov] eller kurulamadı', err);
    }
  }

  /** Oktav çizgileri: her Do'nun sol kenarında ince, düşme alanı boyunca */
  _buildOctaveLines(parent) {
    const pts = [];
    for (let m = MIDI_MIN; m <= MIDI_MAX; m++) {
      const pc = m % 12;
      if (pc !== 0) continue;
      const x = keyX(m) - SPEC.whiteW / 2;
      pts.push(x, 0.02, LINE_Z, x, 0.02, LINE_Z - 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    parent.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x423a34 })));
  }

  _resize() {
    if (!this.initialized) return;
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this._frame(w, h);
  }

  /** Parçanın (ve kalıcı işaretlerin) kullandığı tuş aralığı: dar ekranda kadraj buna göre yakınlaşır */
  _measureSpan() {
    const xs = [...(this.timeline?.notes || []), ...this._fixed].map((n) => keyX(n.midi));
    this._span = xs.length ? { lo: Math.min(...xs), hi: Math.max(...xs) } : null;
  }

  /** Kamerayı kadraja oturt: kap hangi boyutta olursa olsun tuşlar ve düşme alanı sığar */
  _frame(w = this.container.clientWidth, h = this.container.clientHeight) {
    if (!this.initialized || !w || !h) return;
    const r = this.realistic;
    const tilt = r ? TILT : 0;
    // Yatay: geniş ekranda 88 tuşun TAMAMI ve yan yanakların bir kısmı. Dar ekranda tuşlar
    // okunmaz olacağından parçanın kullandığı aralığa yakınlaşılır: beyaz tuş en az
    // MIN_KEY_PX piksel olur, ama parçanın bütün notaları her zaman kadrajda kalır.
    const full = KEYBOARD_WIDTH + (r ? 0.06 : 0.02);
    let W = full, cx = (KEY_MIN_X + KEY_MAX_X) / 2;
    const span = this._span;
    if (span && w / (full / SPEC.whiteW) < MIN_KEY_PX) {
      const comfy = (w / MIN_KEY_PX) * SPEC.whiteW;
      const need = span.hi - span.lo + 6 * SPEC.whiteW;      // iki yanda üçer tuş pay
      W = Math.min(full, Math.max(comfy, need));
      cx = Math.min(KEY_MAX_X + 0.01 - W / 2, Math.max(KEY_MIN_X - 0.01 + W / 2, (span.lo + span.hi) / 2));
    }
    const H = W * (h / w);
    // Eğik bakışta tuş düzlemindeki L uzunluğu ekranda L·cos(TILT) görünür
    const k = 1 / Math.cos(tilt);
    // Dikey: ışık çizgisi yüksekliğin LINE_FRAC'inde. Çizginin altında tuşlar ve eller durur:
    // basık kadrajda çizgi yukarı alınır ki tuşların tamamı görünsün; uzun (dikey) kadrajda
    // aşağı alınır ki altta yalnız eller ve ön kollar kalsın, fazlası düşme alanına gitsin
    const below = Math.min((SPEC.whiteLen + BELOW_MAX) / k, Math.max((SPEC.whiteLen + BELOW_MIN) / k, (1 - LINE_FRAC) * H));
    const lineFrac = Math.max(0.2, 1 - below / H);
    const zTop = LINE_Z - H * lineFrac * k;
    const zc = zTop + (H / 2) * k;
    const cam = this.camera;
    cam.left = -W / 2; cam.right = W / 2; cam.top = H / 2; cam.bottom = -H / 2;
    // Kamera piyanonun yerel uzayında kurulur, dünyaya çevrilir
    const g = this.piano.group;
    g.updateWorldMatrix(true, false);
    const L = (x, y, z) => g.localToWorld(new THREE.Vector3(x, y, z));
    cam.position.copy(L(cx, 3 * Math.cos(tilt), zc + 3 * Math.sin(tilt)));
    cam.up.set(0, 0, -1).transformDirection(g.matrixWorld);
    cam.lookAt(L(cx, 0, zc));
    cam.updateProjectionMatrix();
    // Işıklar da piyanoya göre: ana ışık tepeden, hafif sağdan ve piyano tarafından
    // (düz görünümde önden-üstten: tuşların ön kenarları ve siyah tuş yanları seçilsin)
    this.keyLight.position.copy(r ? L(cx + 0.5, 2.2, -0.9) : L(cx, 3, 1.6));
    this.keyLight.target.position.copy(L(cx, 0, -0.05));
    const sc = this.keyLight.shadow.camera;
    sc.left = -0.8; sc.right = 0.8; sc.top = 0.55; sc.bottom = -0.55; sc.near = 0.5; sc.far = 5;
    sc.updateProjectionMatrix();
    this.fillLight.position.copy(L(cx - 0.4, 1.2, 1.6));
    this.fillLight.target.position.copy(L(cx, 0, -0.05));
    this.viewW = W;
    // Düşme alanı: çizgiden ekranın tepesine; bloklar bunu WINDOW_SEC'de geçer
    const rainLen = LINE_Z - zTop;
    this.rain.speed = Math.max(0.05, rainLen / WINDOW_SEC);
    this.rain.setRainLength(rainLen);
    this.sparks.material.uniforms.uScale.value = (w / W) * 0.0042 * Math.min(window.devicePixelRatio, 2);
  }

  /** Çalınacak şarkıyı değiştir */
  setSong(song) {
    this.timeline = song ? buildTimeline(song) : null;
    this.rain?.setTimeline(this.timeline);
    this._resetPlayback();
    this._measureSpan();
    this._frame();
  }

  _resetPlayback() {
    this.performer?.releaseAll();
    for (const a of this._active) this.piano?.release(a.n.midi);
    this._active = [];
    this._ptr = 0;
    this._prevBeat = null;
  }

  /** Belirli tuşları kalıcı işaretle (kursun tanışma adımları); boş dizi kaldırır */
  showKeys(list) {
    this._fixed = list || [];
    this.labels?.setFixed(this._fixed);
    this._measureSpan();
    this._frame();
  }

  /** Serbest çalış (klavyeye tıklama): bir adımı hemen göster */
  flash(ev, holdSec = 0.5) {
    if (!this.initialized || !ev) return;
    const until = performance.now() / 1000 + holdSec;
    this.performer?.playStep(ev, holdSec);
    for (const n of ev.notes) {
      this._hit(n.midi, n.hand, 0.85);
      this._manual.push({ midi: n.midi, hand: n.hand, until });
    }
  }

  _hit(midi, hand, v) {
    this.piano.press(midi, v, SHOW_COLORS.keyLit);
    const x = keyX(midi);
    this.line.hit(x, 0.7 + 0.5 * v);
    this.sparks.emit(x, LINE_Z, SHOW_COLORS.dust, Math.round(40 + 40 * v), v);
  }

  /** Şarkı saatine göre başlayan/biten notaları işle */
  _advance(nowBeat) {
    const tl = this.timeline;
    if (!tl) return;
    if (nowBeat == null) { if (this._prevBeat != null) this._resetPlayback(); return; }
    // Geri sıçrama (döngü / baştan) → işaretçiyi yeniden kur
    if (this._prevBeat != null && nowBeat < this._prevBeat - 1e-6) this._resetPlayback();
    if (this._prevBeat == null) {
      this._ptr = 0;
      while (this._ptr < tl.notes.length && tl.notes[this._ptr].t < nowBeat - 0.05) this._ptr++;
    }
    // Biten notalar
    for (let i = this._active.length - 1; i >= 0; i--) {
      if (this._active[i].endBeat <= nowBeat) {
        this.piano.release(this._active[i].n.midi);
        this._active.splice(i, 1);
      }
    }
    // Başlayan notalar (sekme uykudan dönünce yığılmasın: çok gerideyse atla)
    const started = [];
    while (this._ptr < tl.notes.length && tl.notes[this._ptr].t <= nowBeat) {
      const n = tl.notes[this._ptr++];
      if (nowBeat - n.t > 0.5) continue;
      started.push(n);
      this._active.push({ n, endBeat: n.t + n.dur * 0.94 });
    }
    if (started.length) {
      // Eller önce basar (tuşu kendi rengiyle), sonra şov ışığı tuşu kendi rengine boyar
      if (this.performer) {
        const R = started.filter((n) => n.hand === 'R'), L = started.filter((n) => n.hand === 'L');
        this.performer.playStep({
          right: R.map((n) => n.midi), left: L.map((n) => n.midi),
          fingersR: R.map((n) => n.finger), fingersL: L.map((n) => n.finger),
          holdR: Math.max(0, ...R.map((n) => n.dur)), holdL: Math.max(0, ...L.map((n) => n.dur)), d: Math.max(0, ...L.map((n) => n.dur)),
        }, this.clock.beatSec());
      }
      for (const n of started) this._hit(n.midi, n.hand, n.v);
    }
    this._prevBeat = nowBeat;
  }

  _loop() {
    requestAnimationFrame(() => this._loop());
    const dt = Math.min(this.time.getDelta(), 0.05);
    if (!this.container.offsetParent) return;        // sekme gizli: çizme

    const nowBeat = this.clock.songBeat();
    const beatSec = this.clock.beatSec();
    // Dururken notalar olduğu yerde donar; basılı tuşlar bırakılır, yeni vuruş tetiklenmez
    const playing = this.clock.isPlaying ? this.clock.isPlaying() : nowBeat != null;
    if (playing) this._advance(nowBeat);
    else if (this._wasPlaying || this._active.length) this._resetPlayback();
    this._wasPlaying = playing;

    // Basılı notalardan parıltı tozu akmaya devam eder, tuşun üstündeki ışık söner ama kaybolmaz
    for (const a of this._active) {
      const x = keyX(a.n.midi);
      this.line.hold(x, 0.35);
      if (!this.reducedMotion) this.sparks.emit(x, LINE_Z, SHOW_COLORS.dust, Math.random() < dt * 60 ? 2 : 0, 0.4);
    }

    // Serbest çalıştaki tuşları süresi dolunca bırak
    const now = performance.now() / 1000;
    this._manual = this._manual.filter((m) => {
      if (m.until > now) return true;
      if (!this._active.some((a) => a.n.midi === m.midi)) this.piano.release(m.midi);
      return false;
    });

    this.rain.update(nowBeat, beatSec, WINDOW_SEC);
    const tl = this.timeline;
    const upcoming = tl && nowBeat != null ? tl.notes.slice(this._ptr, this._ptr + 64) : [];
    this.labels.update(this.rain.visible, upcoming, this._active.map((a) => a.n), nowBeat, beatSec);
    this.sparks.update(dt);
    this.line.update(dt, this.time.elapsedTime);
    this.piano.update(dt);
    this.performer?.update(dt);
    this._head?.scale.setScalar(1e-3);
    this.composer.render();
  }
}
