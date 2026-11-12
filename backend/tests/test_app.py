"""EnterpriseMind smoke tests."""

from __future__ import annotations

import importlib
import os
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

TEST_DB = ROOT / "data" / "_test_enterprisemind.db"
for suffix in ("", "-wal", "-shm"):
    p = Path(str(TEST_DB) + suffix)
    if p.exists():
        p.unlink()

os.environ["ENTERPRISEMIND_DB"] = str(TEST_DB)

from fastapi.testclient import TestClient

from backend.app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health_ingest_search_ask(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    r = client.post("/api/documents", json={"title": "Payment Retry Design", "body": "The payment service retries failed charges with exponential backoff. The retry mechanism was introduced to avoid transient gateway failures. Consumers must tolerate duplicate requests.", "source": "confluence"})
    assert r.status_code == 201

    r = client.post("/api/documents", json={"title": "Auth Module", "body": "The auth module validates bearer tokens and enforces three roles: admin, member, viewer. Token rotation happens hourly.", "source": "github"})
    assert r.status_code == 201

    r = client.get("/api/documents")
    assert r.status_code == 200
    assert r.json()["count"] >= 2

    r = client.post("/api/search", json={"query": "retry mechanism", "top_k": 3})
    assert r.status_code == 200
    assert r.json()["count"] >= 1

    r = client.post("/api/ask", json={"question": "How does the payment service retry charges?"})
    assert r.status_code == 200
    data = r.json()
    assert data["grounded"] is True
    assert "retry" in data["answer"].lower() or "backoff" in data["answer"].lower()
    assert len(data["citations"]) >= 1

    r = client.get("/metrics")
    assert r.status_code == 200
    assert "enterprisemind_up 1" in r.text
