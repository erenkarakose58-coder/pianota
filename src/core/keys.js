// ── Klavyenin ölçüleri ve tuş yerleri (saf sayılar; three.js yok) ──────────
// Yerel eksen (metre): +x pes → tiz, orta Do’nun ortası x = 0.
// SPEC gerçek bir piyanonun künyesidir (standart tuş ölçüleri); farklı bir
// piyano istenirse yalnız buraya dokunulur. 3B model (scene/piano.js), parmak
// ataması (fingering.js) ve düşen çubuklar aynı ölçüleri buradan okur.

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
export const whiteIndex = (m) => 7 * Math.floor(m / 12) + WHITE_OF_PC[((m % 12) + 12) % 12];
const WI_C4 = whiteIndex(MIDI_MIDDLE_C);
export const KEY_STEP = SPEC.whiteW;

/** Notanın tuşunun orta çizgisinin x değeri (orta Do = 0) */
export function keyX(midi) {
  const wx = (whiteIndex(midi) - WI_C4) * KEY_STEP;
  if (!isBlack(midi)) return wx;
  // Siyah tuş iki beyazın arasına oturur; gerçek piyanoda grup içinde hafif kayık
  const pc = ((midi % 12) + 12) % 12;
  const shift = { 1: -0.0030, 3: 0.0030, 6: -0.0040, 8: 0, 10: 0.0040 }[pc];
  return wx + KEY_STEP * 0.5 + shift;
}

export const KEY_MIN_X = keyX(MIDI_MIN) - KEY_STEP / 2;
export const KEY_MAX_X = keyX(MIDI_MAX) + KEY_STEP / 2;
export const KEYBOARD_WIDTH = KEY_MAX_X - KEY_MIN_X;
