// ── Piyano 3B modeli: 88 tuş, dik (upright) piyano gövdesi ─────────────────
// Yerel eksenler (metre):
//   +x  pes → tiz (çalanın SAĞI)         orta Do'nun ortası x = 0
//   +y  yukarı                           beyaz tuşların üst yüzü y = 0
//   +z  ÇALANA doğru                     tuşların ön kenarı z = 0, arkası z = −KEY_LEN
// Karakter sahnede +z dünyasına bakar; ThreeView/performer bu grubu 180° döndürüp
// yerleştirir, buradaki hiçbir sayı dünyaya bağlı değildir.
//
// `SPEC` gerçek bir piyanonun künyesidir (standart tuş ölçüleri); farklı bir
// piyano istenirse sadece buraya dokunulur.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MIDI_MIN, MIDI_MAX, MIDI_MIDDLE_C, isBlack } from './tuning.js';

export const SPEC = {
  whiteW: 0.0235,        // beyaz tuş genişliği (oktav 164.5 mm)
  whiteLen: 0.150,       // görünen tuş boyu
  blackW: 0.0137,
  blackLen: 0.095,
  blackH: 0.012,         // siyah tuş beyazın üstünde bu kadar yüksek
  gap: 0.0012,           // komşu tuşlar arası boşluk
  pressAngleWhite: 0.050, // tuş en dibe indiğinde dönme (rad) → ön uçta ~7.5 mm
  pressAngleBlack: 0.045,
  contactWhite: 0.040,   // parmak ucunun beyaz tuşa değdiği yer: ön kenardan geriye
  contactBlack: 0.075,   //   … siyah tuşta: ön kenardan geriye (tuşun ön yarısı)
  caseWidthPad: 0.07,    // tuş dizisinin iki yanındaki yan bloklar
  caseDepth: 0.50,       // gövdenin tuşların arkasındaki derinliği
  caseTop: 0.62,         // tuş üst yüzünden kapak üstüne yükseklik
};

// Pitch class → o oktavdaki beyaz tuş sırası (siyah tuş: kendinden önceki beyazınki)
const WHITE_OF_PC = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const whiteIndex = (m) => 7 * Math.floor(m / 12) + WHITE_OF_PC[((m % 12) + 12) % 12];
const WI_C4 = whiteIndex(MIDI_MIDDLE_C);
const STEP = SPEC.whiteW;

/** Notanın tuşunun orta çizgisinin x'i (orta Do = 0) */
export function keyX(midi) {
  const wx = (whiteIndex(midi) - WI_C4) * STEP;
  if (!isBlack(midi)) return wx;
  // Siyah tuş iki beyazın arasına oturur; gerçek piyanoda grup içinde hafif kayık
  const pc = ((midi % 12) + 12) % 12;
  const shift = { 1: -0.0030, 3: 0.0030, 6: -0.0040, 8: 0, 10: 0.0040 }[pc];
  return wx + STEP * 0.5 + shift;
}

/** Parmağın tuşa dokunduğu yerel nokta. `lift` tuş yüzeyinden yukarı (m). */
export function keyPoint(midi, lift = 0, out = new THREE.Vector3()) {
  const black = isBlack(midi);
  return out.set(
    keyX(midi),
    (black ? SPEC.blackH : 0) + lift,
    -(black ? SPEC.contactBlack : SPEC.contactWhite),
  );
}

const DEFAULT_GLOW = 0xf27318;

export const KEY_MIN_X = keyX(MIDI_MIN) - STEP / 2;
export const KEY_MAX_X = keyX(MIDI_MAX) + STEP / 2;
export const KEYBOARD_WIDTH = KEY_MAX_X - KEY_MIN_X;

function mat(color, rough = 0.5, metal = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}

/** Köşeleri hafif yuvarlatılmış kutu için pratik yol: ince bir eğim yerine düz kutu */
function box(w, h, d, material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/**
 * @param {{floorDrop?: number}} opts floorDrop = tuş üst yüzünden zemine mesafe (m)
 */
export function createPiano({ floorDrop = 0.74 } = {}) {
  const group = new THREE.Group();
  group.name = 'piyano';

  const lacquer = mat(0x17120f, 0.28, 0.1);
  const trim = mat(0x2b211a, 0.4);
  const brass = mat(0xc9a24a, 0.3, 0.8);
  const whiteBase = new THREE.MeshStandardMaterial({ color: 0xf2f2f6, roughness: 0.35 });
  const blackBase = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.3 });

  // ── Tuşlar ──
  // Kenarları hafif yuvarlatılmış tuşlar: ışık kenarda kırılır, gerçek tuş gibi seçilir
  const whiteGeo = new RoundedBoxGeometry(SPEC.whiteW - SPEC.gap, 0.022, SPEC.whiteLen, 2, 0.0016);
  whiteGeo.translate(0, -0.011, -SPEC.whiteLen / 2);        // üst yüz y=0, ön kenar z=0
  const blackGeo = new RoundedBoxGeometry(SPEC.blackW, 0.022 + SPEC.blackH, SPEC.blackLen, 2, 0.0022);
  // Siyah tuş beyazın ARKA kısmında durur (çalandan uzak): z ∈ [−whiteLen, −whiteLen + blackLen]
  blackGeo.translate(0, (SPEC.blackH - 0.022) / 2, -(SPEC.whiteLen - SPEC.blackLen / 2));

  const keys = new Map();                                    // midi → { pivot, mesh, mat, black, depth, target }
  const keysGroup = new THREE.Group();
  group.add(keysGroup);

  for (let m = MIDI_MIN; m <= MIDI_MAX; m++) {
    const black = isBlack(m);
    const material = (black ? blackBase : whiteBase).clone();
    const mesh = new THREE.Mesh(black ? blackGeo : whiteGeo, material);
    mesh.castShadow = true; mesh.receiveShadow = true;
    // Tuş arkasındaki eksen etrafında döner: pivot tuşun ARKA ucunda
    const pivot = new THREE.Group();
    pivot.position.set(keyX(m), 0, -SPEC.whiteLen);
    mesh.position.z = SPEC.whiteLen;                          // geometri ön kenarı z=0'da kalsın
    pivot.add(mesh);
    keysGroup.add(pivot);
    keys.set(m, { pivot, mesh, material, black, depth: 0, target: 0, glow: 0, glowColor: new THREE.Color(DEFAULT_GLOW) });
  }

  // ── Gövde (dik piyano) ──
  const halfW = KEYBOARD_WIDTH / 2 + SPEC.caseWidthPad;
  const cx = (KEY_MIN_X + KEY_MAX_X) / 2;
  const caseTopY = SPEC.caseTop;
  const D = SPEC.caseDepth;

  // Tuş yatağı + ön şerit (tuşların altı)
  const bed = box(halfW * 2, 0.05, SPEC.whiteLen + 0.05, trim);
  bed.position.set(cx, -0.055, -SPEC.whiteLen / 2 + 0.0);
  bed.name = 'bed';
  group.add(bed);
  const slip = box(KEYBOARD_WIDTH + 0.01, 0.05, 0.022, trim);
  slip.position.set(cx, -0.040, 0.012);
  slip.name = 'slip';
  group.add(slip);

  // Yan bloklar (tuşların iki yanı) — tepeleri tuş yüzünün biraz üstünde
  for (const sgn of [-1, 1]) {
    const cheek = box(SPEC.caseWidthPad, 0.13, SPEC.whiteLen + 0.04, lacquer);
    cheek.position.set(cx + sgn * (KEYBOARD_WIDTH / 2 + SPEC.caseWidthPad / 2 + 0.002), -0.035, -SPEC.whiteLen / 2 - 0.01);
    cheek.name = 'cheek';
    group.add(cheek);
  }

  // Üst gövde: isim tahtası (tuşların hemen arkasında) + ana kasa
  const nameBoard = box(KEYBOARD_WIDTH + 0.14, 0.075, 0.03, lacquer);
  nameBoard.position.set(cx, 0.0375, -SPEC.whiteLen - 0.015);
  group.add(nameBoard);
  const gold = box(0.20, 0.010, 0.004, brass);
  gold.position.set(cx, 0.045, -SPEC.whiteLen + 0.001);
  group.add(gold);

  const upperH = caseTopY - 0.075;
  const upper = box(halfW * 2, upperH, D, lacquer);
  upper.position.set(cx, 0.075 + upperH / 2, -SPEC.whiteLen - 0.03 - D / 2);
  group.add(upper);

  // Nota sehpası (müzik rafı)
  const desk = box(0.62, 0.34, 0.012, trim);
  desk.position.set(cx, 0.075 + 0.30, -SPEC.whiteLen - 0.03 + 0.012);
  desk.rotation.x = -0.18;
  group.add(desk);
  const ledge = box(0.62, 0.012, 0.045, trim);
  ledge.position.set(cx, 0.075 + 0.135, -SPEC.whiteLen - 0.03 + 0.03);
  group.add(ledge);

  // Alt gövde: yan paneller + ön alt panel (dizlerin arkasında kalır)
  const lowerTop = -0.08;                    // tuş yatağının altı
  const lowerH = floorDrop + lowerTop;       // tuş yatağından zemine
  const lowerZ = -SPEC.whiteLen - 0.03;      // ön alt panelin yüzü
  for (const sgn of [-1, 1]) {
    const side = box(0.045, lowerH, D, lacquer);
    side.position.set(cx + sgn * (halfW - 0.0225), lowerTop - lowerH / 2, lowerZ - D / 2);
    group.add(side);
  }
  const toe = box(halfW * 2 - 0.09, lowerH, 0.03, lacquer);
  toe.position.set(cx, lowerTop - lowerH / 2, lowerZ - 0.015);
  group.add(toe);

  // Pedaller (3 adet) — ön alt panelin önünde
  const pedals = [];
  [-0.07, 0, 0.07].forEach((px, i) => {
    const arm = box(0.035, 0.012, 0.11, brass);
    arm.position.set(cx + px, -floorDrop + 0.075, lowerZ + 0.045);
    group.add(arm);
    pedals.push(arm);
  });
  const lyre = box(0.20, 0.012, 0.012, brass);
  lyre.position.set(cx, -floorDrop + 0.20, lowerZ + 0.006);
  group.add(lyre);

  // ── Animasyon ──
  const pressed = new Set();
  const tmp = new THREE.Vector3();

  const api = {
    group,
    keys,
    keysGroup,
    pedals,
    /** Tuş aydınlanmasının şiddeti (şov görünümünde parlaklık bloom'a taşar) */
    glowStrength: 0.5,
    /** Orta Do'nun ortasından geçen yerel x ekseni = klavyenin merkezi */
    centerX: cx,

    keyPoint,
    keyX,

    /** Notanın tuş noktası DÜNYA uzayında */
    keyWorld(midi, lift = 0) {
      group.updateWorldMatrix(true, false);
      return group.localToWorld(keyPoint(midi, lift, tmp.set(0, 0, 0)).clone());
    },

    /** @param {number|THREE.Color} [color] tuşun aydınlanma rengi (verilmezse sıcak turuncu) */
    press(midi, vel = 0.8, color) {
      const k = keys.get(midi);
      if (!k) return;
      k.target = 0.65 + 0.35 * vel;
      k.glow = 1;
      k.glowColor.set(color ?? DEFAULT_GLOW);
      pressed.add(midi);
    },

    release(midi) {
      const k = keys.get(midi);
      if (!k) return;
      k.target = 0;
      pressed.delete(midi);
    },

    releaseAll() { for (const m of [...pressed]) api.release(m); },

    depth(midi) { return keys.get(midi)?.depth ?? 0; },

    /** Pedalı indir/kaldır (görsel) */
    setPedal(i, down) { if (pedals[i]) pedals[i].rotation.x = down ? 0.12 : 0; },

    update(dt) {
      // Tuş: hızlı iner, daha yavaş çıkar (yay)
      const kDown = 1 - Math.exp(-dt * 40), kUp = 1 - Math.exp(-dt * 16);
      for (const [, k] of keys) {
        if (k.depth === k.target && k.glow < 0.01) continue;
        k.depth += (k.target - k.depth) * (k.target > k.depth ? kDown : kUp);
        if (Math.abs(k.depth - k.target) < 1e-4) k.depth = k.target;
        k.pivot.rotation.x = k.depth * (k.black ? SPEC.pressAngleBlack : SPEC.pressAngleWhite);
        // Basılı tuş sıcak bir tonla parlar (hangi tuş çalınıyor görülsün)
        k.glow = k.target > 0 ? 1 : Math.max(0, k.glow - dt * 3);
        k.material.emissive.copy(k.glowColor).multiplyScalar(k.glow * api.glowStrength);
      }
    },
  };
  return api;
}
