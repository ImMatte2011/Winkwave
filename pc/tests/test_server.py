import pytest
from winkwave.server import create_app

@pytest.mark.asyncio
async def test_server_index(aiohttp_client):
    app = create_app()
    client = await aiohttp_client(app)
    resp = await client.get('/')
    assert resp.status == 200
