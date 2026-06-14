"""Data models for all integrated platforms."""

from app.models.confluence import ConfluencePage, ConfluenceAttachment, DiagramMetadata
from app.models.jira import JiraIssue, JiraSprint, JiraEpic
from app.models.github import GitHubRepo, GitHubFile, GitHubPR, GitHubWorkflow
from app.models.gitlab import GitLabProject, GitLabFile, GitLabMR, GitLabPipeline
from app.models.database import (
    DatabaseConnection,
    TableSchema,
    ColumnSchema,
    QueryResult,
)
from app.models.onprem import OnPremServer, EnvironmentType, ServiceConfig, DeploymentInfo
from app.models.cloud import (
    CloudProvider,
    AWSResource,
    AzureResource,
    GCPResource,
    CloudAccount,
)

__all__ = [
    "ConfluencePage", "ConfluenceAttachment", "DiagramMetadata",
    "JiraIssue", "JiraSprint", "JiraEpic",
    "GitHubRepo", "GitHubFile", "GitHubPR", "GitHubWorkflow",
    "GitLabProject", "GitLabFile", "GitLabMR", "GitLabPipeline",
    "DatabaseConnection", "TableSchema", "ColumnSchema", "QueryResult",
    "OnPremServer", "EnvironmentType", "ServiceConfig", "DeploymentInfo",
    "CloudProvider", "AWSResource", "AzureResource", "GCPResource", "CloudAccount",
]
