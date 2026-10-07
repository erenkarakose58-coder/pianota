// ── Nota isimleri ve parmak numaraları ────────────────────────────────────
// İki havuz:
//   • çubuk etiketleri: düşen her çubuğun alt ucunda PARMAK NUMARASI (büyük,
//                      beyaz daire içinde) ve notanın adı
//   • tuş işaretleri : nota yaklaşırken İNECEĞİ tuşun üstünde adı ve parmağı ile
//                      bir işaret belirir (1.2 s önce silik, değdiği an tam)
// Ayrıca "sabit işaretler": kursun tanışma adımlarında belirli tuşları göstermek için.
// Yazılar canvas dokusudur; (nota, parmak) başına bir kez üretilip önbelleğe alınır.

import * as THREE from 'three';
import { keyPoint, SPEC } from '../piano.js';
import { isBlack, NOTE_NAMES } from '../tuning.js';

const BAR_W = 0.026, BAR_H = 0.030;     // çubuk etiketi (metre): üstte parmak, altta ad
const KEY_W = 0.023, KEY_H = 0.040;     // tuş işareti (tuş boyunca uzun hap)
const POOL = 160;
const APPROACH_SEC = 1.2;

const cache = new Map();

/** Doku. style: 'bar' | 'white' | 'black'; finger: 1..5 ya da yok */
function texture(midi, style, finger) {
  const key = `${style}:${midi % 12}:${finger || 0}`;
  if (cache.has(key)) return cache.get(key);
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  const c = document.createElement('canvas');
  const square = style !== 'bar';
  // Doku oranı düzlemin oranıyla aynı olmalı, yoksa yazı ezilir
  c.width = 128; c.height = square ? Math.round(128 * KEY_H / KEY_W) : Math.round(128 * BAR_H / BAR_W);
  const ctx = c.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const W = c.width, H = c.height;
  const font = (size, w = 800) => `${w} ${size}px Poppins, "Segoe UI", sans-serif`;
  const nameSize = name.length > 3 ? 40 : name.length > 2 ? 46 : 54;
  if (square) {
    // tuş işareti: tuş boyunca hap, lavanta; üstte parmak numarası, altta ad
    ctx.fillStyle = 'rgba(226,232,240,0.94)';   // gümüş (çubuklarla aynı aile)
    ctx.shadowColor = 'rgba(200,210,225,0.9)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.roundRect(8, 8, W - 16, H - 16, W / 2 - 8);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#12051c';
    if (finger) {
      ctx.font = font(70);
      ctx.fillText(String(finger), W / 2, H * 0.36);
      ctx.font = font(nameSize - 8, 700);
      ctx.fillText(name, W / 2, H * 0.72);
    } else {
      ctx.font = font(nameSize);
      ctx.fillText(name, W / 2, H / 2 + 3);
    }
  } else {
    // çubuk etiketi: parmak numarası beyaz dairede (en önemli bilgi), altında ad
    if (finger) {
      const r = W * 0.30;
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath(); ctx.arc(W / 2, r + 6, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a0820';
      ctx.font = font(58);
      ctx.fillText(String(finger), W / 2, r + 9);
    }
    ctx.font = font(nameSize - 6);
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(255,240,255,0.55)';
    const y = finger ? H * 0.80 : H / 2;
    ctx.strokeText(name, W / 2, y);
    ctx.fillStyle = '#1a0820';
    ctx.fillText(name, W / 2, y);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
}

function makePool(parent, w, h, y, n) {
  const geo = new THREE.PlaneGeometry(w, h);
  geo.rotateX(-Math.PI / 2);
  // Ekranın yukarısı −z: doku yazısı yukarıdan okunacak şekilde dursun
  return Array.from({ length: n }, () => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, depthTest: false, toneMapped: false,
    }));
    m.position.y = y;
    m.renderOrder = 20;
    m.visible = false;
    parent.add(m);
    return m;
  });
}

function setMap(m, tex) {
  if (m.userData.map !== tex) { m.material.map = tex; m.material.needsUpdate = true; m.userData.map = tex; }
}

export class NoteLabels {
  constructor(parent) {
    this.bars = makePool(parent, BAR_W, BAR_H, 0.045, POOL);
    this.keys = makePool(parent, KEY_W, KEY_H, 0.05, 64);
    this.enabled = true;
    this.fixed = [];   // sabit işaretler: {midi, finger?}
  }

  /** Sabit tuş işaretleri (kurs tanışma adımları); boş dizi kaldırır */
  setFixed(list) { this.fixed = list || []; }

  /**
   * @param {{midi:number, x:number, zb:number, len:number, finger?:number}[]} visible NoteRain'in görünür çubukları
   * @param {{midi:number, t:number, finger?:number}[]} upcoming başlamamış ve yaklaşan notalar
   * @param {{midi:number, finger?:number}[]} active çalmakta olanlar
   */
  update(visible, upcoming, active, nowBeat, beatSec) {
    let i = 0;
    if (this.enabled) {
      for (const v of visible) {
        if (i >= this.bars.length) break;
        if (v.len < BAR_H * 0.45) continue;     // erimek üzere olan kısa parça: yazı sığmaz
        const m = this.bars[i++];
        setMap(m, texture(v.midi, 'bar', v.finger));
        m.position.x = v.x;
        // çubuğun alt (çizgiye yakın) ucunda; çubuk kısaysa ortasında
        m.position.z = v.len > BAR_H * 1.2 ? v.zb - BAR_H * 0.55 : v.zb - v.len / 2;
        m.visible = true;
      }
    }
    for (; i < this.bars.length; i++) this.bars[i].visible = false;

    // Tuş işaretleri: aynı tuşa birden fazla yaklaşan nota varsa en yakını
    let k = 0;
    const seen = new Set();
    const mark = (midi, strength, finger) => {
      if (seen.has(midi) || k >= this.keys.length) return;
      seen.add(midi);
      const m = this.keys[k++];
      const black = isBlack(midi);
      setMap(m, texture(midi, black ? 'black' : 'white', finger));
      const p = keyPoint(midi);
      m.position.x = p.x;
      // beyaz tuşta ön yarıda (siyahların altında kalmasın), siyah tuşta kendi üstünde
      m.position.z = black ? -(SPEC.whiteLen - SPEC.blackLen * 0.42) : -0.028;
      m.position.y = black ? SPEC.blackH + 0.004 : 0.004;
      m.scale.set(black ? 0.62 : 1, 1, black ? 0.78 : 1);
      m.material.opacity = strength;
      m.visible = true;
    };
    for (const f of this.fixed) mark(f.midi, 1, f.finger);
    if (this.enabled && nowBeat != null) {
      for (const a of active) mark(a.midi, 1, a.finger);
      for (const n of upcoming) {
        if (n.t < nowBeat - 1e-6) continue;
        const sec = (n.t - nowBeat) * beatSec;
        if (sec > APPROACH_SEC) break;
        mark(n.midi, 0.25 + 0.75 * (1 - sec / APPROACH_SEC), n.finger);
      }
    }
    for (; k < this.keys.length; k++) this.keys[k].visible = false;
  }
}
