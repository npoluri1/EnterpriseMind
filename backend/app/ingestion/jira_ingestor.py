"""Jira ingestion pipeline - issues, sprints, epics with cross-references."""

import logging
from typing import Optional

from app.ingestion.base import BaseIngestor
from app.connectors.jira_client import JiraClient

logger = logging.getLogger(__name__)


class JiraIngestor(BaseIngestor):
    """Ingests Jira issues, sprints, and epics."""

    def __init__(self, embeddings=None, vector_store=None, graph_store=None):
        super().__init__("jira", embeddings, vector_store, graph_store)
        self.client = JiraClient()

    async def sync(self):
        logger.info("Starting Jira full sync")
        projects = self.client.get_projects()
        issue_count = 0
        for project in projects:
            issues = self.client.get_issues(project)
            for issue in issues:
                await self._ingest_issue(issue)
                issue_count += 1
        logger.info(f"Jira sync done: {issue_count} issues")

    async def sync_delta(self):
        logger.info("Starting Jira delta sync")
        projects = self.client.get_projects()
        for project in projects:
            issues = self.client.get_issues(project, jql_extra="AND updated >= -24h")
            for issue in issues:
                await self._ingest_issue(issue)

    async def _ingest_issue(self, issue):
        content = (
            f"Summary: {issue.summary}\n"
            f"Description: {issue.description}\n"
            f"Status: {issue.status} | Priority: {issue.priority}\n"
            f"Assignee: {issue.assignee or 'Unassigned'} | Reporter: {issue.reporter}\n"
            f"Labels: {', '.join(issue.labels)}\n"
            f"Comments: {' | '.join(issue.comments)}\n"
            f"Sprint: {issue.sprint or 'None'}\n"
        )
        chunks = self.chunk_text(content)
        metadata = {
            "project": issue.project,
            "issuetype": issue.issuetype,
            "status": issue.status,
            "priority": issue.priority,
            "assignee": issue.assignee,
            "reporter": issue.reporter,
            "sprint": issue.sprint,
            "epic_link": issue.epic_link,
            "fix_versions": issue.fix_versions,
            "components": issue.components,
        }
        await self.ingest_chunks(
            collection="jira",
            source_type="jira",
            source_id=issue.key,
            chunks=chunks,
            title=f"[{issue.key}] {issue.summary}",
            metadata=metadata,
            tags=[issue.issuetype, issue.status, issue.project] + (["epic"] if issue.epic_link else []),
            url=f"{self.client.settings.jira_url}/browse/{issue.key}",
        )
        # Link to epic
        if issue.epic_link:
            await self.link_entities(
                from_type="JiraIssue",
                from_id=issue.key,
                to_type="JiraEpic",
                to_id=issue.epic_link,
                context=f"Issue {issue.key} belongs to epic {issue.epic_link}",
            )
        # Link to parent
        if issue.parent_key:
            await self.link_entities(
                from_type="JiraIssue",
                from_id=issue.key,
                to_type="JiraIssue",
                to_id=issue.parent_key,
                context=f"{issue.key} is a sub-task of {issue.parent_key}",
            )
        # Link to linked issues
        for rel, keys in issue.linked_issues.items():
            for linked_key in keys:
                await self.link_entities(
                    from_type="JiraIssue",
                    from_id=issue.key,
                    to_type="JiraIssue",
                    to_id=linked_key,
                    context=f"{rel} {linked_key}",
                )
