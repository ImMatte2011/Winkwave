import test from 'node:test';
import assert from 'node:assert';
import { zoneOf, blinkDetector } from '../js/gaze.js';

test('zones', () => {
  assert.equal(zoneOf(0, 0), 0);
  assert.equal(zoneOf(1, 1), 5);
});

test('long blink only', () => {
  const d = blinkDetector();
  const f = (blink, ts) => d({ face: true, blink, ts });
  f(true, 0);
  assert.equal(f(false, 100), false);
  f(true, 200);
  assert.equal(f(false, 900), true);
});
