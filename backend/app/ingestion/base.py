"""Base ingestion pipeline with chunking, embedding, and storage."""

import hashlib
import logging
from abc import ABC, abstractmethod
from datetime import datetime
from typing import Optional

from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService
from app.core.graph_store import GraphStoreService

logger = logging.getLogger(__name__)


class IngestorRegistry:
    """Registry of all available ingestors keyed by source type."""

    def __init__(self):
        self._ingestors: dict[str, BaseIngestor] = {}

    def register(self, ingestor: "BaseIngestor"):
        self._ingestors[ingestor.source_type] = ingestor

    def get(self, source_type: str) -> Optional["BaseIngestor"]:
        return self._ingestors.get(source_type)

    def list(self) -> list[str]:
        return list(self._ingestors.keys())

    async def sync_all(self):
        for name, ingestor in self._ingestors.items():
            logger.info(f"Starting sync: {name}")
            try:
                await ingestor.sync()
                logger.info(f"Sync complete: {name}")
            except Exception as e:
                logger.error(f"Sync failed for {name}: {e}")

    async def sync_one(self, source_type: str):
        ingestor = self.get(source_type)
        if ingestor:
            await ingestor.sync()


class BaseIngestor(ABC):
    """Abstract base for all platform ingestors.
    Handles chunking, embedding, and storage in vector DB and graph store.
    """

    def __init__(
        self,
        source_type: str,
        embeddings: Optional[EmbeddingService] = None,
        vector_store: Optional[VectorStoreService] = None,
        graph_store: Optional[GraphStoreService] = None,
    ):
        self.source_type = source_type
        self.embeddings = embeddings or EmbeddingService()
        self.vector_store = vector_store or VectorStoreService()
        self.graph_store = graph_store or GraphStoreService()

    @abstractmethod
    async def sync(self):
        """Full sync of all data from this source."""
        pass

    @abstractmethod
    async def sync_delta(self):
        """Incremental sync of changes since last run."""
        pass

    def chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 200) -> list[str]:
        """Split text into overlapping chunks."""
        if len(text) <= chunk_size:
            return [text]
        chunks = []
        start = 0
        while start < len(text):
            end = min(start + chunk_size, len(text))
            if end < len(text):
                end = text.rfind(" ", start + chunk_size - overlap, end + overlap)
                if end == -1 or end <= start:
                    end = min(start + chunk_size, len(text))
            chunks.append(text[start:end].strip())
            start = end - overlap if end - overlap > start else end
        return chunks or [text]

    def doc_id(self, prefix: str, unique_key: str, chunk_index: int = 0) -> str:
        raw = f"{prefix}:{unique_key}:{chunk_index}"
        return hashlib.sha256(raw.encode()).hexdigest()[:64]

    async def ingest_chunks(
        self,
        collection: str,
        source_type: str,
        source_id: str,
        chunks: list[str],
        title: str,
        metadata: Optional[dict] = None,
        tags: Optional[list[str]] = None,
        url: str = "",
    ):
        for i, chunk in enumerate(chunks):
            if not chunk.strip():
                continue
            vector = await self.embeddings.embed_text(chunk)
            await self.vector_store.upsert(
                collection=collection,
                doc_id=self.doc_id(source_type, source_id, i),
                vector=vector,
                content=chunk,
                source_type=source_type,
                source_id=source_id,
                title=title,
                metadata=metadata,
                tags=tags,
                url=url,
            )
        logger.info(f"Ingested {len(chunks)} chunks for {source_type}:{source_id}")

    async def link_entities(
        self,
        from_type: str,
        from_id: str,
        to_type: str,
        to_id: str,
        context: str = "",
    ):
        await self.graph_store.create_cross_reference(
            source_type=from_type,
            source_id=from_id,
            target_type=to_type,
            target_id=to_id,
            context=context,
        )
