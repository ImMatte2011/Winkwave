from winkwave.server import create_app


async def test_index(aiohttp_client):
    client = await aiohttp_client(create_app())
    resp = await client.get("/")
    assert resp.status == 200
    assert "Winkwave" in await resp.text()
