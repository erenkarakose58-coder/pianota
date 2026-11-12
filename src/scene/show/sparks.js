// ── Parıltı tozu ──────────────────────────────────────────────────────────
// Tek bir Points nesnesi, sabit boyutlu havuz. Referans videodaki gibi: nota
// çizgiye değince küçük, pırıl pırıl toz zerreleri yavaşça YÜKSELİR, kıvrılarak
// dağılır ve söner (kısa saçılan kıvılcım değil, duman gibi akan parıltı).
// Ölü zerrenin ömrü 0'dır; GPU'ya her karede tek tampon gider.

import * as THREE from 'three';

const COUNT = 6000;

const vertex = /* glsl */`
  attribute vec3 color;
  attribute float life;     // 1 → 0
  attribute float size;
  attribute float seed;
  uniform float uScale;
  uniform float uTime;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = color;
    // ışıltı: her zerre kendi hızında yanıp söner
    float tw = 0.55 + 0.45 * sin(uTime * (6.0 + seed * 9.0) + seed * 40.0);
    // doğarken kısa bir sönük giriş, sonra yavaş sönüş
    // (smoothstep'in kenarları ters verilirse GLSL'de tanımsız — bazı GPU'larda 0 döner)
    vAlpha = smoothstep(0.0, 0.25, life) * (1.0 - smoothstep(0.85, 1.0, life)) * tw;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uScale;
  }
`;
const fragment = /* glsl */`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5 || vAlpha <= 0.0) discard;
    float a = (1.0 - smoothstep(0.0, 0.5, d)) * vAlpha;
    gl_FragColor = vec4(vColor * a * 1.5, a);
  }
`;

export class Sparks {
  constructor(parent) {
    this.pos = new Float32Array(COUNT * 3);
    this.vel = new Float32Array(COUNT * 3);
    this.col = new Float32Array(COUNT * 3);
    this.life = new Float32Array(COUNT);
    this.decay = new Float32Array(COUNT);
    this.size = new Float32Array(COUNT);
    this.seed = new Float32Array(COUNT);
    this.next = 0;
    this.enabled = true;
    this.t = 0;

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('life', new THREE.BufferAttribute(this.life, 1));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    g.setAttribute('seed', new THREE.BufferAttribute(this.seed, 1));
    this.geo = g;
    this.material = new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment,
      uniforms: { uScale: { value: 1 }, uTime: { value: 0 } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(g, this.material);
    this.points.frustumCulled = false;
    this.points.position.y = 0.04;
    parent.add(this.points);
  }

  /**
   * @param {number} x @param {number} z çıkış noktası (piyano yereli)
   * @param {THREE.Color} color
   * @param {number} n zerre sayısı
   * @param {number} power 0..1 (vuruş şiddeti) — yükselme hızı
   */
  emit(x, z, color, n = 24, power = 0.8) {
    if (!this.enabled) return;
    for (let k = 0; k < n; k++) {
      const i = this.next;
      this.next = (this.next + 1) % COUNT;
      this.pos[i * 3] = x + (Math.random() - 0.5) * 0.024;
      this.pos[i * 3 + 1] = 0;
      this.pos[i * 3 + 2] = z - Math.random() * 0.01;
      this.vel[i * 3] = (Math.random() - 0.5) * 0.06;
      this.vel[i * 3 + 1] = 0;
      this.vel[i * 3 + 2] = -(0.03 + Math.random() * 0.08) * (0.6 + power);
      // renk: notanın rengi ile beyaz arası, zerre başına farklı
      const w = Math.random() * 0.25;
      this.col[i * 3] = color.r + (1 - color.r) * w;
      this.col[i * 3 + 1] = color.g + (1 - color.g) * w;
      this.col[i * 3 + 2] = color.b + (1 - color.b) * w;
      this.life[i] = 1;
      this.decay[i] = 1 / (1.0 + Math.random() * 1.6);  // 1.0–2.6 s ömür
      this.size[i] = 0.9 + Math.random() * 1.8;
      this.seed[i] = Math.random();
    }
  }

  update(dt) {
    this.t += dt;
    this.material.uniforms.uTime.value = this.t;
    const drag = Math.exp(-dt * 0.8);
    for (let i = 0; i < COUNT; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt * this.decay[i];
      if (this.life[i] <= 0) { this.life[i] = 0; continue; }
      const s = this.seed[i];
      // kıvrılma: yükseldikçe yanlara salınan, duman gibi bir akış
      const swirl = Math.sin(this.t * (1.5 + s * 2) + s * 20 + this.pos[i * 3 + 2] * 60) * 0.035;
      this.vel[i * 3] = this.vel[i * 3] * drag + swirl * dt * 6;
      this.vel[i * 3 + 2] = this.vel[i * 3 + 2] * drag - dt * 0.01;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
    }
    const a = this.geo.attributes;
    a.position.needsUpdate = true; a.life.needsUpdate = true;
    a.color.needsUpdate = true; a.size.needsUpdate = true; a.seed.needsUpdate = true;
  }
}
