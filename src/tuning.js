// ── Piyano nota modeli ────────────────────────────────────────────────────
// Her nota bir MIDI numarasıdır: 21 = La0 (en pes tuş), 60 = orta Do (Do4),
// 69 = La4 = 440 Hz, 108 = Do8 (en tiz tuş). Eşit düzenli (12-TET) akort.
// Frekans, tuş yeri, porte konumu — hepsi bu numaradan türer.

// Siyah tuşlar piyanoda en yaygın yazımıyla: Do♯, Mi♭, Fa♯, Sol♯, Si♭
// (Passacaglia sol minördür: Si♭ ve Mi♭ "La♯/Re♯" yazılsaydı kafa karıştırırdı)
export const NOTE_NAMES = [
  'Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si',
];

/** Portede yazım: hangi beyaz basamakta (0=Do … 6=Si) ve hangi arıza ile */
const SPELL = [[0, ''], [0, '♯'], [1, ''], [2, '♭'], [2, ''], [3, ''], [3, '♯'], [4, ''], [4, '♯'], [5, ''], [6, '♭'], [6, '']];
export function spell(midi) {
  const pc = ((midi % 12) + 12) % 12;
  const [step, acc] = SPELL[pc];
  return { step: 7 * Math.floor(midi / 12) + step, acc };
}

export const MIDI_MIN = 21;   // La0
export const MIDI_MAX = 108;  // Do8
export const MIDI_MIDDLE_C = 60;

const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

export function isBlack(midi) { return BLACK_PCS.has(((midi % 12) + 12) % 12); }

export function midiFreq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

/**
 * Notanın bilgisi. `octave` bilimsel gösterimdir (orta Do = Do4).
 * @returns {{midi:number, freq:number, name:string, octave:number, pitchIndex:number, black:boolean}}
 */
export function noteFromMidi(midi) {
  const pitchIndex = ((midi % 12) + 12) % 12;
  return {
    midi,
    freq: midiFreq(midi),
    name: NOTE_NAMES[pitchIndex],
    octave: Math.floor(midi / 12) - 1,
    pitchIndex,
    black: BLACK_PCS.has(pitchIndex),
  };
}

/** "Do4", "Fa♯3" gibi kısa gösterim */
export function noteLabel(midi) {
  const n = noteFromMidi(midi);
  return n.name + n.octave;
}

// ── Akorlar (üçlüler) ─────────────────────────────────────────────────────
// Kök pozisyonunda, orta Do çevresinde. `root` MIDI numarası; sol el akoru bir
// oktav aşağıdan çalar (bkz. songs.js `chordNotes`).
const MAJOR = [0, 4, 7];
const MINOR = [0, 3, 7];
const DOM7 = [0, 4, 7, 10];

export const CHORDS = {
  'Do':    { name: 'Do majör',  root: 60, ivl: MAJOR },
  'Re':    { name: 'Re majör',  root: 62, ivl: MAJOR },
  'Mi':    { name: 'Mi majör',  root: 64, ivl: MAJOR },
  'Fa':    { name: 'Fa majör',  root: 65, ivl: MAJOR },
  'Sol':   { name: 'Sol majör', root: 67, ivl: MAJOR },
  'La':    { name: 'La majör',  root: 69, ivl: MAJOR },
  'Rem':   { name: 'Re minör',  root: 62, ivl: MINOR },
  'Mim':   { name: 'Mi minör',  root: 64, ivl: MINOR },
  'Lam':   { name: 'La minör',  root: 69, ivl: MINOR },
  'Sol7':  { name: 'Sol yedili', root: 67, ivl: DOM7 },
};

/** Akorun nota numaraları, `octaveShift` oktav kaydırılmış (−1 = bir oktav pes) */
export function chordMidis(chordId, octaveShift = 0) {
  const ch = CHORDS[chordId];
  if (!ch) return [];
  return ch.ivl.map((i) => ch.root + i + 12 * octaveShift);
}
