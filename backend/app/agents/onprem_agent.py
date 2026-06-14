"""On-prem agent - understands servers, services, configs across environments."""

import logging
from typing import Optional

from app.core.llm import LLMService
from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService

logger = logging.getLogger(__name__)


class OnPremAgent:
    """Agent for on-prem infrastructure: servers, services, configs,
    and environment-specific details (Dev, SIT, FT, DR, Prod)."""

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
        servers = await self.vector_store.search(
            query_vector, collection="onprem", top_k=15, query_text=query
        )
        return {"servers": servers}
