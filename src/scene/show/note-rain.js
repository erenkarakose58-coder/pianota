// ── Düşen nota blokları ───────────────────────────────────────────────────
// Tek bir InstancedMesh: her görünür nota bir örnek. Konum her karede şarkı
// saatinden HESAPLANIR (biriktirilmez) — böylece duraklatma, hız değişimi ve
// başa dönme ekstra durum tutmadan doğru kalır.
//
// Eksenler (piyano yereli): x = perde, −z = ekranın yukarısı (çizgiden uzak).
// Blok tabanı ışık çizgisine değdiği an nota başlar; nota sürdükçe blok
// çizginin içinde "erir".
//
// RENK yüksekliğe bağlıdır (referans videodaki gibi): çizgiye yakınken
// lavanta-beyaz, ortada pembe, tepede kırmızı. El ayrımı renkle yapılmaz.

import * as THREE from 'three';
import { keyX, SPEC } from '../piano.js';
import { isBlack } from '../../core/tuning.js';

const MAX = 600;

const vertex = /* glsl */`
  attribute vec2 iSize;      // metre: genişlik, boy
  varying vec2 vUv;
  varying vec2 vSize;
  varying float vLocalZ;
  void main() {
    vUv = uv; vSize = iSize;
    // Renk rampası PİYANO YERELİNDE ölçülür (piyano karakterin önüne taşınıp döndürülebilir)
    vLocalZ = (instanceMatrix * vec4(position, 1.0)).z;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */`
  uniform float uIntensity;
  uniform float uLineZ;
  uniform float uRainLen;
  uniform vec3 uRamp0, uRamp1, uRamp2, uRamp3;
  varying vec2 vUv;
  varying vec2 vSize;
  varying float vLocalZ;
  float sdRound(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  vec3 ramp(float h) {
    if (h < 0.33) return mix(uRamp0, uRamp1, h / 0.33);
    if (h < 0.66) return mix(uRamp1, uRamp2, (h - 0.33) / 0.33);
    return mix(uRamp2, uRamp3, clamp((h - 0.66) / 0.34, 0.0, 1.0));
  }
  void main() {
    vec2 p = (vUv - 0.5) * vSize;
    float r = min(vSize.x * 0.32, vSize.y * 0.5);
    float d = sdRound(p, vSize * 0.5, r);
    float edge = 1.0 - smoothstep(-0.0008, 0.0, d);
    if (edge <= 0.0) discard;
    float h = clamp((uLineZ - vLocalZ) / uRainLen, 0.0, 1.0);
    vec3 col = ramp(h);
    // hafif iç parlama: ortası biraz açık
    float inner = 1.0 - smoothstep(-vSize.x * 0.5, 0.0, d);
    col = mix(col, vec3(1.0), inner * 0.18);
    gl_FragColor = vec4(col * uIntensity, edge);
  }
`;

export class NoteRain {
  /**
   * @param {THREE.Object3D} parent
   * @param {{lineZ:number, ramp:THREE.Color[]}} opts ramp: çizgiden tepeye 4 renk
   */
  constructor(parent, { lineZ, ramp }) {
    this.lineZ = lineZ;
    this.speed = 0.2;             // m/s — ShowView kameradan hesaplayıp ayarlar
    this.timeline = null;
    /** Son karede görünen çubuklar (etiketler bunları kullanır) */
    this.visible = [];

    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);    // XZ düzlemine yatır, yukarı baksın
    this.iSize = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 2), 2);
    geo.setAttribute('iSize', this.iSize);

    this.uniforms = {
      uIntensity: { value: 1.0 },   // gümüşte fazla parlama ışık sütunu gibi duruyordu
      uLineZ: { value: lineZ },
      uRainLen: { value: 0.3 },
      uRamp0: { value: ramp[0] }, uRamp1: { value: ramp[1] },
      uRamp2: { value: ramp[2] }, uRamp3: { value: ramp[3] },
    };
    this.mesh = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, uniforms: this.uniforms,
      transparent: true, depthWrite: false,
    }), MAX);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.position.y = 0.03;  // tuşların üstünde
    parent.add(this.mesh);
    this._m = new THREE.Matrix4();
  }

  setTimeline(tl) { this.timeline = tl; }

  /** Düşme alanının boyu (renk rampası buna göre gerilir) */
  setRainLength(len) { this.uniforms.uRainLen.value = len; }

  /**
   * @param {number|null} nowBeat şarkı konumu (vuruş); null = çalmıyor
   * @param {number} beatSec bir vuruşun saniyesi
   * @param {number} windowSec ekranda görünen gelecek süre
   */
  update(nowBeat, beatSec, windowSec) {
    const tl = this.timeline;
    this.visible.length = 0;
    if (!tl || nowBeat == null) { this.mesh.count = 0; return; }
    const ahead = windowSec / beatSec;
    const k = beatSec * this.speed;      // vuruş → metre
    let i = 0;
    for (const n of tl.notes) {
      if (n.t > nowBeat + ahead) break;
      const end = n.t + n.dur * 0.90;    // art arda aynı nota birleşmesin
      if (end <= nowBeat) continue;
      if (i >= MAX) break;
      const zb = this.lineZ - Math.max(0, n.t - nowBeat) * k;   // çizgiye yakın uç
      const zt = this.lineZ - (end - nowBeat) * k;               // uzak uç
      const len = zb - zt;
      if (len <= 0.0005) continue;
      const w = isBlack(n.midi) ? SPEC.blackW * 1.0 : SPEC.whiteW * 0.9;
      this._m.makeScale(w, 1, len).setPosition(keyX(n.midi), 0, (zb + zt) / 2);
      this.mesh.setMatrixAt(i, this._m);
      this.iSize.setXY(i, w, len);
      this.visible.push({ midi: n.midi, x: keyX(n.midi), zb, len, finger: n.finger });
      i++;
    }
    this.mesh.count = i;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.iSize.needsUpdate = true;
  }
}
