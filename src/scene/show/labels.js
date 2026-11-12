// ── Nota isimleri ve parmak numaraları ────────────────────────────────────
// İki havuz:
//   • çubuk etiketleri: düşen her çubuğun alt ucunda tuş işaretiyle aynı gümüş hap
//                      (parmak numarası + nota adı); kısa çubukta yalnız numara
//   • tuş işaretleri : nota yaklaşırken İNECEĞİ tuşun üstünde adı ve parmağı ile
//                      bir işaret belirir (1.2 s önce silik, değdiği an tam)
// Ayrıca "sabit işaretler": kursun tanışma adımlarında belirli tuşları göstermek için.
// Yazılar canvas dokusudur; (nota, parmak) başına bir kez üretilip önbelleğe alınır.

import * as THREE from 'three';
import { keyPoint, SPEC } from '../piano.js';
import { isBlack, NOTE_NAMES } from '../../core/tuning.js';

const BAR_W = 0.021, BAR_H = 0.037;     // çubuk etiketi: tuş işaretiyle AYNI hap (üstte parmak, altta ad)
const KEY_W = 0.023, KEY_H = 0.040;     // tuş işareti (tuş boyunca uzun hap)
const POOL = 160;
const APPROACH_SEC = 1.2;

const cache = new Map();
// Yazı tipi sayfayla aynı (Instrument Sans); geç yüklenirse önbellek boşaltılır ki etiketler onunla yeniden çizilsin
if (typeof document !== 'undefined') document.fonts?.ready.then(() => cache.clear());

/** Doku. style: 'bar' | 'white' | 'black'; finger: 1..5 ya da yok */
function texture(midi, style, finger) {
  const key = `${style}:${midi % 12}:${finger || 0}`;
  if (cache.has(key)) return cache.get(key);
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  const c = document.createElement('canvas');
  const square = style !== 'bar' && style !== 'dot';
  // Doku oranı düzlemin oranıyla aynı olmalı, yoksa yazı ezilir
  c.width = 128; c.height = style === 'dot' ? 128 : square ? Math.round(128 * KEY_H / KEY_W) : Math.round(128 * BAR_H / BAR_W);
  const ctx = c.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const W = c.width, H = c.height;
  const font = (size) => `700 ${size}px "Instrument Sans", "Segoe UI", system-ui, sans-serif`;
  const nameSize = name.length > 3 ? 40 : name.length > 2 ? 46 : 54;
  if (style === 'dot') {
    // kısa çubuk: hap sığmaz, aynı gümüş zeminde yalnız parmak numarası (yuvarlak)
    ctx.fillStyle = 'rgba(246,248,252,0.97)';
    ctx.beginPath(); ctx.arc(W / 2, H / 2, W / 2 - 8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(25,28,36,0.55)';
    ctx.stroke();
    ctx.fillStyle = '#12051c';
    ctx.font = font(84);
    ctx.fillText(String(finger || name), W / 2, H / 2 + 4);
  } else if (square) {
    // tuş işareti: tuş boyunca hap, lavanta; üstte parmak numarası, altta ad
    ctx.fillStyle = 'rgba(246,248,252,0.97)';   // açık gümüş-beyaz hap
    ctx.shadowColor = 'rgba(200,210,225,0.9)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.roundRect(8, 8, W - 16, H - 16, W / 2 - 8);
    ctx.fill();
    ctx.shadowBlur = 0;
    // ince koyu kenar: gümüş çubuğun üstünde de ayrı bir etiket olarak seçilsin
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(25,28,36,0.55)';
    ctx.stroke();
    ctx.fillStyle = '#12051c';
    if (finger) {
      ctx.font = font(80);
      ctx.fillText(String(finger), W / 2, H * 0.35);
      ctx.font = font(name.length > 3 ? 44 : name.length > 2 ? 52 : 60);
      ctx.fillText(name, W / 2, H * 0.73);
    } else {
      ctx.font = font(nameSize);
      ctx.fillText(name, W / 2, H / 2 + 3);
    }
  } else {
    // çubuk etiketi: parmak numarası SİYAH dairede beyaz rakam (gümüş çubukta en net okunan),
    // altında nota adı siyah
    if (finger) {
      const r = W * 0.34;
      ctx.fillStyle = '#0d0d0f';
      ctx.beginPath(); ctx.arc(W / 2, r + 4, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = font(70);
      ctx.fillText(String(finger), W / 2, r + 9);
    }
    ctx.font = font(nameSize - 4);
    const y = finger ? H * 0.82 : H / 2;
    ctx.fillStyle = '#0d0d0f';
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
        const full = v.len > BAR_H * 1.15;
        if (!full && (v.len < BAR_W * 0.9 || !v.finger)) continue;   // yazı sığmaz
        const m = this.bars[i++];
        // uzun çubukta tuştaki işaretle aynı hap; kısa çubukta (hap taşardı) yuvarlak numara
        setMap(m, texture(v.midi, full ? 'white' : 'dot', v.finger));
        m.scale.z = full ? 1 : BAR_W / BAR_H;
        m.position.x = v.x;
        // çubuğun alt (çizgiye yakın) ucunda; kısa çubukta ortasında
        m.position.z = full ? v.zb - BAR_H * 0.55 : v.zb - v.len / 2;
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
