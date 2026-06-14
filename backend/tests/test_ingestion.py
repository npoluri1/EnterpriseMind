"""Tests for ingestion pipeline (base ingestor & chunking)."""

from unittest.mock import MagicMock

import pytest

from app.ingestion.base import BaseIngestor, IngestorRegistry


class _TestIngestor(BaseIngestor):
    """Concrete subclass of BaseIngestor for testing."""

    def __init__(self, source_type="test", embeddings=None, vector_store=None, graph_store=None):
        super().__init__(
            source_type,
            embeddings=embeddings or MagicMock(),
            vector_store=vector_store or MagicMock(),
            graph_store=graph_store or MagicMock(),
        )

    async def sync(self):
        pass

    async def sync_delta(self):
        pass


class TestChunking:
    def test_chunk_text_small(self):
        ingestor = _TestIngestor("test")
        text = "Short text"
        chunks = ingestor.chunk_text(text, chunk_size=100, overlap=20)
        assert len(chunks) == 1
        assert chunks[0] == "Short text"

    def test_chunk_text_large(self):
        ingestor = _TestIngestor("test")
        text = "word " * 500
        chunks = ingestor.chunk_text(text, chunk_size=100, overlap=20)
        assert len(chunks) > 1

    def test_chunk_text_exact_fit(self):
        ingestor = _TestIngestor("test")
        text = "hello world " * 10
        chunks = ingestor.chunk_text(text, chunk_size=120, overlap=0)
        assert len(chunks) >= 1

    def test_chunk_text_empty(self):
        ingestor = _TestIngestor("test")
        chunks = ingestor.chunk_text("", chunk_size=100, overlap=20)
        assert len(chunks) == 1

    def test_doc_id_unique(self):
        ingestor = _TestIngestor("test")
        id1 = ingestor.doc_id("confluence", "page_1", 0)
        id2 = ingestor.doc_id("confluence", "page_1", 1)
        id3 = ingestor.doc_id("jira", "ticket_1", 0)
        assert id1 != id2, "Different chunk indices should produce different IDs"
        assert id1 != id3, "Different source types should produce different IDs"
        assert len(id1) == 64, "SHA256 hex digest should be 64 chars"

    def test_doc_id_consistency(self):
        ingestor = _TestIngestor("test")
        id1 = ingestor.doc_id("confluence", "page_1", 0)
        id2 = ingestor.doc_id("confluence", "page_1", 0)
        assert id1 == id2, "Same inputs should produce same ID"


class TestIngestChunks:
    @pytest.mark.asyncio
    async def test_ingest_chunks(self, mock_embeddings, mock_vector_store):
        ingestor = _TestIngestor(
            "test",
            embeddings=mock_embeddings,
            vector_store=mock_vector_store,
        )
        chunks = ["chunk one", "chunk two"]
        await ingestor.ingest_chunks(
            collection="confluence",
            source_type="confluence_page",
            source_id="page_1",
            chunks=chunks,
            title="Test Page",
            metadata={"space": "TEST"},
            tags=["test"],
            url="http://example.com",
        )
        assert mock_embeddings.embed_text.call_count == len(chunks)
        assert mock_vector_store.upsert.call_count == len(chunks)

    @pytest.mark.asyncio
    async def test_ingest_empty_chunks_skipped(self, mock_embeddings, mock_vector_store):
        ingestor = _TestIngestor(
            "test",
            embeddings=mock_embeddings,
            vector_store=mock_vector_store,
        )
        chunks = ["valid", "", "", "also valid"]
        await ingestor.ingest_chunks(
            collection="confluence",
            source_type="confluence_page",
            source_id="page_2",
            chunks=chunks,
            title="Test",
        )
        assert mock_embeddings.embed_text.call_count == 2
        assert mock_vector_store.upsert.call_count == 2


class TestIngestorRegistry:
    def test_register_and_list(self):
        registry = IngestorRegistry()
        ingestor = _TestIngestor("test_source")
        registry.register(ingestor)
        assert "test_source" in registry.list()
        assert registry.get("test_source") is ingestor

    def test_get_nonexistent(self):
        registry = IngestorRegistry()
        assert registry.get("nonexistent") is None
