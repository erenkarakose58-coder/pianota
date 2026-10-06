// ── Işık çizgisi ──────────────────────────────────────────────────────────
// Klavyenin üst (arka) kenarı boyunca uzanan mavi-mor ışık bandı. Referans
// videodaki gibi ışığı iki yana taşar: yukarıda hafif bir hale, aşağıda
// tuşların üst kısmını mor-maviye boyayan bir ışık dökülmesi. Nota değdiği
// noktada beyaz-lavanta bir patlama ve kısa bir ışık sütunu yükselir.
// Patlamalar shader'a uniform dizisi olarak gider (en fazla 32 eşzamanlı).

import * as THREE from 'three';

const MAX_FLASH = 32;

const vertex = /* glsl */`
  varying vec2 vPos;
  void main() {
    vPos = position.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragment = /* glsl */`
  #define MAX_FLASH ${MAX_FLASH}
  uniform vec3 uColor;
  uniform vec3 uFlashColor;
  uniform float uTime;
  uniform float uLineZ;
  uniform float uKeyLen;
  uniform vec4 uFlash[MAX_FLASH];   // x, güç, _, _
  varying vec2 vPos;
  void main() {
    float dzs = vPos.y - uLineZ;          // < 0: yukarı (düşme alanı), > 0: tuşların üstü
    float dz = abs(dzs);
    float flicker = 0.97 + 0.03 * sin(uTime * 5.0 + vPos.x * 6.0);
    // çekirdek çizgi + iki yana hale
    float core = exp(-dz * 800.0) * 2.4 + exp(-dz * 220.0) * 0.8;
    float haloUp = dzs < 0.0 ? exp(-dz * 70.0) * 0.12 : 0.0;
    // tuşlara dökülen ışık: tuş boyunun ilk ~%40'ı boyunca azalır
    float spill = dzs > 0.0 ? exp(-dzs / (uKeyLen * 0.45)) * 0.45 : 0.0;
    vec3 col = uColor * (core + haloUp + spill) * flicker;
    for (int i = 0; i < MAX_FLASH; i++) {
      vec4 f = uFlash[i];
      if (f.y <= 0.0) continue;
      float dx = vPos.x - f.x;
      float gx = exp(-(dx * dx) * 12000.0);
      // ışık sütunu: yukarı doğru uzanır, aşağıda tuşun üstüne yayılır
      float gz = dzs < 0.0 ? exp(dzs * 70.0) : exp(-dzs * 25.0);
      col += uFlashColor * gx * gz * f.y * 1.0;
    }
    float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
    gl_FragColor = vec4(col, a);
  }
`;

export class GlowLine {
  /**
   * @param {THREE.Object3D} parent
   * @param {{x0:number, x1:number, lineZ:number, keyLen:number, color:THREE.Color, flashColor:THREE.Color}} o
   */
  constructor(parent, { x0, x1, lineZ, keyLen, color, flashColor }) {
    // Düzlem: çizginin 8 cm yukarısından tuşların ön kenarına kadar
    const up = 0.08, down = keyLen + 0.002;
    const geo = new THREE.PlaneGeometry(x1 - x0, up + down);
    geo.rotateX(-Math.PI / 2);
    geo.translate((x0 + x1) / 2, 0, lineZ + (down - up) / 2);
    this.flash = Array.from({ length: MAX_FLASH }, () => new THREE.Vector4(0, 0, 0, 0));
    this.uniforms = {
      uColor: { value: color.clone() },
      uFlashColor: { value: flashColor.clone() },
      uTime: { value: 0 },
      uLineZ: { value: lineZ },
      uKeyLen: { value: keyLen },
      uFlash: { value: this.flash },
    };
    this.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, uniforms: this.uniforms,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    this.mesh.position.y = 0.035;
    parent.add(this.mesh);
    this.next = 0;
  }

  /** Bir noktada patlama */
  hit(x, power = 1) {
    const f = this.flash[this.next];
    this.next = (this.next + 1) % MAX_FLASH;
    f.set(x, power, 0, 0);
  }

  /** Basılı tuşun üstündeki ışığı canlı tut (nota sürdükçe sönmesin) */
  hold(x, power = 0.5) {
    for (const f of this.flash) {
      if (f.y > 0 && Math.abs(f.x - x) < 1e-4) { f.y = Math.max(f.y, power); return; }
    }
    this.hit(x, power);
  }

  update(dt, time) {
    this.uniforms.uTime.value = time;
    for (const f of this.flash) if (f.y > 0) f.y = Math.max(0, f.y - dt * 2.2);
  }
}
