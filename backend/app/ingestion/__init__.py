"""Ingestion pipelines for all platforms."""

from app.ingestion.base import BaseIngestor, IngestorRegistry
from app.ingestion.confluence_ingestor import ConfluenceIngestor
from app.ingestion.jira_ingestor import JiraIngestor
from app.ingestion.github_ingestor import GitHubIngestor
from app.ingestion.gitlab_ingestor import GitLabIngestor
from app.ingestion.database_ingestor import DatabaseIngestor
from app.ingestion.onprem_ingestor import OnPremIngestor
from app.ingestion.cloud_ingestor import CloudIngestor

__all__ = [
    "BaseIngestor", "IngestorRegistry",
    "ConfluenceIngestor", "JiraIngestor", "GitHubIngestor", "GitLabIngestor",
    "DatabaseIngestor", "OnPremIngestor", "CloudIngestor",
]
