import { createHistory } from './history.js';
import { toMidi } from './midifile.js';

const KEY = 'winkwave-history';

export function createHistoryPanel(play) {
  const history = createHistory({
    load: () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; } },
    save: (notes) => { try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch { /* memoria piena */ } },
  });
  const section = document.createElement('section');
  const title = document.createElement('h2');
  title.textContent = 'Ultime cose suonate';
  const list = document.createElement('ul');
  section.append(title, list);
  document.body.append(section);
  let timer;

  function button(text, label, action) {
    const b = document.createElement('button');
    b.textContent = text;
    b.setAttribute('aria-label', label);
    b.onclick = () => { b.blur(); action(); };
    return b;
  }

  function replay(clip) {
    for (const n of clip.notes) {
      setTimeout(() => {
        const stop = play(n.instrument, n.note, n.slot);
        if (stop) setTimeout(stop, n.dur);
      }, n.start - clip.start);
    }
  }

  function download(clip) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([toMidi(clip.notes)], { type: 'audio/midi' }));
    link.download = `winkwave-${new Date(clip.start).toISOString().slice(0, 19).replaceAll(':', '-')}.mid`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function render() {
    list.replaceChildren(...history.clips().reverse().map((clip) => {
      const item = document.createElement('li');
      const time = new Date(clip.start).toLocaleTimeString('it-IT');
      item.append(
        `${time}, ${clip.notes.length} note `,
        button('▶', 'Riascolta', () => replay(clip)),
        button(clip.starred ? '★' : '☆', 'Conserva', () => { history.toggleStar(clip); render(); }),
        button('MIDI', 'Esporta MIDI', () => download(clip)),
      );
      return item;
    }));
  }
  render();

  return {
    start(data) {
      const end = history.start(data);
      return () => {
        end();
        clearTimeout(timer);
        timer = setTimeout(render, 500);
      };
    },
  };
}
