import numpy as np

from winkwave.eyes import INDICES, eye_features


def face(shift):
    points = np.zeros((len(INDICES), 3))
    for a, b, iris, x in ((33, 133, range(468, 473), -0.5), (362, 263, range(473, 478), 0.3)):
        points[INDICES.index(a), 0], points[INDICES.index(b), 0] = x, x + 0.2
        for i in iris:
            points[INDICES.index(i), 0] = x + 0.1 + shift
    return np.concatenate([points.ravel(), [0, 0, 0]])


def test_iris_shift():
    out = eye_features(face(0.02))
    assert out.shape == (6,)
    assert np.allclose([out[0], out[3]], 0.1)
