from starlette.testclient import TestClient

from app.api.v1.dependencies import get_current_admin
from app.main import app


def test_admin_overview_requires_login(client: TestClient) -> None:
    assert client.get("/api/v1/admin/overview").status_code == 401


def test_admin_overview_endpoint(client: TestClient) -> None:
    app.dependency_overrides[get_current_admin] = lambda: None
    response = client.get("/api/v1/admin/overview")
    app.dependency_overrides.clear()
    assert response.status_code == 200
    data = response.json()
    assert data["system_metrics"]["total_users_registered"] > 1000
    assert len(data["subsystem_health"]) >= 5
    assert data["environment"] == "development"


def test_security_headers_and_timing(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert "X-Process-Time-Ms" in response.headers
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
    assert "Strict-Transport-Security" in response.headers
