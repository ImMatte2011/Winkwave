export const INSTRUMENTS = ['synth', 'piano', 'drums'];
const SCALES = { easy: [0, 2, 4, 7, 9], studio: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };
const NAMES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];

// slot 0..15 -> nota MIDI; in Facile solo pentatonica, quindi nulla stona
export function noteFor(slot, mode, octave = 0) {
  const scale = SCALES[mode];
  return 48 + 12 * (octave + Math.floor(slot / scale.length)) + scale[slot % scale.length];
}

export const noteName = (midi) => NAMES[midi % 12];

// tastiera (o macropad programmato con questi tasti): la riga in basso è la più grave
export const KEYS = ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyA', 'KeyS', 'KeyD', 'KeyF',
  'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'Digit1', 'Digit2', 'Digit3', 'Digit4'];

// indici "standard mapping": croce, simboli, L2, R2, create, options
export const PAD_NOTES = [14, 12, 15, 13, 2, 3, 1, 0, 6, 7, 8, 9];

export function buildMap(maxPads = 4) {
  const map = {};
  KEYS.forEach((code, slot) => { map[`keyboard:${code}`] = { slot }; });
  for (let n = 0; n < maxPads; n++) {
    PAD_NOTES.forEach((button, slot) => { map[`pad${n}:b${button}`] = { slot }; });
    map[`pad${n}:b4`] = { next: true };
    map[`pad${n}:b5`] = { octave: 1 };
  }
  return map;
}
