"""Solo occhi: posizione dell'iride dentro l'occhio, più l'apertura delle palpebre."""

import numpy as np
from eyetrax import GazeEstimator
from eyetrax.constants import LEFT_EYE_INDICES, MUTUAL_INDICES, RIGHT_EYE_INDICES

INDICES = LEFT_EYE_INDICES + RIGHT_EYE_INDICES + MUTUAL_INDICES
# iride, angoli, palpebra sopra e sotto
EYES = (
    (range(468, 473), 33, 133, 159, 145),
    (range(473, 478), 362, 263, 386, 374),
)


def eye_features(full):
    points = np.asarray(full[: len(INDICES) * 3]).reshape(-1, 3)[:, :2]
    p = dict(zip(INDICES, points))
    out = []
    for iris, a, b, top, bottom in EYES:
        axis = p[b] - p[a]
        width = np.linalg.norm(axis) + 1e-9
        x = axis / width
        y = np.array([-x[1], x[0]])
        offset = np.mean([p[i] for i in iris], axis=0) - (p[a] + p[b]) / 2
        out += [offset @ x / width, offset @ y / width, np.linalg.norm(p[top] - p[bottom]) / width]
    return np.array(out)


class EyesOnlyEstimator(GazeEstimator):
    def extract_features(self, image):
        full, blink = super().extract_features(image)
        return (None if full is None else eye_features(full)), blink
