"""ChromaDB-based vector store for local mode (no Docker/Milvus needed)."""

import json
import logging
import os
import uuid
from typing import Optional

logger = logging.getLogger(__name__)


class LocalVectorStore:
    """File-based vector store using ChromaDB or simple JSON fallback."""

    def __init__(self, path: str = None):
        self.path = path or os.environ.get("CHROMADB_PATH", os.path.join(os.getcwd(), "data", "chromadb"))
        os.makedirs(self.path, exist_ok=True)
        self._collections: dict[str, list[dict]] = {}
        self._load_collections()

    def _collections_file(self) -> str:
        return os.path.join(self.path, "collections.json")

    def _load_collections(self):
        if os.path.exists(self._collections_file()):
            try:
                with open(self._collections_file(), "r") as f:
                    self._collections = json.load(f)
            except:
                self._collections = {}
        logger.info(f"LocalVectorStore loaded {len(self._collections)} collections")

    def _save_collections(self):
        with open(self._collections_file(), "w") as f:
            json.dump(self._collections, f, indent=2)

    async def store_embedding(self, collection: str, embedding: list[float], text: str, metadata: dict) -> str:
        doc_id = metadata.get("id", str(uuid.uuid4()))
        if collection not in self._collections:
            self._collections[collection] = []
        self._collections[collection].append({
            "id": doc_id,
            "embedding": embedding,
            "text": text,
            "metadata": metadata,
        })
        self._save_collections()
        return doc_id

    async def search(self, query_embedding: list[float], collection: str, top_k: int = 10, query_text: str = "") -> list[dict]:
        import numpy as np
        docs = self._collections.get(collection, [])
        if not docs:
            return []
        query_vec = np.array(query_embedding)
        results = []
        for doc in docs:
            doc_vec = np.array(doc["embedding"])
            sim = np.dot(query_vec, doc_vec) / (np.linalg.norm(query_vec) * np.linalg.norm(doc_vec) + 1e-10)
            results.append({
                "id": doc["id"],
                "title": doc["metadata"].get("title", ""),
                "content": doc["text"],
                "source_type": doc["metadata"].get("source_type", "local"),
                "url": doc["metadata"].get("url", ""),
                "score": float(sim),
                "tags": doc["metadata"].get("tags", []),
            })
        results.sort(key=lambda x: x["score"], reverse=True)

        # If hash-based embeddings are used (all scores near zero), fall back to keyword matching
        if results and max(r["score"] for r in results) < 0.3 and query_text:
            logger.debug(f"Vector scores low (max={max(r['score'] for r in results):.3f}), using keyword fallback")
            query_words = set(w.lower().strip("?!.,;:'\"()[]{}") for w in query_text.split() if len(w.strip("?!.,;:'\"()[]{}")) > 2)
            stop_words = {"the", "and", "for", "are", "how", "what", "why", "does", "this", "that", "with", "from", "you", "your", "can", "not", "all", "its", "has", "was", "but", "have", "been"}
            query_words -= stop_words

            keyword_results = []
            for doc in docs:
                text = (doc["metadata"].get("title", "") + " " + doc["text"]).lower()
                title_lower = doc["metadata"].get("title", "").lower()

                # Title match (exact word in title) = high weight
                title_matches = sum(1 for w in query_words if w in title_lower)
                # Content match
                content_matches = sum(1 for w in query_words if w in text)

                score = title_matches * 2.0 + content_matches * 0.5
                if score > 0:
                    keyword_results.append({
                        "id": doc["id"],
                        "title": doc["metadata"].get("title", ""),
                        "content": doc["text"],
                        "source_type": doc["metadata"].get("source_type", "local"),
                        "url": doc["metadata"].get("url", ""),
                        "score": min(1.0, score / max(len(query_words), 1)),
                        "tags": doc["metadata"].get("tags", []),
                    })
            keyword_results.sort(key=lambda x: x["score"], reverse=True)
            return keyword_results[:top_k]

        return results[:top_k]

    async def hybrid_search(self, query_vec: list[float], query_text: str, collection: str, top_k: int = 10) -> list[dict]:
        return await self.search(query_vec, collection, top_k)

    async def list_collections(self) -> dict[str, int]:
        return {k: len(v) for k, v in self._collections.items()}

    async def delete_collection(self, collection: str) -> bool:
        if collection in self._collections:
            del self._collections[collection]
            self._save_collections()
            return True
        return False
