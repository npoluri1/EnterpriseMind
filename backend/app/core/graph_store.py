"""Graph store - auto-selects between Neo4j or local file-based store."""

import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)


class GraphStoreService:
    """Unified graph store interface - Neo4j or local file fallback."""

    def __init__(self):
        self._use_local = os.environ.get("LOCAL_MODE", "").lower() == "true"
        self._store = None
        self._init_store()
        logger.info(f"GraphStoreService initialized (local={self._use_local})")

    def _init_store(self):
        if self._use_local:
            from app.core.local_graph_store import LocalGraphStore
            self._store = LocalGraphStore()
        else:
            try:
                from neo4j import GraphDatabase
                uri = os.environ.get("NEO4J_URI", "bolt://localhost:7687")
                user = os.environ.get("NEO4J_USER", "neo4j")
                password = os.environ.get("NEO4J_PASSWORD", "enterprisemind")
                self._driver = GraphDatabase.driver(uri, auth=(user, password))
                self._driver.verify_connectivity()
                self._store = "neo4j"
                logger.info("Connected to Neo4j")
            except Exception as e:
                logger.warning(f"Neo4j unavailable ({e}), using local store")
                from app.core.local_graph_store import LocalGraphStore
                self._store = LocalGraphStore()

    async def find_cross_references(self, query: str, limit: int = 10) -> list[dict]:
        if isinstance(self._store, str) and self._store == "neo4j":
            return await self._graph_query(query, limit)
        return await self._store.find_cross_references(query, limit)

    async def _graph_query(self, query: str, limit: int) -> list[dict]:
        try:
            from neo4j.exceptions import ServiceUnavailable
            async with self._driver.session() as session:
                result = await session.run(
                    "MATCH (n) WHERE n.title CONTAINS $query RETURN n LIMIT $limit",
                    query=query, limit=limit
                )
                records = await result.fetch(limit)
                return [{"node": dict(r["n"]), "score": 0.8} for r in records]
        except Exception as e:
            logger.warning(f"Neo4j query failed: {e}")
            return []

    async def add_node(self, node_id: str, node_type: str, title: str, content: str, metadata: dict = None) -> str:
        if hasattr(self._store, "add_node"):
            return await self._store.add_node(node_id, node_type, title, content, metadata)
        return node_id

    async def add_edge(self, source_id: str, target_id: str, relation: str, metadata: dict = None) -> str:
        if hasattr(self._store, "add_edge"):
            return await self._store.add_edge(source_id, target_id, relation, metadata)
        return ""
