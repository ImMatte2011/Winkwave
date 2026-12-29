import logging
import threading
import webbrowser
from pathlib import Path

from aiohttp import web

WEB_DIR = Path(__file__).resolve().parents[2] / "web"
URL = "http://127.0.0.1:8765"
log = logging.getLogger("winkwave")


async def websocket_handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    async for _ in ws:
        pass
    return ws


async def index(request):
    return web.FileResponse(WEB_DIR / "index.html")


def create_app():
    app = web.Application()
    app.router.add_get("/ws", websocket_handler)
    app.router.add_get("/", index)
    app.router.add_static("/", WEB_DIR)
    return app


def main():
    logging.basicConfig(level=logging.INFO)
    log.info("Winkwave su %s", URL)
    threading.Timer(1.0, webbrowser.open, [URL]).start()
    web.run_app(create_app(), host="127.0.0.1", port=8765)
