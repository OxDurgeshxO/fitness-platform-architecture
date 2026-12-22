from starlette.testclient import TestClient

from app.api.v1.dependencies import get_current_admin
from app.core.database import get_db
from app.main import app


def test_admin_overview_requires_login(client: TestClient) -> None:
    assert client.get("/api/v1/admin/overview").status_code == 401


class FakeSession:
    """Answers the overview queries in order: users, sessions today, calories, then sets/accuracy."""

    def __init__(self) -> None:
        self.scalars = iter([3, 2, 410.5])

    async def scalar(self, _query):
        return next(self.scalars)

    async def execute(self, _query):
        return self

    def one(self):
        return 7, 0.914


def test_admin_overview_reports_database_totals(client: TestClient) -> None:
    app.dependency_overrides[get_current_admin] = lambda: None
    app.dependency_overrides[get_db] = lambda: FakeSession()
    response = client.get("/api/v1/admin/overview")
    app.dependency_overrides.clear()
    assert response.status_code == 200
    data = response.json()
    assert data["system_metrics"] == {
        "total_users_registered": 3,
        "sessions_started_today": 2,
        "total_workout_sets_logged": 7,
        "total_estimated_calories_burned": 410.5,
        "average_form_accuracy_percent": 91.4,
    }
    assert [s["service"] for s in data["subsystem_health"]] == ["PostgreSQL"]
    assert data["environment"] == "development"


def test_security_headers_and_timing(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert "X-Process-Time-Ms" in response.headers
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
    assert "Strict-Transport-Security" in response.headers
