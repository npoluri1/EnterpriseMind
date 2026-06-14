"""Tests for the LangGraph supervisor agent."""

from unittest.mock import AsyncMock

import pytest


class TestAgentState:
    def test_agent_state_structure(self):
        from app.agents.supervisor import AgentState
        expected_keys = {
            "query", "query_type", "user_id", "session_id", "context",
            "retrieved_docs", "diagram_results", "code_results",
            "jira_results", "db_results", "onprem_results", "cloud_results",
            "cross_references", "final_answer", "sources", "error",
        }
        annotations = AgentState.__annotations__
        assert expected_keys.issubset(set(annotations.keys()))


class TestSupervisorClassification:
    @pytest.mark.asyncio
    async def test_classify_doc_query(self, mock_llm, mock_vector_store, mock_graph_store):
        mock_llm.generate = AsyncMock(return_value="doc")
        from app.agents.supervisor import SupervisorAgent
        agent = SupervisorAgent(llm=mock_llm, embeddings=mock_llm,
                                vector_store=mock_vector_store, graph_store=mock_graph_store)
        result = await agent._classify_query({
            "query": "What is the architecture?",
            "query_type": "",
            "user_id": None,
            "session_id": "test",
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
        })
        assert result["query_type"] == "doc"

    @pytest.mark.asyncio
    async def test_classify_fallback_to_multi(self, mock_llm, mock_vector_store, mock_graph_store):
        mock_llm.generate = AsyncMock(return_value="unknown_type")
        from app.agents.supervisor import SupervisorAgent
        agent = SupervisorAgent(llm=mock_llm, embeddings=mock_llm,
                                vector_store=mock_vector_store, graph_store=mock_graph_store)
        result = await agent._classify_query({
            "query": "random text",
            "query_type": "",
            "user_id": None,
            "session_id": "test",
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
        })
        assert result["query_type"] == "multi"

    def test_route_query(self, mock_llm, mock_vector_store, mock_graph_store):
        from app.agents.supervisor import SupervisorAgent
        agent = SupervisorAgent(llm=mock_llm, embeddings=mock_llm,
                                vector_store=mock_vector_store, graph_store=mock_graph_store)
        assert agent._route_query({"query_type": "doc"}) == "doc"
        assert agent._route_query({"query_type": "multi"}) == "multi"
        assert agent._route_query({"query_type": "general"}) == "general"
        assert agent._route_query({"query_type": "code"}) == "code"
        assert agent._route_query({}) == "general"


class TestSupervisorAgentRun:
    @pytest.mark.asyncio
    async def test_chat_with_mock_llm(self, mock_llm, mock_embeddings,
                                       mock_vector_store, mock_graph_store):
        from app.agents.supervisor import SupervisorAgent
        agent = SupervisorAgent(
            llm=mock_llm,
            embeddings=mock_embeddings,
            vector_store=mock_vector_store,
            graph_store=mock_graph_store,
        )
        result = await agent.chat("Test query", session_id="test-session")
        assert "query" in result
        assert "answer" in result
        assert result["query"] == "Test query"

    @pytest.mark.asyncio
    async def test_chat_returns_context_count(self, mock_llm, mock_embeddings,
                                               mock_vector_store, mock_graph_store):
        from app.agents.supervisor import SupervisorAgent
        agent = SupervisorAgent(
            llm=mock_llm,
            embeddings=mock_embeddings,
            vector_store=mock_vector_store,
            graph_store=mock_graph_store,
        )
        result = await agent.chat("Test query")
        assert "context_count" in result
        counts = result["context_count"]
        for key in ("docs", "diagrams", "code", "jira", "database", "onprem", "cloud", "cross_refs"):
            assert key in counts
