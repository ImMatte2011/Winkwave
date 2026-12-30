// Il synth funziona offline; piano e batteria scaricano i campioni al volo.
import { createHistoryPanel } from './history-ui.js';

const SMPLR = 'https://cdn.jsdelivr.net/npm/smplr@0.16.3/dist/index.mjs';

export async function createEngine(report) {
  const ctx = new AudioContext({ latencyHint: 'interactive' });
  await ctx.resume();
  Tone.setContext(ctx);
  const synth = new Tone.PolySynth(Tone.Synth).toDestination();
  synth.volume.value = -10;
  let piano = null;
  let drums = null;

  import(SMPLR).then(async ({ SplendidGrandPiano, DrumMachine }) => {
    const d = new DrumMachine(ctx, { instrument: 'TR-808' });
    await d.load;
    drums = d;
    report('Batteria pronta, carico il piano...');
    const p = new SplendidGrandPiano(ctx);
    await p.load;
    piano = p;
    report('Tutti gli strumenti pronti.');
  }).catch(() => report('Campioni non caricati (serve internet). Il synth funziona.'));

  const drumName = (slot) => {
    const groups = drums?.getGroupNames();
    return groups?.[slot % groups.length];
  };

  // ritorna la funzione che ferma la nota, o niente se lo strumento non è pronto
  function sound(instrument, note, slot) {
    if (instrument === 'synth') {
      const freq = Tone.Frequency(note, 'midi').toFrequency();
      synth.triggerAttack(freq);
      return () => synth.triggerRelease(freq);
    }
    if (instrument === 'piano') return piano?.start({ note, velocity: 90 });
    if (drums) {
      drums.start({ note: drumName(slot) });
      return () => {};
    }
  }

  const history = createHistoryPanel(sound);

  return function play(instrument, note, slot) {
    const stop = sound(instrument, note, slot);
    if (!stop) return stop;
    const end = history.start({ instrument, note, slot, drum: instrument === 'drums' ? drumName(slot) : undefined });
    return () => { stop(); end(); };
  };
}
