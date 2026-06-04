import pytest
from httpx import AsyncClient


class TestInvoiceAPI:
    @pytest.mark.anyio
    async def test_health(self, client: AsyncClient):
        response = await client.get("/api/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"

