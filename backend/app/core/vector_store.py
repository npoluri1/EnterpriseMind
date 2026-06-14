"""Vector store - auto-selects between Milvus, ChromaDB, or local file-based store."""

import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)

COLLECTIONS = {
    "confluence": "Confluence documentation",
    "jira": "Jira tickets and issues",
    "github": "GitHub source code and PRs",
    "gitlab": "GitLab source code and MRs",
    "database": "Database schemas",
    "onprem": "On-prem server configs",
    "cloud_aws": "AWS resources",
    "cloud_azure": "Azure resources",
    "cloud_gcp": "GCP resources",
    "general": "General knowledge",
}


class VectorStoreService:
    """Unified vector store interface - Milvus, ChromaDB, or local fallback."""

    def __init__(self):
        self.COLLECTIONS = dict(COLLECTIONS)
        self._use_local = os.environ.get("LOCAL_MODE", "").lower() == "true"
        self._use_chromadb = os.environ.get("USE_CHROMADB", "").lower() == "true"
        self._store = None
        self._init_store()
        logger.info(f"VectorStoreService initialized (local={self._use_local}, chromadb={self._use_chromadb})")

    def _init_store(self):
        if self._use_local or self._use_chromadb:
            from app.core.local_vector_store import LocalVectorStore
            self._store = LocalVectorStore()
        else:
            try:
                from pymilvus import connections, CollectionSchema, FieldSchema, DataType, Collection
                connections.connect(alias="default",
                    host=os.environ.get("MILVUS_HOST", "localhost"),
                    port=os.environ.get("MILVUS_PORT", "19530"))
                self._store = "milvus"
                logger.info("Connected to Milvus")
            except Exception as e:
                logger.warning(f"Milvus unavailable ({e}), using local store")
                from app.core.local_vector_store import LocalVectorStore
                self._store = LocalVectorStore()

    async def store_embedding(self, collection: str, embedding: list[float], text: str, metadata: dict) -> str:
        return await self._store.store_embedding(collection, embedding, text, metadata)

    async def search(self, query_embedding: list[float], collection: str, top_k: int = 10, query_text: str = "") -> list[dict]:
        return await self._store.search(query_embedding, collection, top_k, query_text)

    async def hybrid_search(self, query_vec: list[float], query_text: str, collection: str, top_k: int = 10) -> list[dict]:
        if hasattr(self._store, "hybrid_search"):
            return await self._store.hybrid_search(query_vec, query_text, collection, top_k)
        return await self.search(query_vec, collection, top_k, query_text)

    async def list_collections(self) -> dict[str, int]:
        if hasattr(self._store, "list_collections"):
            return await self._store.list_collections()
        return {k: 0 for k in self.COLLECTIONS}
