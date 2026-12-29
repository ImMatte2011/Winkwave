import test from 'node:test';
import assert from 'node:assert';
import { buildMap, noteFor } from '../js/studio/theory.js';

test('easy mode stays pentatonic', () => {
  for (let slot = 0; slot < 16; slot++) assert.ok([0, 2, 4, 7, 9].includes(noteFor(slot, 'easy') % 12));
});

test('studio mode is chromatic', () => {
  assert.equal(noteFor(13, 'studio'), 61);
});

test('each gamepad has its own controls', () => {
  const map = buildMap(2);
  assert.deepEqual(map['pad1:b4'], { next: true });
  assert.equal(map['keyboard:KeyZ'].slot, 0);
});
