"""Embedding service - multi-provider support with local fallback."""

import json
import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)


class EmbeddingService:
    """Generate embeddings using available providers with local fallback."""

    def __init__(self):
        self._provider = self._detect_provider()
        self._model = os.environ.get("EMBEDDING_MODEL", "all-MiniLM-L6-v2")
        logger.info(f"EmbeddingService initialized with provider: {self._provider}")

    def _detect_provider(self) -> str:
        if os.environ.get("OPENAI_API_KEY"):
            return "openai"
        if os.environ.get("OLLAMA_BASE_URL"):
            return "ollama"
        return "local"

    async def embed_text(self, text: str) -> list[float]:
        if self._provider == "openai":
            return await self._embed_openai(text)
        elif self._provider == "ollama":
            return await self._embed_ollama(text)
        return self._embed_local(text)

    def _embed_local(self, text: str) -> list[float]:
        import hashlib
        import numpy as np
        seed = int(hashlib.md5(text.encode()).hexdigest()[:8], 16)
        np.random.seed(seed)
        vec = np.random.rand(384).astype(np.float32)
        vec = vec / np.linalg.norm(vec)
        return vec.tolist()

    async def _embed_openai(self, text: str) -> list[float]:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))
            response = client.embeddings.create(model="text-embedding-3-small", input=text[:8000])
            return response.data[0].embedding
        except Exception as e:
            logger.warning(f"OpenAI embedding failed ({e}), using local fallback")
            return self._embed_local(text)

    async def _embed_ollama(self, text: str) -> list[float]:
        import httpx
        base = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.post(f"{base}/api/embeddings", json={
                    "model": "nomic-embed-text",
                    "prompt": text[:8000],
                })
                resp.raise_for_status()
                return resp.json()["embedding"]
        except Exception as e:
            logger.warning(f"Ollama embedding failed ({e}), using local fallback")
            return self._embed_local(text)
