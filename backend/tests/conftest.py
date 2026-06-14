"""Shared fixtures for EnterpriseMind tests."""

import os
from typing import AsyncGenerator
from unittest.mock import AsyncMock, MagicMock, patch

import pytest


@pytest.fixture(autouse=True)
def _env_vars():
    """Set test environment variables before each test.
    Clears real API keys to prevent accidental API calls during tests.
    """
    os.environ.setdefault("secret_key", "test-secret-key")
    os.environ.setdefault("debug", "true")
    os.environ.setdefault("log_level", "DEBUG")
    # Remove real credentials so services fall back to mock/local mode
    for key in ("openai_api_key", "anthropic_api_key", "aws_access_key_id",
                "aws_secret_access_key", "github_token", "gitlab_token",
                "confluence_api_token", "jira_api_token",
                "azure_tenant_id", "azure_client_id", "azure_client_secret"):
        os.environ.pop(key, None)
    yield


@pytest.fixture
def mock_vector_store():
    store = MagicMock()
    store.search = AsyncMock(return_value=[
        {"id": "1", "score": 0.95, "source_type": "confluence",
         "source_id": "doc1", "title": "Test Doc", "content": "Test content",
         "metadata": {}, "tags": [], "url": "http://example.com"},
    ])
    store.upsert = AsyncMock()
    store.hybrid_search = AsyncMock(return_value=[])
    store.COLLECTIONS = {
        "confluence": "enterprisemind_confluence",
        "jira": "enterprisemind_jira",
        "github": "enterprisemind_github",
    }
    return store


@pytest.fixture
def mock_embeddings():
    emb = MagicMock()
    emb.embed_text = AsyncMock(return_value=[0.1] * 1024)
    emb.embed_texts = AsyncMock(return_value=[[0.1] * 1024])
    return emb


@pytest.fixture
def mock_llm():
    llm = MagicMock()
    llm.generate = AsyncMock(return_value="mock response")
    llm.generate_structured = AsyncMock(return_value={"key": "value"})
    return llm


@pytest.fixture
def mock_graph_store():
    store = MagicMock()
    store.create_cross_reference = AsyncMock()
    store.find_cross_references = AsyncMock(return_value=[])
    return store
