"""Cloud agent - understands AWS, Azure, GCP resources and configurations."""

import logging
from typing import Optional

from app.core.llm import LLMService
from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService

logger = logging.getLogger(__name__)


class CloudAgent:
    """Agent for cloud infrastructure across AWS, Azure, and GCP."""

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
        aws_resources = await self.vector_store.search(
            query_vector, collection="cloud_aws", top_k=10, query_text=query
        )
        azure_resources = await self.vector_store.search(
            query_vector, collection="cloud_azure", top_k=10, query_text=query
        )
        gcp_resources = await self.vector_store.search(
            query_vector, collection="cloud_gcp", top_k=10, query_text=query
        )
        all_resources = aws_resources + azure_resources + gcp_resources
        return {"resources": all_resources}
