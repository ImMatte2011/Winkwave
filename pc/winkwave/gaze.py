"""Eye tracker da solo: python -m winkwave.gaze [--camera 0] [--calibrate]"""

import argparse
import ctypes
import sys
from pathlib import Path

import cv2
import numpy as np
from eyetrax import GazeEstimator, run_9_point_calibration
from eyetrax.filters import KalmanEMASmoother
from eyetrax.utils.screen import get_screen_size
from eyetrax.utils.video import open_camera

MODEL = Path("gaze_model.pkl")
# Con 50 (default) una chiusura oltre ~1,4 s a 30 fps non risulta più "occhi chiusi".
EAR_HISTORY = 150


def normalize(x, y, width, height):
    """Pixel -> coordinate 0..1, limitate allo schermo."""
    return min(max(x / width, 0.0), 1.0), min(max(y / height, 0.0), 1.0)


def calibrate(estimator, camera):
    trained = []
    original = estimator.train

    def train(*args, **kwargs):
        original(*args, **kwargs)
        trained.append(True)

    estimator.train = train
    run_9_point_calibration(estimator, camera_index=camera)
    estimator.train = original
    if not trained:
        sys.exit("Calibrazione annullata.")
    estimator.save_model(MODEL)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--camera", type=int, default=0)
    parser.add_argument("--calibrate", action="store_true")
    args = parser.parse_args()

    if sys.platform == "win32":  # pixel reali anche con scala di Windows al 125/150%
        ctypes.windll.shcore.SetProcessDpiAwareness(2)

    estimator = GazeEstimator(ear_history_len=EAR_HISTORY)
    if args.calibrate or not MODEL.exists():
        calibrate(estimator, args.camera)
    else:
        estimator.load_model(MODEL)

    width, height = get_screen_size()
    smoother = KalmanEMASmoother()
    cap = open_camera(args.camera)
    cv2.namedWindow("Winkwave", cv2.WINDOW_NORMAL)
    cv2.setWindowProperty("Winkwave", cv2.WND_PROP_FULLSCREEN, cv2.WINDOW_FULLSCREEN)
    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                continue
            features, blink = estimator.extract_features(frame)
            canvas = np.zeros((height, width, 3), np.uint8)
            if features is None:
                text = "Viso non trovato"
            elif blink:
                text = "Occhi chiusi"
            else:
                px, py = estimator.predict(np.array([features]))[0]
                x, y = normalize(*smoother.step(int(px), int(py)), width, height)
                cv2.circle(canvas, (int(x * width), int(y * height)), 25, (0, 255, 0), -1)
                text = f"x={x:.2f} y={y:.2f}"
            cv2.putText(canvas, text + "  (Esc esce)", (30, 50), 0, 1, (255, 255, 255), 2)
            cv2.imshow("Winkwave", canvas)
            if cv2.waitKey(1) == 27:
                break
    finally:
        cap.release()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
