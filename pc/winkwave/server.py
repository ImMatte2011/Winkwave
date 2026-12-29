import asyncio
import logging
from aiohttp import web
import os

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("winkwave")

async def websocket_handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    logger.info("Client WebSocket connesso")
    try:
        async for msg in ws:
            if msg.type == web.WSMsgType.TEXT:
                pass
            elif msg.type == web.WSMsgType.ERROR:
                logger.error(f"Errore WebSocket: {ws.exception()}")
    finally:
        logger.info("Client WebSocket disconnesso")
    return ws

def create_app():
    app = web.Application()
    app.router.add.get('/ws', websocket_handler)
    
    # Servire i file statici della web app se esistono
    web_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'web'))
    if os.path.exists(web_dir):
        app.router.add.static('/', web_dir, show_index=True)
    else:
        async def index(request):
            return web.Response(text="Winkwave PC Server attivo. Cartella web non trovata.")
        app.router.add.get('/', index)
        
    return app

def main():
    app = create_app()
    logger.info("Avvio server Winkwave su http://127.0.0.1:8765")
    web.run_app(app, host='127.0.0.1', port=8765)

if __name__ == '__main__':
    main()
