// Controller (anche più insieme). Eventi: pad0:b3 press/release.
export function attachGamepads(emit, onChange = () => {}) {
  const held = new Map(); // indice -> Set dei pulsanti premuti

  function poll() {
    const pads = [...navigator.getGamepads()];
    pads.forEach((pad, i) => {
      if (!pad) return;
      if (!held.has(i)) { held.set(i, new Set()); onChange(); }
      pad.buttons.forEach((button, b) => {
        const down = held.get(i);
        if (button.pressed === down.has(b)) return;
        if (button.pressed) down.add(b); else down.delete(b);
        emit({ id: `pad${i}:b${b}`, type: button.pressed ? 'press' : 'release', value: button.value });
      });
    });
    for (const [i, down] of held) {
      if (pads[i]) continue;
      down.forEach((b) => emit({ id: `pad${i}:b${b}`, type: 'release', value: 0 }));
      held.delete(i);
      onChange();
    }
    requestAnimationFrame(poll);
  }
  poll();
  return () => [...held.keys()];
}
