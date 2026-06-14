"""Tests for LLM service."""

import pytest


class TestLLMService:
    @pytest.mark.asyncio
    async def test_mock_mode(self):
        from app.core.llm import LLMService
        service = LLMService()
        assert service._provider == "mock"
        result = await service.generate("Hello")
        assert "[Mock LLM]" in result
        assert "Hello" in result

    @pytest.mark.asyncio
    async def test_generate_empty_prompt(self):
        from app.core.llm import LLMService
        service = LLMService()
        result = await service.generate("")
        assert "[Mock LLM]" in result

    @pytest.mark.asyncio
    async def test_generate_with_system_prompt(self):
        from app.core.llm import LLMService
        service = LLMService()
        result = await service.generate("Hi", system_prompt="Be helpful")
        assert "[Mock LLM]" in result

    @pytest.mark.asyncio
    async def test_generate_structured(self):
        from app.core.llm import LLMService
        service = LLMService()
        result = await service.generate_structured("Show me JSON")
        assert "raw" in result

    @pytest.mark.asyncio
    async def test_mock_with_different_temperatures(self):
        from app.core.llm import LLMService
        service = LLMService()
        r1 = await service.generate("test", temperature=0.1)
        r2 = await service.generate("test", temperature=1.0)
        assert "[Mock LLM]" in r1
        assert "[Mock LLM]" in r2
