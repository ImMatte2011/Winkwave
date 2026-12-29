// Vale per la tastiera del PC e per un macropad che si presenta come tastiera.
export function attachKeyboard(target, emit, device = 'keyboard') {
  const send = (type) => (e) => {
    if (!e.repeat) emit({ id: `${device}:${e.code}`, type, value: type === 'press' ? 1 : 0 });
  };
  target.addEventListener('keydown', send('press'));
  target.addEventListener('keyup', send('release'));
}
