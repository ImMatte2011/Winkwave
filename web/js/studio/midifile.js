// File MIDI standard tipo 1, una traccia per strumento. 120 bpm, 480 tick al quarto.
const CHANNEL = { synth: 0, piano: 1, drums: 9 };
const PROGRAM = { synth: 80, piano: 0 };
const DRUMS = [['open', 46], ['hat', 42], ['kick', 36], ['snare', 38], ['rim', 37], ['clap', 39],
  ['tom', 45], ['cym', 49], ['cowbell', 56], ['conga', 63], ['clave', 75], ['mara', 70]];

const drumNote = (name = '') => DRUMS.find(([key]) => name.toLowerCase().includes(key))?.[1] ?? 39;
const be = (value, bytes) => Array.from({ length: bytes }, (_, i) => (value >>> (8 * (bytes - 1 - i))) & 255);
const ascii = (s) => [...s].map((c) => c.charCodeAt(0));

function varLen(value) {
  const out = [value & 127];
  while ((value >>>= 7)) out.unshift((value & 127) | 128);
  return out;
}

function chunk(events) {
  let last = 0;
  const data = events.flatMap(([tick, ...bytes]) => {
    const delta = varLen(tick - last);
    last = tick;
    return [...delta, ...bytes];
  });
  data.push(0, 0xff, 0x2f, 0);
  return [...ascii('MTrk'), ...be(data.length, 4), ...data];
}

export function toMidi(notes) {
  const origin = Math.min(...notes.map((n) => n.start));
  const tick = (ms) => Math.round(ms * 0.96);
  const names = [...new Set(notes.map((n) => n.instrument))];
  const tracks = names.map((name) => {
    const ch = CHANNEL[name];
    const events = notes.filter((n) => n.instrument === name).flatMap((n) => {
      const key = name === 'drums' ? drumNote(n.drum) : n.note;
      const on = tick(n.start - origin);
      return [[on, 0x90 | ch, key, 90], [on + Math.max(1, tick(n.dur)), 0x80 | ch, key, 0]];
    });
    // a parità di tick prima i note off
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (name in PROGRAM) events.unshift([0, 0xc0 | ch, PROGRAM[name]]);
    return chunk(events);
  });
  const tempo = chunk([[0, 0xff, 0x51, 3, ...be(500000, 3)]]);
  return new Uint8Array([...ascii('MThd'), ...be(6, 4), ...be(1, 2), ...be(tracks.length + 1, 2), ...be(480, 2),
    ...tempo, ...tracks.flat()]);
}
