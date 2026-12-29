"""Corregge il tracker usando le conferme: in quel momento sappiamo dove guardavi."""

import json
import math
from pathlib import Path

MAX_ERROR = 0.25  # oltre, probabilmente stavi guardando altro
KEEP = 200


class Correction:
    def __init__(self, path=None):
        self.path = Path(path) if path else None
        self.samples = []  # [x, y, dx, dy]
        if self.path and self.path.exists():
            self.samples = json.loads(self.path.read_text())

    def add(self, x, y, tx, ty):
        if math.hypot(tx - x, ty - y) > MAX_ERROR:
            return False
        self.samples = (self.samples + [[x, y, tx - x, ty - y]])[-KEEP:]
        if self.path:
            self.path.write_text(json.dumps(self.samples))
        return True

    def apply(self, x, y):
        # media degli errori vicini; il "+1" frena la correzione se i campioni sono pochi
        total, dx, dy = 1.0, 0.0, 0.0
        for sx, sy, ex, ey in self.samples:
            w = math.exp(-((x - sx) ** 2 + (y - sy) ** 2) / 0.08)
            total, dx, dy = total + w, dx + w * ex, dy + w * ey
        return min(max(x + dx / total, 0), 1), min(max(y + dy / total, 0), 1)

    def clear(self):
        self.samples = []
        if self.path:
            self.path.unlink(missing_ok=True)
