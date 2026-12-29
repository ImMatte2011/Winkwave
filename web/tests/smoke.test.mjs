import test from 'node:test';
import assert from 'node:assert';
import { existsSync } from 'node:fs';

test('Tone.js is vendored', () => {
  assert.ok(existsSync(new URL('../vendor/Tone.js', import.meta.url)));
});
