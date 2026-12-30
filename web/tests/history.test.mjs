import test from 'node:test';
import assert from 'node:assert';
import { createHistory } from '../js/studio/history.js';
import { toMidi } from '../js/studio/midifile.js';

test('clips split on silence, old ones expire unless starred', () => {
  let t = 0;
  const h = createHistory({ now: () => t, keepMs: 60000 });
  const play = (at) => { t = at; const end = h.start({ instrument: 'synth', note: 60 }); t = at + 500; end(); };
  play(0);
  play(1000);
  play(10000);
  assert.equal(h.clips().length, 2);
  h.toggleStar(h.clips()[0]);
  t = 200000;
  assert.equal(h.clips().length, 1);
  assert.equal(h.clips()[0].notes.length, 2);
});

test('midi file has a tempo track and one track per instrument', () => {
  const bytes = toMidi([
    { instrument: 'synth', note: 60, start: 1000, dur: 500 },
    { instrument: 'drums', drum: 'kick', start: 1500, dur: 100 },
  ]);
  assert.equal(String.fromCharCode(...bytes.slice(0, 4)), 'MThd');
  assert.equal(bytes[11], 3);
  assert.ok(bytes.join(',').includes('153,36,90'));
});
