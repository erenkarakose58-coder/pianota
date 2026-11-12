// ── 3D piyano görünümü (Three.js) ─────────────────────────────────────────
// Sahne gerçek ölçektedir (metre): piyano ~1.4 m yüksek, 1.4 m geniş; çalan ~1.70 m.
//
// Sorumluluk dağılımı:
//   piano.js            → piyano modeli, tuş geometrisi ve tuş animasyonu
//   character.js        → rigli model yükleme (yoksa null)
//   performer-piano.js  → karakterin kollarını ve parmaklarını tuşlara göre sürer
//
// Model asenkron yüklenir: sahne hemen açılır, o ana kadar varsayılan konumda bir
// piyano durur. Karakter gelince klibin ölçülmüş düzenine göre piyano yeniden
// kurulur (yükseklik ve uzaklık karakterden gelir, elle girilmez).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { noteLabel } from '../core/tuning.js';
import { createPiano } from './piano.js';
import { loadCharacter } from './character.js';
import { RiggedPerformer } from './performer-piano.js';

// Karakter yüklenmeden önceki varsayılan düzen (karakter +z'ye, piyanoya bakar)
const DEFAULT_LAYOUT = {
  keyTopY: 0.74,
  frontPos: new THREE.Vector3(0, 0.74, 0.34),
  side: new THREE.Vector3(-1, 0, 0),    // çalanın SAĞI
  fwd: new THREE.Vector3(0, 0, 1),
};

// Kamera ön ayarları — piyanonun ön kenarından, ÇALANA GÖRE: [sağ, yukarı, ileri] (metre).
// "ileri" çalanın baktığı yön; negatifi çalanın ARKASIdır. Önden bakmak imkânsız:
// dik piyanonun gövdesi çalanı ve elleri kapatır.
export const VIEWS = {
  full: { pos: [-1.35, 0.85, -1.85], target: [0.0, 0.25, -0.05] },  // sol-arkadan üç çeyrek
  keys: { pos: [-0.45, 0.80, -0.20], target: [0.0, 0.0, 0.0] },     // sol omuz üstünden eller ve tuşlar (kafa kapatmasın)
  side: { pos: [-1.15, 0.30, 0.05], target: [0.0, 0.02, 0.0] },     // soldan, tuş hizasında
};

/** Yumuşak dikey gradyan fon: sıcak koyu stüdyo (arayüzün abanoz zeminiyle aynı aile) */
function backdropTexture() {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const ctx = c.getContext('2d');
  const grd = ctx.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#5c544c');
  grd.addColorStop(0.55, '#463f39');
  grd.addColorStop(1, '#2e2925');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Çalınan notayı sahnede gösteren etiket */
class NoteLabel {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256;
    this.canvas.height = 128;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.texture, transparent: true, depthTest: false,
      sizeAttenuation: false,   // ekranda hep aynı boy: yakın çekimde elleri örtmesin
    }));
    this.sprite.scale.set(0.10, 0.05, 1);
    this.sprite.renderOrder = 10;
    this.sprite.visible = false;
  }

  /** @param {string} title büyük yazı (nota adı ya da akor adı) */
  set(title, subtitle) {
    const ctx = this.canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(43,33,25,0.88)';
    ctx.beginPath();
    ctx.roundRect(8, 16, 240, 96, 16);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6efe3';
    ctx.font = 'bold 46px "Segoe UI", sans-serif';
    ctx.fillText(title, 128, 68);
    ctx.fillStyle = '#d09a58';
    ctx.font = '22px "Segoe UI", sans-serif';
    ctx.fillText(subtitle, 128, 98);
    this.texture.needsUpdate = true;
    this.sprite.visible = true;
  }
}

export class ThreeView {
  constructor(container) {
    this.container = container;
    this.initialized = false;
    this.performer = null;
    this.piano = null;
    this.layout = DEFAULT_LAYOUT;
    this.viewName = 'full';
    this._holds = new Map(); // performer yokken: midi → bırakma zamanı
  }

  init() {
    if (this.initialized) return;
    this.initialized = true;

    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 480;

    this.scene = new THREE.Scene();
    this.scene.background = backdropTexture();
    this.clock = new THREE.Clock();

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.01, 50);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.minDistance = 0.3;
    this.controls.maxDistance = 6;

    this._buildLights();
    this._buildGround();

    // İşaretçiler: çalınan tuşların üstünde parlayan küreler. Bir adımda iki
    // elle en fazla 10 nota çalınabilir.
    const markerMat = new THREE.MeshStandardMaterial({
      color: 0xff5533, emissive: 0xff3300, emissiveIntensity: 2,
    });
    const markerGeo = new THREE.SphereGeometry(0.007, 20, 20);
    this.markers = Array.from({ length: 10 }, () => {
      const m = new THREE.Mesh(markerGeo, markerMat);
      m.visible = false;
      this.scene.add(m);
      return m;
    });

    this.label = new NoteLabel();
    this.scene.add(this.label.sprite);

    // Yakın çekim kamerası: sağ alt köşede, çalınan tuşları ve parmakları gösterir.
    this.closeCam = new THREE.PerspectiveCamera(32, 1.5, 0.01, 5);
    this.closeTarget = new THREE.Vector3();
    this.closeReady = false;

    this._setPiano(DEFAULT_LAYOUT);
    this.setView('full');

    new ResizeObserver(() => this._resize()).observe(this.container);
    this._animate();

    // Gerçek model varsa yükle; piyano ona göre yeniden kurulur
    this._tryUpgrade();
  }

  /** Piyanoyu verilen düzene göre (yeniden) kur */
  _setPiano(layout) {
    if (this.piano) { this.piano.group.removeFromParent(); }
    this.layout = layout;
    this.piano = createPiano({ floorDrop: layout.keyTopY });
    const g = this.piano.group;
    if (layout.quat) {
      g.position.copy(layout.frontPos);
      g.quaternion.copy(layout.quat);
    } else {
      g.position.copy(layout.frontPos);
      g.rotation.y = Math.PI; // yerel +z çalana, yani dünya −z'ye baksın
    }
    this.scene.add(g);
    g.updateWorldMatrix(true, true);
  }

  async _tryUpgrade() {
    const character = await loadCharacter();
    if (!character || !this.initialized) return;
    if (!character.hasFingers) {
      console.warn('[3D] Model parmak kemiği içermiyor — yalnızca piyano gösteriliyor.');
      return;
    }
    try {
      const performer = new RiggedPerformer(this.scene, character);
      this._setPiano(performer.layout);
      performer.attachPiano(this.piano);
      this.performer = performer;
      this.setView(this.viewName);
      console.info('[3D] Rigli karaktere geçildi.');
    } catch (err) {
      console.error('[3D] Rigli karakter kurulamadı, yalnızca piyano gösteriliyor.', err);
    }
  }

  _buildLights() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xd8cdbb, 0.35));

    const key = new THREE.DirectionalLight(0xfff4e4, 1.5);
    key.position.set(1.6, 2.6, 2.0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0008;
    const c = key.shadow.camera;
    c.near = 0.5; c.far = 7; c.left = -1.6; c.right = 1.6; c.top = 2.2; c.bottom = -0.6;
    c.updateProjectionMatrix();
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xdce6ff, 0.45);
    fill.position.set(-1.8, 1.2, -1.4);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffffff, 0.5);
    rim.position.set(-0.6, 1.8, -2.2);
    this.scene.add(rim);
  }

  _buildGround() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 12),
      new THREE.ShadowMaterial({ opacity: 0.35 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  /** Kamera ön ayarı: 'full' | 'keys' | 'side' */
  setView(name) {
    if (!this.camera) return; // init() öncesi tıklamaya karşı
    this.viewName = VIEWS[name] ? name : 'full';
    const v = VIEWS[this.viewName];
    const { frontPos, side, fwd } = this.layout;
    const at = ([r, u, f]) => frontPos.clone()
      .addScaledVector(side, r).addScaledVector(new THREE.Vector3(0, 1, 0), u).addScaledVector(fwd, f);
    this.camera.position.copy(at(v.pos));
    this.controls.target.copy(at(v.target));
    this.controls.update();
  }

  _resize() {
    if (!this.initialized || this.container.clientWidth === 0) return;
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05); // sekme geri geldiğinde sıçramasın
    if (!this.container.offsetParent) return;         // görünmüyor: çizme
    const pulse = 1 + 0.25 * Math.sin(performance.now() / 90);
    for (const m of this.markers) if (m.visible) m.scale.setScalar(pulse);
    this._updateFallbackHolds();
    this.piano.update(dt);
    if (this.performer) this.performer.update(dt);
    this.controls.update();

    const r = this.renderer;
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 480;

    // 1. geçiş: ana görünüm
    r.setScissorTest(false);
    r.setViewport(0, 0, w, h);
    r.render(this.scene, this.camera);

    // 2. geçiş: sağ altta yakın çekim
    if (this.closeReady) this._renderCloseUp(w, h);
  }

  /**
   * Sağ alt köşedeki yakın çekim.
   *
   * Ayrı bir sahne kurmak yerine AYNI sahne ikinci bir kamerayla, makasla
   * (scissor) sınırlanmış bir bölgeye çiziliyor — model ve piyano tek
   * kopya kalıyor, ek bellek maliyeti yok.
   *
   * Kamera çalanın solundan tuşların üstüne bakar; piyano karakterin yönüne
   * göre döndürüldüğü için konum çalana göre türetilir.
   */
  _renderCloseUp(w, h) {
    const pad = Math.round(Math.min(w, h) * 0.02);
    const pw = Math.round(Math.min(w * 0.32, 340));
    const ph = Math.round(pw / 1.5);
    const px = w - pw - pad, py = pad;   // sağ alt köşe (sağ üstte ustaların madalyonu durur)
    if (pw < 80 || ph < 60) return; // çok küçük ekranda gösterme

    // Kamera piyanonun kendi eksenlerine göre: çalanın solundan, tuşların biraz
    // üstünden, çalınan tuşlara bakar; `up` dünya yukarısı.
    const { side } = this.layout;
    const off = side.clone().multiplyScalar(-0.20).add(new THREE.Vector3(0, 0.13, 0))
      .addScaledVector(this.layout.fwd, -0.03);
    this.closeCam.position.copy(this.closeTarget).add(off);
    this.closeCam.up.set(0, 1, 0);
    this.closeCam.lookAt(this.closeTarget);
    this.closeCam.aspect = pw / ph;
    this.closeCam.updateProjectionMatrix();

    const r = this.renderer;
    const b = 3; // çerçeve kalınlığı
    r.autoClear = false;
    r.setScissorTest(true);

    // Çerçeve: dıştaki dikdörtgeni koyu renkle temizle
    r.setScissor(px - b, py - b, pw + 2 * b, ph + 2 * b);
    r.setViewport(px - b, py - b, pw + 2 * b, ph + 2 * b);
    r.setClearColor(0x2b2119, 1);
    r.clear(true, true);

    // İç: yakın çekim
    r.setScissor(px, py, pw, ph);
    r.setViewport(px, py, pw, ph);
    r.clear(true, true);
    r.render(this.scene, this.closeCam);

    r.setScissorTest(false);
    r.autoClear = true;
    r.setViewport(0, 0, w, h);
  }

  /**
   * Çalınan adımı 3D sahnede göster: işaretçiler + etiket + piyano + karakter.
   * @param {{notes:{midi:number,hand:'R'|'L'}[], right:number[], left:number[],
   *          holdR?:number, d:number}} ev  songs.js/resolveNote çıktısı
   * @param {number} beatSec bir vuruşun saniyesi (tuşun basılı kalma süresi için)
   */
  show(ev, beatSec = 0.5) {
    if (!this.initialized || !ev) return;
    const pts = ev.notes.map((n) => this.piano.keyWorld(n.midi, 0.012));

    this.markers.forEach((m, i) => {
      m.visible = i < pts.length;
      if (m.visible) m.position.copy(pts[i]);
    });

    const names = [...new Set(ev.notes.map((n) => n.midi))].sort((a, b) => a - b).map(noteLabel);
    const hands = ev.right.length && ev.left.length ? 'iki el' : ev.right.length ? 'sağ el' : 'sol el';
    this.label.set(names.length > 3 ? `${names[0]}…${names[names.length - 1]}` : names.join(' '), hands);

    // Yakın çekim, çalınan tuşların ortasına odaklanır
    const focus = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
    if (this.closeReady) this.closeTarget.lerp(focus, 0.5);
    else { this.closeTarget.copy(focus); this.closeReady = true; }
    this.label.sprite.position.copy(focus).add(new THREE.Vector3(0, 0.12, 0));

    if (this.performer) {
      this.performer.playStep(ev, beatSec);
    } else {
      // Karakter yokken yalnızca tuşlar iner
      const now = performance.now() / 1000;
      for (const n of ev.notes) {
        this.piano.press(n.midi);
        const beats = n.hand === 'R' ? (ev.holdR ?? ev.d) : (ev.holdL ?? ev.d);
        this._holds.set(n.midi, now + Math.max(0.08, beats * beatSec * 0.92));
      }
    }
  }

  _updateFallbackHolds() {
    if (!this._holds.size) return;
    const now = performance.now() / 1000;
    for (const [midi, t] of this._holds) {
      if (t <= now) { this.piano.release(midi); this._holds.delete(midi); }
    }
  }

  clearHighlight() {
    for (const m of this.markers || []) m.visible = false;
    if (this.label) this.label.sprite.visible = false;
    if (this.performer) this.performer.releaseAll();
    else if (this.piano) { this.piano.releaseAll(); this._holds.clear(); }
  }
}
