// Ricorda le note (non l'audio). Un frammento finisce dopo gapMs di silenzio.
export function createHistory({ now = Date.now, load = () => [], save = () => {}, keepMs = 30 * 60000, gapMs = 4000 } = {}) {
  let notes = load();

  function clips() {
    const out = [];
    for (const n of [...notes].sort((a, b) => a.start - b.start)) {
      const last = out.at(-1);
      if (last && n.start - last.end < gapMs) {
        last.notes.push(n);
        last.end = Math.max(last.end, n.start + n.dur);
      } else out.push({ start: n.start, end: n.start + n.dur, notes: [n] });
    }
    out.forEach((c) => { c.starred = c.notes.some((n) => n.star); });
    return out;
  }

  // i frammenti vecchi spariscono, quelli con la stella no
  function prune() {
    notes = clips().filter((c) => c.starred || c.end >= now() - keepMs).flatMap((c) => c.notes);
  }

  return {
    clips() { prune(); return clips(); },
    // ritorna la funzione da chiamare quando la nota finisce
    start(data) {
      const note = { ...data, start: now(), dur: 0 };
      return () => {
        note.dur = now() - note.start;
        notes.push(note);
        prune();
        save(notes);
      };
    },
    toggleStar(clip) {
      const star = !clip.starred;
      clip.notes.forEach((n) => { n.star = star; });
      save(notes);
    },
  };
}
