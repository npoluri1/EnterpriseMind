"""Tests for app configuration."""

import os
from unittest.mock import patch

import pytest


class TestSettings:
    def test_default_values(self):
        from app.config import get_settings
        get_settings.cache_clear()
        settings = get_settings()
        assert settings.app_name == "EnterpriseMind"
        assert settings.app_version == "1.0.0"
        assert settings.milvus_host == "localhost"
        assert settings.milvus_port == 19530

    def test_env_var_override(self):
        with patch.dict(os.environ, {"app_name": "EnterpriseMind-Test", "debug": "true"}, clear=False):
            from app.config import get_settings
            get_settings.cache_clear()
            settings = get_settings()
            assert settings.app_name == "EnterpriseMind-Test"
            assert settings.debug is True
            get_settings.cache_clear()

    def test_secret_key_default(self):
        from app.config import get_settings
        settings = get_settings()
        assert settings.secret_key is not None

    def test_bedrock_default_model(self):
        from app.config import get_settings
        settings = get_settings()
        assert "claude" in settings.bedrock_model_id
