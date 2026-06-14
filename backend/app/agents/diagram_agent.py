"""Diagram agent - finds and describes architecture diagrams / images."""

import logging
from typing import Optional

from app.core.llm import LLMService
from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService

logger = logging.getLogger(__name__)


class DiagramAgent:
    """Agent for finding and interpreting architecture diagrams and images."""

    def __init__(
        self,
        llm: LLMService,
        embeddings: EmbeddingService,
        vector_store: VectorStoreService,
    ):
        self.llm = llm
        self.embeddings = embeddings
        self.vector_store = vector_store

    async def run(self, query: str) -> dict:
        query_vector = await self.embeddings.embed_text(query)
        results = await self.vector_store.search(
            query_vector, collection="confluence", top_k=15, query_text=query
        )
        # Filter diagram results client-side
        diagrams = [r for r in results if r.get("source_type") == "confluence_diagram"]
        return {"diagrams": diagrams[:10]}
