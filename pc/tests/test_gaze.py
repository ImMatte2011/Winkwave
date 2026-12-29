from winkwave.gaze import normalize


def test_normalize_clamps():
    assert normalize(960, -5, 1920, 1080) == (0.5, 0.0)
