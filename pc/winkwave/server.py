import argparse
import asyncio
import json
import logging
import threading
import time
import webbrowser
from pathlib import Path

from aiohttp import web

from .correction import Correction

WEB_DIR = Path(__file__).resolve().parents[2] / "web"
URL = "http://127.0.0.1:8765"
log = logging.getLogger("winkwave")


async def websocket_handler(request):
    # solo la nostra pagina può leggere lo sguardo
    if request.headers.get("Origin", URL) != URL:
        raise web.HTTPForbidden()
    app = request.app
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    app["clients"].add(ws)
    try:
        async for msg in ws:
            if msg.type != web.WSMsgType.TEXT:
                continue
            data = json.loads(msg.data)
            if data["t"] == "fix" and app["raw"]:
                recent = [p for t, p in app["raw"] if time.monotonic() - t < 0.4]
                if recent:
                    xs, ys = sorted(p[0] for p in recent), sorted(p[1] for p in recent)
                    mid = len(recent) // 2
                    app["correction"].add(xs[mid], ys[mid], data["x"], data["y"])
            elif data["t"] == "reset":
                app["correction"].clear()
    finally:
        app["clients"].discard(ws)
    return ws


async def publish(app, point, face, blink):
    x = y = None
    if point:
        app["raw"] = app["raw"][-30:] + [(time.monotonic(), point)]
        x, y = app["correction"].apply(*point)
    message = {"t": "gaze", "x": x, "y": y, "face": face, "blink": blink,
               "ts": int(time.monotonic() * 1000)}
    for ws in list(app["clients"]):
        if not ws.closed:
            await ws.send_json(message)


def camera_context(camera):
    async def context(app):
        from .gaze import track

        loop, stop = asyncio.get_running_loop(), threading.Event()

        def emit(*args):
            asyncio.run_coroutine_threadsafe(publish(app, *args), loop)

        thread = threading.Thread(target=track, args=(camera, emit, stop), daemon=True)
        thread.start()
        yield
        stop.set()
        thread.join(2)

    return context


async def index(request):
    return web.FileResponse(WEB_DIR / "index.html")


def create_app(camera=None, correction_path=None):
    app = web.Application()
    app["clients"], app["raw"] = set(), []
    app["correction"] = Correction(correction_path)
    app.router.add_get("/ws", websocket_handler)
    app.router.add_get("/", index)
    app.router.add_static("/", WEB_DIR)
    if camera is not None:
        app.cleanup_ctx.append(camera_context(camera))
    return app


def main():
    from . import gaze

    parser = argparse.ArgumentParser()
    parser.add_argument("--camera", type=int, default=0)
    parser.add_argument("--calibrate", action="store_true")
    parser.add_argument("--eyes", action="store_true")
    args = parser.parse_args()
    if args.eyes:
        gaze.use_eyes()
    logging.basicConfig(level=logging.INFO)
    gaze.ensure_model(args.camera, args.calibrate)
    threading.Timer(1.0, webbrowser.open, [URL]).start()
    web.run_app(create_app(args.camera, gaze.CORRECTION), host="127.0.0.1", port=8765)
