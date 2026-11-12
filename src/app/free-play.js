// ── Serbest çal: 2D klavye, çalınan notanın adı ve portedeki yeri ─────────

import { audio } from '../core/audio.js';
import { noteLabel, MIDI_MIDDLE_C } from '../core/tuning.js';
import { Keyboard } from '../ui/keyboard.js';
import { Staff } from '../ui/staff.js';
import { byId } from './dom.js';

const HOLD_SEC = 0.6;

export function createFreePlay() {
  const nameEl = byId('note-name');
  const box = byId('keyboard-container');
  const staff = new Staff(byId('staff-container'));
  let clearTimer = null;

  const keyboard = new Keyboard(box, (midi) => {
    audio.ensureContext();
    audio.play(midi, audio.now(), 0.85, HOLD_SEC);
    // Porte perdeye göre: orta Do ve üstü Sol anahtarında, altı Fa anahtarında
    const ev = { notes: [{ midi, hand: midi >= MIDI_MIDDLE_C ? 'R' : 'L' }] };
    nameEl.textContent = noteLabel(midi);
    staff.show(ev);
    keyboard.highlight(ev);
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => keyboard.clearHighlight(), HOLD_SEC * 1000);
  });

  return {
    /** Ekran açılınca: dar ekranda klavye orta Do çevresine kaydırılır */
    render() {
      if (box.scrollWidth > box.clientWidth && !box.dataset.centered) {
        box.scrollLeft = (box.scrollWidth - box.clientWidth) * 0.47;
        box.dataset.centered = '1';
      }
    },
  };
}
