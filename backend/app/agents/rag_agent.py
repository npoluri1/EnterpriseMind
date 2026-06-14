"""RAG agent - retrieves and synthesizes Confluence documentation."""

import logging
from typing import Optional

from app.core.llm import LLMService
from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService

logger = logging.getLogger(__name__)


class RAGAgent:
    """Agent for answering questions from Confluence documentation."""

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
        confluent_docs = await self.vector_store.search(
            query_vector, collection="confluence", top_k=10, query_text=query
        )
        return {"documents": confluent_docs}
