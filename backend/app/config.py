"""EnterpriseMind configuration - loaded from environment variables."""

from pydantic_settings import BaseSettings
from typing import Optional
from functools import lru_cache


class Settings(BaseSettings):
    # General
    app_name: str = "EnterpriseMind"
    app_version: str = "2.0.0"
    debug: bool = False
    log_level: str = "INFO"
    secret_key: str = "change-me"
    local_mode: bool = False

    # LLM - AWS Bedrock (primary)
    aws_region: str = "ap-southeast-1"
    aws_access_key_id: Optional[str] = None
    aws_secret_access_key: Optional[str] = None
    bedrock_model_id: str = "anthropic.claude-sonnet-4-20250514"
    bedrock_embedding_model_id: str = "cohere.embed-multilingual-v3"

    # LLM - OpenAI
    openai_api_key: Optional[str] = None
    openai_model: str = "gpt-4o-mini"

    # LLM - Anthropic
    anthropic_api_key: Optional[str] = None
    anthropic_model: str = "claude-sonnet-4-20250514"

    # LLM - Google Gemini
    gemini_api_key: Optional[str] = None

    # LLM - Groq (Free tier)
    groq_api_key: Optional[str] = None

    # LLM - DeepSeek
    deepseek_api_key: Optional[str] = None

    # LLM - Together AI
    together_api_key: Optional[str] = None

    # LLM - Mistral
    mistral_api_key: Optional[str] = None

    # LLM - Cohere
    cohere_api_key: Optional[str] = None

    # LLM - HuggingFace
    huggingface_api_key: Optional[str] = None

    # LLM - Ollama (local)
    ollama_base_url: str = "http://localhost:11434"

    # Vector DB - Milvus or ChromeDB/local
    milvus_host: str = "localhost"
    milvus_port: int = 19530
    milvus_alias: str = "default"
    milvus_collection_prefix: str = "enterprisemind_"
    use_chromadb: bool = False
    chromadb_path: str = ""

    # PostgreSQL or SQLite (local mode)
    postgres_host: str = "localhost"
    postgres_port: int = 5432
    postgres_db: str = "enterprisemind"
    postgres_user: str = "enterprisemind"
    postgres_password: str = "enterprisemind"
    database_url: str = ""

    # Neo4j or local JSON graph store
    neo4j_uri: str = "bolt://localhost:7687"
    neo4j_user: str = "neo4j"
    neo4j_password: str = "enterprisemind"
    graph_store_path: str = ""

    # Redis or in-memory cache
    redis_host: str = "localhost"
    redis_port: int = 6379
    redis_db: int = 0
    redis_password: Optional[str] = None
    use_in_memory_cache: bool = False

    # Confluence
    confluence_url: Optional[str] = None
    confluence_username: Optional[str] = None
    confluence_api_token: Optional[str] = None
    confluence_spaces: str = "ALL"
    confluence_sync_interval_hours: int = 24

    # Jira
    jira_url: Optional[str] = None
    jira_username: Optional[str] = None
    jira_api_token: Optional[str] = None
    jira_projects: str = "ALL"
    jira_sync_interval_hours: int = 6

    # GitHub
    github_token: Optional[str] = None
    github_organization: Optional[str] = None
    github_repos: str = "ALL"
    github_sync_interval_hours: int = 6

    # GitLab
    gitlab_url: Optional[str] = None
    gitlab_token: Optional[str] = None
    gitlab_group: Optional[str] = None
    gitlab_projects: str = "ALL"
    gitlab_sync_interval_hours: int = 6

    # Database Connectors
    db_connection_strings: Optional[str] = None
    db_sync_interval_hours: int = 24

    # On-Prem
    onprem_dev_host: Optional[str] = None
    onprem_dev_user: Optional[str] = None
    onprem_sit_host: Optional[str] = None
    onprem_sit_user: Optional[str] = None
    onprem_ft_host: Optional[str] = None
    onprem_ft_user: Optional[str] = None
    onprem_dr_host: Optional[str] = None
    onprem_dr_user: Optional[str] = None
    onprem_prod_host: Optional[str] = None
    onprem_prod_user: Optional[str] = None
    onprem_key_path: str = "~/.ssh/id_rsa"
    onprem_sync_interval_hours: int = 12

    # AWS Cloud
    aws_accounts: Optional[str] = None
    aws_role_arn_dev: Optional[str] = None
    aws_role_arn_staging: Optional[str] = None
    aws_role_arn_prod: Optional[str] = None
    aws_sync_interval_hours: int = 12

    # Azure Cloud
    azure_tenant_id: Optional[str] = None
    azure_client_id: Optional[str] = None
    azure_client_secret: Optional[str] = None
    azure_subscriptions: str = "ALL"
    azure_sync_interval_hours: int = 12

    # GCP Cloud
    gcp_project_ids: Optional[str] = None
    gcp_service_account_path: Optional[str] = None
    gcp_sync_interval_hours: int = 12

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    return Settings()
