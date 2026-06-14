"""Enhanced RAG pipeline with multiple retrieval strategies, re-ranking, and context compression."""

import logging
import asyncio
from typing import Optional
from dataclasses import dataclass, field

from app.core.enhanced_llm import EnhancedLLMService
from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService
from app.core.graph_store import GraphStoreService
from app.core.model_registry import get_model_registry

logger = logging.getLogger(__name__)


@dataclass
class RAGResult:
    answer: str
    sources: list[dict]
    strategy: str
    confidence: float = 0.0


class RAGPipeline:
    """Multi-strategy RAG pipeline with configurable retrieval."""

    STRATEGIES = ["simple", "hybrid", "hierarchical", "graph_enhanced", "multi_hop"]

    def __init__(
        self,
        llm: Optional[EnhancedLLMService] = None,
        embeddings: Optional[EmbeddingService] = None,
        vector_store: Optional[VectorStoreService] = None,
        graph_store: Optional[GraphStoreService] = None,
    ):
        self.llm = llm or EnhancedLLMService()
        self.embeddings = embeddings or EmbeddingService()
        self.vector_store = vector_store or VectorStoreService()
        self.graph_store = graph_store

    async def retrieve(
        self,
        query: str,
        strategy: str = "hybrid",
        top_k: int = 10,
        collections: Optional[list[str]] = None,
    ) -> list[dict]:
        if strategy == "simple":
            return await self._simple_retrieval(query, top_k, collections)
        elif strategy == "hybrid":
            return await self._hybrid_retrieval(query, top_k, collections)
        elif strategy == "hierarchical":
            return await self._hierarchical_retrieval(query, top_k, collections)
        elif strategy == "graph_enhanced":
            return await self._graph_enhanced_retrieval(query, top_k, collections)
        elif strategy == "multi_hop":
            return await self._multi_hop_retrieval(query, top_k, collections)
        return await self._hybrid_retrieval(query, top_k, collections)

    async def _simple_retrieval(self, query: str, top_k: int, collections: Optional[list[str]]) -> list[dict]:
        query_vec = await self.embeddings.embed_text(query)
        cols = collections or list(self.vector_store.COLLECTIONS.keys())
        all_results = []
        for col in cols[:3]:
            results = await self.vector_store.search(query_vec, col, top_k=top_k // 3, query_text=query)
            all_results.extend(results)
        all_results.sort(key=lambda x: x["score"], reverse=True)
        return all_results[:top_k]

    async def _hybrid_retrieval(self, query: str, top_k: int, collections: Optional[list[str]]) -> list[dict]:
        query_vec = await self.embeddings.embed_text(query)
        cols = collections or list(self.vector_store.COLLECTIONS.keys())
        all_results = []
        for col in cols:
            try:
                results = await self.vector_store.hybrid_search(query_vec, query, col, top_k=top_k // len(cols))
                all_results.extend(results)
            except Exception as e:
                results = await self.vector_store.search(query_vec, col, top_k=top_k // len(cols), query_text=query)
                all_results.extend(results)
        all_results.sort(key=lambda x: x["score"], reverse=True)
        return all_results[:top_k]

    async def _hierarchical_retrieval(self, query: str, top_k: int, collections: Optional[list[str]]) -> list[dict]:
        query_vec = await self.embeddings.embed_text(query)
        cols = collections or list(self.vector_store.COLLECTIONS.keys())

        prompt = f"""Given this query: "{query}"
Which of these knowledge domains are most relevant? Return ONLY comma-separated domain names.
Domains: {', '.join(cols)}"""
        try:
            classification = await self.llm.generate(prompt, temperature=0.1, max_tokens=100)
            relevant_cols = [c.strip() for c in classification.split(",") if c.strip() in cols]
        except Exception:
            relevant_cols = cols[:3]

        if not relevant_cols:
            relevant_cols = cols[:3]

        all_results = []
        per_col = max(1, top_k // len(relevant_cols))
        for col in relevant_cols:
            results = await self.vector_store.search(query_vec, col, top_k=per_col, query_text=query)
            all_results.extend(results)

        all_results.sort(key=lambda x: x["score"], reverse=True)
        return all_results[:top_k]

    async def _graph_enhanced_retrieval(self, query: str, top_k: int, collections: Optional[list[str]]) -> list[dict]:
        base_results = await self._hybrid_retrieval(query, top_k, collections)
        if self.graph_store:
            try:
                graph_results = await self.graph_store.find_cross_references(query, limit=top_k)
                for gr in graph_results[:5]:
                    node = gr.get("node", {})
                    base_results.append({
                        "id": node.get("id", ""),
                        "score": 0.5,
                        "title": node.get("title", ""),
                        "content": node.get("content", ""),
                        "source_type": "knowledge_graph",
                        "url": "",
                        "tags": [],
                    })
            except Exception as e:
                logger.warning(f"Graph retrieval failed: {e}")
        base_results.sort(key=lambda x: x["score"], reverse=True)
        return base_results[:top_k]

    async def _multi_hop_retrieval(self, query: str, top_k: int, collections: Optional[list[str]]) -> list[dict]:
        all_results = []
        seen_ids = set()

        first_hop = await self._hybrid_retrieval(query, top_k=5, collections=collections)
        for r in first_hop:
            if r["id"] not in seen_ids:
                all_results.append(r)
                seen_ids.add(r["id"])

        expansion_prompt = f"""Based on the original query: "{query}"
And these initial results, suggest 2-3 related search terms to find MORE relevant information.
Return ONLY a comma-separated list of search terms, no explanation.
Initial results: {[r.get("title", "") for r in first_hop[:3]]}"""
        try:
            expansion = await self.llm.generate(expansion_prompt, temperature=0.3, max_tokens=200)
            sub_queries = [q.strip() for q in expansion.split(",") if q.strip()]
            for sq in sub_queries[:3]:
                sq_vec = await self.embeddings.embed_text(sq)
                for col in (collections or list(self.vector_store.COLLECTIONS.keys()))[:3]:
                    results = await self.vector_store.search(sq_vec, col, top_k=2, query_text=sq)
                    for r in results:
                        if r["id"] not in seen_ids:
                            all_results.append(r)
                            seen_ids.add(r["id"])
        except Exception as e:
            logger.warning(f"Multi-hop expansion failed: {e}")

        all_results.sort(key=lambda x: x["score"], reverse=True)
        return all_results[:top_k]

    async def re_rank(self, query: str, results: list[dict], top_k: int = 5) -> list[dict]:
        if not results:
            return results
        scored = []
        for r in results:
            content = r.get("content", "")
            title = r.get("title", "")
            combined = f"{title} {content[:500]}"
            if not combined.strip():
                scored.append((r, r.get("score", 0)))
                continue
            prompt = f"""Query: {query}
Document: {combined[:800]}
Rate relevance from 0.0 to 1.0. Return ONLY a number."""
            try:
                relevance_str = await self.llm.generate(prompt, temperature=0.1, max_tokens=20)
                relevance = float(relevance_str.strip())
                relevance = max(0.0, min(1.0, relevance))
            except Exception:
                relevance = r.get("score", 0.5)
            scored.append((r, relevance * 0.7 + r.get("score", 0) * 0.3))
        scored.sort(key=lambda x: x[1], reverse=True)
        return [r for r, s in scored[:top_k]]

    async def generate_answer(
        self,
        query: str,
        results: list[dict],
        system_instruction: Optional[str] = None,
    ) -> RAGResult:
        if not results:
            return RAGResult(
                answer=f"I couldn't find specific information about '{query}' in the knowledge base. Please try rephrasing your question or check that the relevant data sources are connected.",
                sources=[],
                strategy="none",
                confidence=0.0,
            )

        context_parts = []
        for i, r in enumerate(results[:10]):
            source_type = r.get("source_type", "unknown")
            title = r.get("title", "Untitled")
            content = r.get("content", "")
            url = r.get("url", "")
            header = f"[{i+1}] Source: {source_type} | Title: {title}"
            if url:
                header += f" | URL: {url}"
            context_parts.append(f"{header}\n{content[:1500]}")

        context_str = "\n\n---\n\n".join(context_parts)
        instruction = system_instruction or "You are a helpful enterprise knowledge assistant."

        prompt = f"""Answer the question using ONLY the provided context. If the context doesn't contain relevant information, say so.

## Question
{query}

## Retrieved Context
{context_str}

## Instructions
1. Provide a clear, comprehensive answer based on the context.
2. Cite sources using [1], [2], etc. matching the source numbers above.
3. If the context is insufficient, say "I don't have enough information to answer this fully."
4. Be technical and precise.
5. If code is referenced, include relevant code snippets.

## Answer
"""
        answer = await self.llm.generate(
            prompt,
            system_prompt=instruction,
            temperature=0.2,
            max_tokens=4096,
        )

        sources = []
        for r in results[:10]:
            sources.append({
                "title": r.get("title", "Untitled"),
                "url": r.get("url", ""),
                "type": r.get("source_type", "unknown"),
                "relevance": round(r.get("score", 0), 3),
                "content_preview": r.get("content", "")[:200],
            })

        avg_score = sum(r.get("score", 0) for r in results[:10]) / max(len(results[:10]), 1)
        return RAGResult(answer=answer, sources=sources, strategy="rag", confidence=avg_score)

    async def run(
        self,
        query: str,
        strategy: str = "hybrid",
        top_k: int = 10,
        re_rank: bool = True,
        collections: Optional[list[str]] = None,
    ) -> RAGResult:
        results = await self.retrieve(query, strategy, top_k, collections)
        if re_rank and len(results) > 3:
            results = await self.re_rank(query, results, top_k=min(top_k, 10))
        return await self.generate_answer(query, results)
