"""Supervisor agent - the main orchestrator using LangGraph StateGraph.
Routes queries to specialist agents and assembles unified responses.
"""

import json
import logging
from typing import Annotated, Literal, Optional, TypedDict

from langgraph.graph import StateGraph, END
from langgraph.checkpoint.memory import MemorySaver

from app.core.llm import LLMService
from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService
from app.core.graph_store import GraphStoreService
from app.core.enhanced_llm import EnhancedLLMService
from app.agents.rag_agent import RAGAgent
from app.agents.diagram_agent import DiagramAgent
from app.agents.code_agent import CodeAgent
from app.agents.jira_agent import JiraAgent
from app.agents.database_agent import DatabaseAgent
from app.agents.onprem_agent import OnPremAgent
from app.agents.cloud_agent import CloudAgent

logger = logging.getLogger(__name__)


class AgentState(TypedDict):
    query: str
    query_type: str          # doc / diagram / code / jira / db / onprem / cloud / general
    user_id: Optional[str]
    session_id: str
    context: list[dict]
    retrieved_docs: list[dict]
    diagram_results: list[dict]
    code_results: list[dict]
    jira_results: list[dict]
    db_results: list[dict]
    onprem_results: list[dict]
    cloud_results: list[dict]
    cross_references: list[dict]
    final_answer: str
    sources: list[dict]
    error: Optional[str]


class SupervisorAgent:
    """Orchestrates query routing, specialist agent dispatch,
    cross-reference linking, and final answer assembly.
    """

    def __init__(
        self,
        llm: Optional[LLMService] = None,
        embeddings: Optional[EmbeddingService] = None,
        vector_store: Optional[VectorStoreService] = None,
        graph_store: Optional[GraphStoreService] = None,
        enhanced_llm: Optional[EnhancedLLMService] = None,
    ):
        self.llm = llm or LLMService()
        self.enhanced_llm = enhanced_llm or EnhancedLLMService()
        self.embeddings = embeddings or EmbeddingService()
        self.vector_store = vector_store or VectorStoreService()
        self.graph_store = graph_store or GraphStoreService()

        # Specialist agents
        self.rag_agent = RAGAgent(self.llm, self.embeddings, self.vector_store)
        self.diagram_agent = DiagramAgent(self.llm, self.embeddings, self.vector_store)
        self.code_agent = CodeAgent(self.llm, self.embeddings, self.vector_store)
        self.jira_agent = JiraAgent(self.llm, self.embeddings, self.vector_store)
        self.database_agent = DatabaseAgent(self.llm, self.embeddings, self.vector_store)
        self.onprem_agent = OnPremAgent(self.llm, self.embeddings, self.vector_store)
        self.cloud_agent = CloudAgent(self.llm, self.embeddings, self.vector_store)

        # Build the LangGraph
        self.graph = self._build_graph()
        self.memory = MemorySaver()
        self.app = self.graph.compile(checkpointer=self.memory)

    def _build_graph(self) -> StateGraph:
        graph = StateGraph(AgentState)

        # Nodes
        graph.add_node("classify", self._classify_query)
        graph.add_node("rag_search", self._run_rag)
        graph.add_node("diagram_search", self._run_diagram)
        graph.add_node("code_search", self._run_code)
        graph.add_node("jira_search", self._run_jira)
        graph.add_node("db_search", self._run_db)
        graph.add_node("onprem_search", self._run_onprem)
        graph.add_node("cloud_search", self._run_cloud)
        graph.add_node("cross_reference", self._run_cross_reference)
        graph.add_node("assemble", self._assemble_answer)

        # Edges
        graph.set_entry_point("classify")
        graph.add_conditional_edges(
            "classify",
            self._route_query,
            {
                "doc": "rag_search",
                "diagram": "diagram_search",
                "code": "code_search",
                "jira": "jira_search",
                "db": "db_search",
                "onprem": "onprem_search",
                "cloud": "cloud_search",
                "general": "rag_search",  # fallback to RAG
                "multi": "rag_search",    # start with RAG, others follow
            }
        )

        # All specialist agents go to cross_reference then assemble
        default_path = ["cross_reference", "assemble", END]
        for node in ["rag_search", "diagram_search", "code_search",
                     "jira_search", "db_search", "onprem_search", "cloud_search"]:
            graph.add_edge(node, "cross_reference")
        graph.add_edge("cross_reference", "assemble")
        graph.add_edge("assemble", END)

        return graph

    async def _classify_query(self, state: AgentState) -> dict:
        """Classify the query type using LLM."""

        query = state["query"]
        prompt = f"""Classify this user query into ONE of these types:
- doc: Questions about documentation, architecture, design, concepts (Confluence)
- diagram: Questions about diagrams, architecture images, flowcharts
- code: Questions about source code, configs, code logic, code quality
- jira: Questions about tickets, issues, sprints, epics, bugs, stories
- db: Questions about database schemas, tables, columns, queries
- onprem: Questions about on-prem servers, services, environments (dev/sit/ft/dr/prod)
- cloud: Questions about cloud resources (AWS/Azure/GCP)
- general: General knowledge questions, how things work
- multi: Questions spanning multiple domains

Query: {query}

Respond with ONLY the type word, nothing else."""

        try:
            result = await self.llm.generate(prompt, temperature=0.1, max_tokens=20)
            qtype = result.strip().lower().strip("'\"")
        except Exception as e:
            logger.warning(f"LLM classify failed, using rule-based: {e}")
            qtype = self._rule_classify(query)

        if qtype not in {"doc", "diagram", "code", "jira", "db", "onprem", "cloud", "general", "multi"}:
            qtype = "multi"  # broad search

        logger.info(f"Classified query as: {qtype}")

        return {
            "query_type": qtype,
            "retrieved_docs": [],
            "diagram_results": [],
            "code_results": [],
            "jira_results": [],
            "db_results": [],
            "onprem_results": [],
            "cloud_results": [],
            "cross_references": [],
            "sources": [],
            "error": None,
        }

    def _rule_classify(self, query: str) -> str:
        q = query.lower()
        if any(w in q for w in ["diagram", "architecture", "flowchart", "image", "visual"]):
            return "diagram"
        if any(w in q for w in ["code", "source", "function", "class", "api", "endpoint", "config", "github", "gitlab"]):
            return "code"
        if any(w in q for w in ["jira", "ticket", "epic", "sprint", "issue", "bug", "story"]):
            return "jira"
        if any(w in q for w in ["database", "table", "schema", "column", "query", "sql", "db"]):
            return "db"
        if any(w in q for w in ["onprem", "on-prem", "server", "sit", "dev", "ft", "dr", "prod"]):
            return "onprem"
        if any(w in q for w in ["aws", "azure", "gcp", "cloud", "ec2", "s3", "lambda", "resource"]):
            return "cloud"
        if any(w in q for w in ["doc", "confluence", "readme", "wiki", "design", "documentation"]):
            return "doc"
        return "multi"

    def _route_query(self, state: AgentState) -> str:
        qtype = state.get("query_type", "general")
        if qtype == "multi":
            return "multi"
        return qtype

    async def _run_rag(self, state: AgentState) -> dict:
        result = await self.rag_agent.run(state["query"])
        state["retrieved_docs"] = result.get("documents", [])
        state["context"].append({"agent": "rag", "result": result})
        return {"retrieved_docs": result.get("documents", [])}

    async def _run_diagram(self, state: AgentState) -> dict:
        result = await self.diagram_agent.run(state["query"])
        state["diagram_results"] = result.get("diagrams", [])
        state["context"].append({"agent": "diagram", "result": result})
        return {"diagram_results": result.get("diagrams", [])}

    async def _run_code(self, state: AgentState) -> dict:
        result = await self.code_agent.run(state["query"])
        state["code_results"] = result.get("code", [])
        state["context"].append({"agent": "code", "result": result})
        return {"code_results": result.get("code", [])}

    async def _run_jira(self, state: AgentState) -> dict:
        result = await self.jira_agent.run(state["query"])
        state["jira_results"] = result.get("issues", [])
        state["context"].append({"agent": "jira", "result": result})
        return {"jira_results": result.get("issues", [])}

    async def _run_db(self, state: AgentState) -> dict:
        result = await self.database_agent.run(state["query"])
        state["db_results"] = result.get("schemas", [])
        state["context"].append({"agent": "database", "result": result})
        return {"db_results": result.get("schemas", [])}

    async def _run_onprem(self, state: AgentState) -> dict:
        result = await self.onprem_agent.run(state["query"])
        state["onprem_results"] = result.get("servers", [])
        state["context"].append({"agent": "onprem", "result": result})
        return {"onprem_results": result.get("servers", [])}

    async def _run_cloud(self, state: AgentState) -> dict:
        result = await self.cloud_agent.run(state["query"])
        state["cloud_results"] = result.get("resources", [])
        state["context"].append({"agent": "cloud", "result": result})
        return {"cloud_results": result.get("resources", [])}

    async def _run_cross_reference(self, state: AgentState) -> dict:
        """Find cross-references between entities across all platforms."""
        all_content = []
        for lst_key in ["retrieved_docs", "diagram_results", "code_results",
                        "jira_results", "db_results", "onprem_results", "cloud_results"]:
            for item in state.get(lst_key, []):
                content = item.get("content", item.get("title", ""))
                if content and len(str(content)) > 20:
                    all_content.append(str(content))

        cross_refs = []
        for content in all_content[:5]:
            import re
            # Find Jira keys
            jira_keys = re.findall(r'([A-Z]{2,}-\d+)', content)
            for key in jira_keys:
                cross_refs.append({"type": "jira", "id": key, "context": content[:200]})
            # Find GitHub repo references
            repo_refs = re.findall(r'([\w-]+/[\w.-]+)', content)
            for ref in repo_refs[:3]:
                cross_refs.append({"type": "github_repo", "id": ref, "context": content[:200]})

        state["cross_references"] = cross_refs
        return {"cross_references": cross_refs}

    async def _assemble_answer(self, state: AgentState) -> dict:
        """Assemble final answer from all agent results with citations."""
        all_sources = []
        answer_parts = []

        # Collect from all agents
        for lst_key, label in [
            ("retrieved_docs", "📄 Documentation"),
            ("diagram_results", "📊 Diagrams"),
            ("code_results", "💻 Code"),
            ("jira_results", "🎫 Jira"),
            ("db_results", "🗄️ Database"),
            ("onprem_results", "🏢 On-Prem"),
            ("cloud_results", "☁️ Cloud"),
        ]:
            items = state.get(lst_key, [])
            for item in items[:5]:
                url = item.get("url", "")
                title = item.get("title", item.get("name", ""))
                content = item.get("content", "")
                score = item.get("score", 0)
                if url:
                    all_sources.append({
                        "title": title,
                        "url": url,
                        "type": label,
                        "relevance": round(score, 3) if score else 0,
                    })
                if content:
                    answer_parts.append(f"[{label}] {title}\n{content[:500]}")

        # Build prompt
        context_text = "\n\n".join(answer_parts[:10]) if answer_parts else "No specific results found."
        cross_ref_text = "\n".join([
            f"  - {cr['type']}: {cr['id']}" for cr in state.get("cross_references", [])[:10]
        ])

        prompt = f"""You are an Enterprise Knowledge Intelligence system for a company.
Answer the following question using the retrieved information and cross-references.

## Question
{state["query"]}

## Retrieved Information
{context_text}

## Cross-References (related entities across platforms)
{cross_ref_text if cross_ref_text else "None found"}

## Instructions
1. Provide a clear, comprehensive answer.
2. Cite sources with their titles.
3. If diagrams are available, mention them.
4. If cross-references exist (e.g., "This doc links to Jira ticket XYZ"), include them.
5. If the question spans environments (dev/sit/ft/dr/prod), address each.
6. If you don't find relevant info, say so honestly.
7. Use technical but accessible language for the whole company.
"""

        try:
            # Use enhanced_llm (LiteLLM + ModelRegistry) for proper model-aware generation
            final_answer = await self.enhanced_llm.generate(
                prompt,
                system_prompt="You are a helpful enterprise knowledge assistant. Always cite sources.",
                temperature=0.2,
                max_tokens=4096,
            )
            # If the LLM returned an error string, treat as failure and format directly
            if final_answer.startswith("[Error]"):
                logger.warning(f"EnhancedLLM returned error, formatting results directly")
                final_answer = self._format_direct_answer(state["query"], answer_parts, all_sources, state.get("cross_references", []))
        except Exception as e:
            logger.warning(f"LLM generate failed for answer, formatting directly: {e}")
            final_answer = self._format_direct_answer(state["query"], answer_parts, all_sources, state.get("cross_references", []))

        return {
            "final_answer": final_answer,
            "sources": all_sources[:15],
        }

    def _format_direct_answer(self, query: str, answer_parts: list, sources: list, cross_refs: list) -> str:
        """Format answer directly from retrieved results without LLM."""
        lines = [f"I searched for: **{query}**", ""]
        if sources:
            lines.append(f"Found **{len(sources)}** relevant results:")
            lines.append("")
            for s in sources[:8]:
                lines.append(f"- **{s['title']}**  ·  {s['type']}")
                if s.get("url"):
                    lines.append(f"  {s['url']}")
        else:
            lines.append("No results found in the connected knowledge sources.")
            lines.append("Try connecting data sources via **Admin > Hub**, or rephrase your question.")
        
        if cross_refs:
            lines.append("")
            lines.append(f"**Cross-references ({len(cross_refs)} found):**")
            for cr in cross_refs[:5]:
                lines.append(f"- {cr['type']}: {cr['id']}")
        
        lines.append("")
        lines.append("---")
        lines.append("💡 *Responses improve when you connect data sources. Go to Admin > Hub to add Confluence, Jira, GitHub, databases, and more.*")
        return "\n".join(lines)

    async def chat(self, query: str, session_id: str = "default") -> dict:
        """Main entry point for a user query.
        Returns answer with sources and cross-references.
        """
        initial_state: AgentState = {
            "query": query,
            "query_type": "",
            "user_id": None,
            "session_id": session_id,
            "context": [],
            "retrieved_docs": [],
            "diagram_results": [],
            "code_results": [],
            "jira_results": [],
            "db_results": [],
            "onprem_results": [],
            "cloud_results": [],
            "cross_references": [],
            "final_answer": "",
            "sources": [],
            "error": None,
        }

        config = {"configurable": {"thread_id": session_id}}
        try:
            result = await self.app.ainvoke(initial_state, config)
        except Exception as e:
            logger.error(f"LangGraph execution failed: {e}", exc_info=True)
            fallback = self._format_direct_answer(query, [], [], [])
            return {
                "query": query,
                "answer": fallback,
                "query_type": "general",
                "sources": [],
                "cross_references": [],
                "context_count": {},
            }

        # Success path - return the LangGraph result
        typed = result.get("query_type", "general")
        sources = result.get("sources", [])
        answer = result.get("final_answer", "")
        cross_refs = result.get("cross_references", [])

        return {
            "query": query,
            "answer": answer if answer else self._format_direct_answer(query, [], sources, cross_refs),
            "query_type": typed,
            "sources": sources[:15],
            "cross_references": cross_refs[:10],
            "context_count": {k: len(v) for k, v in result.items() if isinstance(v, list)},
        }
