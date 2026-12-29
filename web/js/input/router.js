// Ogni dispositivo manda { id: 'macropad:k1', type: 'press' | 'release' | 'turn' | 'point', value }.
// La mappa dice cosa fare: { 'macropad:k1': action, 'glove:i1+glove:i2': action }.
export function createRouter(map, run, { chordMs = 40, schedule = setTimeout } = {}) {
  const chords = Object.keys(map).filter((k) => k.includes('+')).map((k) => k.split('+'));
  const pending = new Set(); // premuti, in attesa di un eventuale compagno
  const used = new Map(); // id -> combinazione che lo ha assorbito

  function flush(id) {
    if (pending.delete(id) && map[id]) run(map[id], { id, type: 'press' });
  }

  return function handle(event) {
    const { id, type } = event;
    if (type === 'press' && chords.some((c) => c.includes(id))) {
      pending.add(id);
      const chord = chords.find((c) => c.every((k) => pending.has(k)));
      if (chord) {
        const key = chord.join('+');
        chord.forEach((k) => { pending.delete(k); used.set(k, key); });
        run(map[key], { id: key, type: 'press' });
      } else {
        schedule(() => flush(id), chordMs);
      }
      return;
    }
    if (type === 'release') {
      const key = used.get(id);
      if (key) {
        used.delete(id);
        if (![...used.values()].includes(key)) run(map[key], { id: key, type: 'release' });
        return;
      }
      flush(id); // tocco più breve della finestra
    }
    if (map[id]) run(map[id], event);
  };
}
