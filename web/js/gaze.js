export function zoneOf(x, y, cols = 3, rows = 2) {
  return Math.min(Math.floor(y * rows), rows - 1) * cols + Math.min(Math.floor(x * cols), cols - 1);
}

export function median(values) {
  const s = [...values].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

// true una sola volta, alla riapertura dopo una chiusura tra min e max ms
export function blinkDetector(min = 500, max = 2000) {
  let start = null;
  return ({ face, blink, ts }) => {
    if (!face) { start = null; return false; }
    if (blink) { start ??= ts; return false; }
    const length = start === null ? 0 : ts - start;
    start = null;
    return length >= min && length <= max;
  };
}
