import { createRouter } from '../input/router.js';
import { attachKeyboard } from '../input/keyboard.js';
import { attachGamepads } from '../input/gamepad.js';
import { INSTRUMENTS, KEYS, buildMap, noteFor, noteName } from './theory.js';
import { createEngine } from './engine.js';

const $ = (id) => document.getElementById(id);
const players = new Map(); // dispositivo -> { instrument, octave }
const voices = new Map(); // id del tasto -> { stop, slot }
let mode = 'easy';
let play = null;

function player(device) {
  if (!players.has(device)) {
    const n = device.startsWith('pad') ? Number(device.slice(3)) : 0;
    players.set(device, { instrument: INSTRUMENTS[n % INSTRUMENTS.length], octave: 0 });
  }
  return players.get(device);
}

function run(action, { id, type }) {
  const device = id.split(':')[0] === 'touch' ? 'keyboard' : id.split(':')[0];
  const p = player(device);
  if (action.next) {
    if (type === 'press') p.instrument = INSTRUMENTS[(INSTRUMENTS.indexOf(p.instrument) + 1) % INSTRUMENTS.length];
  } else if (action.octave) {
    p.octave = type === 'press' ? action.octave : 0;
  } else if (type === 'press') {
    voices.get(id)?.stop?.();
    const stop = play?.(p.instrument, noteFor(action.slot, mode, p.octave), action.slot);
    voices.set(id, { stop, slot: action.slot });
  } else {
    voices.get(id)?.stop?.();
    voices.delete(id);
  }
  render();
}

const handle = createRouter(buildMap(), run);

const pads = [];
for (let slot = 0; slot < 16; slot++) {
  const pad = document.createElement('button');
  pad.className = 'pad';
  const id = `touch:${slot}`;
  const up = () => { if (voices.has(id)) run({ slot }, { id, type: 'release' }); };
  pad.addEventListener('pointerdown', (e) => {
    pad.releasePointerCapture(e.pointerId);
    run({ slot }, { id, type: 'press' });
  });
  pad.addEventListener('pointerup', up);
  pad.addEventListener('pointerleave', up);
  pad.addEventListener('pointercancel', up);
  pads[slot] = pad;
}
// riga grave in basso
for (const row of [3, 2, 1, 0]) $('pads').append(...pads.slice(row * 4, row * 4 + 4));

function render() {
  const keyboard = player('keyboard');
  const active = new Set([...voices.values()].map((v) => v.slot));
  pads.forEach((pad, slot) => {
    pad.textContent = keyboard.instrument === 'drums' ? String(slot + 1) : noteName(noteFor(slot, mode));
    pad.title = KEYS[slot].replace(/Key|Digit/, '');
    pad.classList.toggle('on', active.has(slot));
  });
  $('instrument').value = keyboard.instrument;
  $('players').replaceChildren(...[...players].filter(([d]) => d !== 'keyboard').map(([d, p]) => {
    const li = document.createElement('li');
    li.textContent = `Controller ${Number(d.slice(3)) + 1}: ${p.instrument}`;
    return li;
  }));
}

$('instrument').append(...INSTRUMENTS.map((name) => new Option(name, name)));
$('instrument').onchange = (e) => { player('keyboard').instrument = e.target.value; e.target.blur(); render(); };
$('mode').onclick = () => {
  mode = mode === 'easy' ? 'studio' : 'easy';
  $('mode').textContent = `Modalità: ${mode === 'easy' ? 'Facile' : 'Studio'}`;
  render();
};
$('start').onclick = async () => {
  $('start').disabled = true;
  $('status').textContent = 'Synth pronto, carico i campioni...';
  play = await createEngine((text) => { $('status').textContent = text; });
  $('start').textContent = 'Audio attivo';
};

attachKeyboard(window, handle);
if (navigator.getGamepads) {
  attachGamepads(handle, () => queueMicrotask(render));
}
// cambiando finestra non restano note bloccate
addEventListener('blur', () => {
  voices.forEach((v) => v.stop?.());
  voices.clear();
  render();
});
render();
