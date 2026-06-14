"""Code agent - searches and explains source code from GitHub/GitLab."""

import logging
from typing import Optional

from app.core.llm import LLMService
from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService

logger = logging.getLogger(__name__)


class CodeAgent:
    """Agent for understanding and explaining source code, configs, and workflows."""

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
        github_results = await self.vector_store.search(
            query_vector, collection="github", top_k=10, query_text=query
        )
        gitlab_results = await self.vector_store.search(
            query_vector, collection="gitlab", top_k=10, query_text=query
        )
        all_code = github_results + gitlab_results
        return {"code": all_code}
