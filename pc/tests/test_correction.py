from winkwave.correction import Correction


def test_learns_offset():
    c = Correction()
    for _ in range(20):
        assert c.add(0.4, 0.5, 0.5, 0.5)
    assert abs(c.apply(0.4, 0.5)[0] - 0.5) < 0.01


def test_ignores_outliers():
    assert not Correction().add(0.1, 0.1, 0.9, 0.9)
