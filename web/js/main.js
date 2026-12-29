import { zoneOf, median, blinkDetector } from './gaze.js';

const $ = (id) => document.getElementById(id);
const boxes = [...document.querySelectorAll('.box')];
const detect = blinkDetector();
const audio = new AudioContext();
let history = [];
let test = null;
let blinks = null;

function beep(freq) {
  const osc = audio.createOscillator();
  osc.frequency.value = freq;
  osc.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.15);
}

const ws = new WebSocket(`ws://${location.host}/ws`);
ws.onclose = () => { $('status').textContent = 'Disconnesso: riavvia il server e ricarica'; };
ws.onmessage = (event) => {
  const m = JSON.parse(event.data);
  if (m.x !== null) {
    history = [...history.filter((h) => m.ts - h.ts < 300), m];
    $('dot').style.left = `${m.x * 100}vw`;
    $('dot').style.top = `${m.y * 100}vh`;
    boxes.forEach((b, i) => b.classList.toggle('look', i === zoneOf(m.x, m.y)));
  }
  if (detect(m) && blinks) {
    beep(880);
    if (blinks.open) { blinks.hits++; blinks.open = false; } else blinks.wrong++;
  }
};

function nextTarget() {
  boxes.forEach((b) => b.classList.remove('target'));
  if (test.done === 30) {
    $('status').textContent = `Giuste ${Math.round((test.ok / 30) * 100)}%, tempo medio ${(test.time / 30000).toFixed(1)} s`;
    test = null;
    return;
  }
  test.zone = (test.zone + 1 + Math.floor(Math.random() * 5)) % 6;
  test.since = performance.now();
  boxes[test.zone].classList.add('target');
  $('status').textContent = `${test.done + 1}/30: guarda il riquadro giallo e premi Spazio`;
}

addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || !test || !history.length) return;
  e.preventDefault();
  const zone = zoneOf(median(history.map((h) => h.x)), median(history.map((h) => h.y)));
  test.ok += zone === test.zone;
  test.time += performance.now() - test.since;
  test.done++;
  // insegna al tracker: guardavi il centro del riquadro richiesto
  const r = boxes[test.zone].getBoundingClientRect();
  ws.send(JSON.stringify({ t: 'fix', x: (r.x + r.width / 2) / innerWidth, y: (r.y + r.height / 2) / innerHeight }));
  nextTarget();
});

$('test').onclick = (e) => {
  e.target.blur();
  document.documentElement.requestFullscreen();
  test = { done: 0, ok: 0, time: 0, zone: 0 };
  nextTarget();
};

$('blinks').onclick = async (e) => {
  e.target.blur();
  await audio.resume();
  test = null;
  blinks = { hits: 0, wrong: 0, open: false };
  for (let i = 1; i <= 20; i++) {
    $('status').textContent = `${i}/20: aspetta il suono`;
    await new Promise((r) => setTimeout(r, 2000 + Math.random() * 3000));
    blinks.open = true;
    beep(440);
    $('status').textContent = `${i}/20: chiudi gli occhi per circa 1 secondo`;
    await new Promise((r) => setTimeout(r, 4000));
    blinks.open = false;
  }
  $('status').textContent = `Riuscite ${blinks.hits}/20, falsi positivi ${blinks.wrong}`;
  blinks = null;
};

$('reset').onclick = (e) => { e.target.blur(); ws.send('{"t":"reset"}'); };
