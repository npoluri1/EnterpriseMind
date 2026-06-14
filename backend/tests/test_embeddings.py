"""Tests for embedding service."""

import pytest


class TestEmbeddingService:
    @pytest.mark.asyncio
    async def test_local_mode(self):
        from app.core.embeddings import EmbeddingService
        service = EmbeddingService()
        assert service._provider == "local"

    @pytest.mark.asyncio
    async def test_embed_text_empty(self):
        from app.core.embeddings import EmbeddingService
        service = EmbeddingService()
        vector = await service.embed_text("")
        assert len(vector) == 1024
        assert all(v == 0.0 for v in vector)

    @pytest.mark.asyncio
    async def test_embed_texts_parallel(self):
        from app.core.embeddings import EmbeddingService
        service = EmbeddingService()
        vectors = await service.embed_texts(["hello", "world"])
        assert len(vectors) == 2
        for v in vectors:
            assert len(v) > 0

    @pytest.mark.asyncio
    async def test_embed_text_local_model(self, monkeypatch):
        import numpy as np
        # Mock sentence-transformers at the import source before any EmbeddingService init
        class MockModel:
            def encode(self, text):
                return np.array([0.5] * 1024)
        monkeypatch.setattr(
            "sentence_transformers.SentenceTransformer",
            lambda model_name=None: MockModel(),
        )
        from app.core.embeddings import EmbeddingService
        service = EmbeddingService()
        service._provider = "local"
        vector = await service.embed_text("test text")
        assert len(vector) == 1024
        assert abs(vector[0] - 0.5) < 0.001
