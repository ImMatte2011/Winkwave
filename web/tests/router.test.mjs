import test from 'node:test';
import assert from 'node:assert';
import { createRouter } from '../js/input/router.js';

function setup() {
  const log = [];
  const timers = [];
  const send = createRouter({ a: 'A', b: 'B', 'a+b': 'AB' }, (action, e) => log.push(`${action}:${e.type}`), {
    schedule: (fn) => timers.push(fn),
  });
  return { log, send, tick: () => timers.splice(0).forEach((fn) => fn()) };
}

test('single key', () => {
  const { log, send, tick } = setup();
  send({ id: 'a', type: 'press' });
  tick();
  send({ id: 'a', type: 'release' });
  assert.deepEqual(log, ['A:press', 'A:release']);
});

test('chord replaces singles and releases once', () => {
  const { log, send, tick } = setup();
  send({ id: 'a', type: 'press' });
  send({ id: 'b', type: 'press' });
  tick();
  send({ id: 'a', type: 'release' });
  send({ id: 'b', type: 'release' });
  assert.deepEqual(log, ['AB:press', 'AB:release']);
});
