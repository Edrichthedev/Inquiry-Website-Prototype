"""Smoke tests that need no database.

Run from the ``backend`` directory: ``pytest``
"""

from collections.abc import AsyncGenerator

import pytest
from fastapi.testclient import TestClient

from app.db import get_session
from app.main import app


class _FakeSession:
    async def execute(self, *_args, **_kwargs):
        return None


async def _fake_session() -> AsyncGenerator[_FakeSession, None]:
    yield _FakeSession()


@pytest.fixture
def client() -> TestClient:
    app.dependency_overrides[get_session] = _fake_session
    try:
        yield TestClient(app)
    finally:
        app.dependency_overrides.clear()


def test_health_reports_ok(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "up"}


def test_meta_lists_vocabulary(client: TestClient) -> None:
    body = client.get("/api/meta").json()
    assert "Assignments and Activities" in body["categories"]
    assert body["statuses"] == ["Pending", "In Progress", "Answered", "Closed"]


def test_create_inquiry_rejects_short_subject(client: TestClient) -> None:
    response = client.post(
        "/api/inquiries",
        json={
            "student_id": 1,
            "category": "Attendance",
            "subject": "abc",
            "body": "This body is long enough to pass validation.",
        },
    )
    assert response.status_code == 422
