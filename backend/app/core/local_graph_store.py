"""File-based graph store for local mode (no Neo4j needed)."""

import json
import logging
import os
import uuid
from typing import Optional

logger = logging.getLogger(__name__)


class LocalGraphStore:
    """Simple JSON-based graph store for local development."""

    def __init__(self, path: str = None):
        self.path = path or os.environ.get("GRAPH_STORE_PATH", os.path.join(os.getcwd(), "data", "graph_store.json"))
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        self._nodes: dict[str, dict] = {}
        self._edges: list[dict] = []
        self._load()

    def _load(self):
        if os.path.exists(self.path):
            try:
                with open(self.path, "r") as f:
                    data = json.load(f)
                    self._nodes = data.get("nodes", {})
                    self._edges = data.get("edges", [])
            except:
                pass
        logger.info(f"LocalGraphStore loaded {len(self._nodes)} nodes, {len(self._edges)} edges")

    def _save(self):
        with open(self.path, "w") as f:
            json.dump({"nodes": self._nodes, "edges": self._edges}, f, indent=2)

    async def add_node(self, node_id: str, node_type: str, title: str, content: str, metadata: dict = None) -> str:
        self._nodes[node_id] = {
            "id": node_id,
            "type": node_type,
            "title": title,
            "content": content,
            "metadata": metadata or {},
        }
        self._save()
        return node_id

    async def add_edge(self, source_id: str, target_id: str, relation: str, metadata: dict = None) -> str:
        edge_id = str(uuid.uuid4())
        self._edges.append({
            "id": edge_id,
            "source": source_id,
            "target": target_id,
            "relation": relation,
            "metadata": metadata or {},
        })
        self._save()
        return edge_id

    async def find_cross_references(self, query: str, limit: int = 10) -> list[dict]:
        query_lower = query.lower()
        results = []
        for nid, node in self._nodes.items():
            if query_lower in node["title"].lower() or query_lower in node["content"].lower()[:200]:
                results.append({"node": node, "score": 0.8})
                if len(results) >= limit:
                    break
        return results

    async def get_related(self, node_id: str, max_depth: int = 2) -> list[dict]:
        visited = set()
        results = []
        queue = [(node_id, 0)]
        while queue and len(results) < 50:
            current, depth = queue.pop(0)
            if current in visited or depth > max_depth:
                continue
            visited.add(current)
            if current in self._nodes:
                results.append({"node": self._nodes[current], "depth": depth})
            for edge in self._edges:
                if edge["source"] == current and edge["target"] not in visited:
                    queue.append((edge["target"], depth + 1))
                if edge["target"] == current and edge["source"] not in visited:
                    queue.append((edge["source"], depth + 1))
        return results
