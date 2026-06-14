"""LLM service - abstraction over Bedrock/OpenAI/Anthropic with fallback."""

import json
import logging
from typing import Optional
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import get_settings

logger = logging.getLogger(__name__)


class LLMService:
    """Unified LLM interface with provider fallback: Bedrock -> Anthropic -> OpenAI."""

    def __init__(self):
        self.settings = get_settings()
        self._client = None
        self._provider = "bedrock"
        self._init_client()

    def _init_client(self):
        if self.settings.aws_access_key_id:
            try:
                import boto3
                session = boto3.Session(
                    aws_access_key_id=self.settings.aws_access_key_id,
                    aws_secret_access_key=self.settings.aws_secret_access_key,
                    region_name=self.settings.aws_region,
                )
                self._client = session.client("bedrock-runtime")
                self._provider = "bedrock"
                logger.info("LLM: using AWS Bedrock")
                return
            except Exception as e:
                logger.warning(f"Bedrock init failed: {e}")

        if self.settings.anthropic_api_key:
            try:
                import anthropic
                self._client = anthropic.Anthropic(api_key=self.settings.anthropic_api_key)
                self._provider = "anthropic"
                logger.info("LLM: using Anthropic direct")
                return
            except Exception as e:
                logger.warning(f"Anthropic init failed: {e}")

        if self.settings.openai_api_key:
            try:
                from openai import OpenAI
                self._client = OpenAI(api_key=self.settings.openai_api_key)
                self._provider = "openai"
                logger.info("LLM: using OpenAI")
                return
            except Exception as e:
                logger.warning(f"OpenAI init failed: {e}")

        logger.warning("No LLM provider configured; using mock")
        self._provider = "mock"

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    async def generate(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.3,
        max_tokens: int = 4096,
    ) -> str:
        if self._provider == "mock":
            return f"[Mock LLM] Response for: {prompt[:100]}..."

        if self._provider == "bedrock":
            return await self._generate_bedrock(prompt, system_prompt, temperature, max_tokens)
        elif self._provider == "anthropic":
            return await self._generate_anthropic(prompt, system_prompt, temperature, max_tokens)
        elif self._provider == "openai":
            return await self._generate_openai(prompt, system_prompt, temperature, max_tokens)

    async def _generate_bedrock(self, prompt, system_prompt, temperature, max_tokens):
        import asyncio
        body = {
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": max_tokens,
            "temperature": temperature,
            "messages": [{"role": "user", "content": prompt}],
        }
        if system_prompt:
            body["system"] = system_prompt
        response = await asyncio.to_thread(
            self._client.invoke_model,
            modelId=self.settings.bedrock_model_id,
            contentType="application/json",
            body=json.dumps(body),
        )
        result = json.loads(response["body"].read())
        return result["content"][0]["text"]

    async def _generate_anthropic(self, prompt, system_prompt, temperature, max_tokens):
        kwargs = {
            "model": self.settings.anthropic_model,
            "max_tokens": max_tokens,
            "temperature": temperature,
            "messages": [{"role": "user", "content": prompt}],
        }
        if system_prompt:
            kwargs["system"] = system_prompt
        response = self._client.messages.create(**kwargs)
        return response.content[0].text

    async def _generate_openai(self, prompt, system_prompt, temperature, max_tokens):
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})
        response = self._client.chat.completions.create(
            model=self.settings.openai_model,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        return response.choices[0].message.content

    async def generate_structured(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
    ) -> dict:
        """Generate JSON-structured output from LLM."""
        sp = (system_prompt or "") + "\nRespond ONLY with valid JSON. No explanation."
        result = await self.generate(prompt, system_prompt=sp, temperature=0.1, max_tokens=4096)
        import json, re
        match = re.search(r'(\{.*\}|\[.*\])', result, re.DOTALL)
        if match and match.group(1).strip().startswith(("{", "[")):
            try:
                return json.loads(match.group(1))
            except json.JSONDecodeError:
                pass
        return {"raw": result}
