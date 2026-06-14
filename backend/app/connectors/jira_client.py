"""Jira API client - fetches issues, sprints, epics."""

import logging
from datetime import datetime
from typing import Optional
from atlassian import Jira

from app.config import get_settings
from app.models.jira import JiraIssue, JiraSprint, JiraEpic

logger = logging.getLogger(__name__)


class JiraClient:
    """Client for Atlassian Jira Cloud / Server API."""

    def __init__(self):
        self.settings = get_settings()
        self.client = Jira(
            url=self.settings.jira_url or "",
            username=self.settings.jira_username,
            password=self.settings.jira_api_token,
            cloud=True,
        )

    def get_projects(self) -> list[str]:
        projects = self.client.get_projects()
        if self.settings.jira_projects == "ALL":
            return [p["key"] for p in projects]
        return self.settings.jira_projects.split(",")

    def get_issues(self, project: str, jql_extra: str = "", max_results: int = 500) -> list[JiraIssue]:
        jql = f"project = {project} {jql_extra}"
        issues = []
        start_at = 0
        while True:
            results = self.client.jql(
                jql,
                startAt=start_at,
                maxResults=100,
                fields=[
                    "summary", "description", "status", "priority", "assignee",
                    "reporter", "created", "updated", "resolution", "fixVersions",
                    "labels", "components", "sprint", "epic", "parent", "comment",
                    "attachment", "issuelinks", "issuetype",
                ],
            )
            for issue in results.get("issues", []):
                parsed = self._parse_issue(issue)
                if parsed:
                    issues.append(parsed)
            total = results.get("total", 0)
            start_at += 100
            if start_at >= total or start_at >= max_results:
                break
        return issues

    def get_issue(self, issue_key: str) -> Optional[JiraIssue]:
        try:
            data = self.client.get_issue(issue_key)
            return self._parse_issue(data)
        except Exception as e:
            logger.error(f"Failed to get issue {issue_key}: {e}")
            return None

    def _parse_issue(self, data: dict) -> Optional[JiraIssue]:
        try:
            fields = data.get("fields", {})
            comments = [
                c["body"] for c in fields.get("comment", {}).get("comments", [])
            ] if fields.get("comment") else []
            linked = {}
            for link in fields.get("issuelinks", []):
                rel = link.get("type", {}).get("outward", "relates to")
                if link.get("outwardIssue"):
                    linked.setdefault(rel, []).append(link["outwardIssue"]["key"])
                if link.get("inwardIssue"):
                    linked.setdefault(rel, []).append(link["inwardIssue"]["key"])
            return JiraIssue(
                id=str(data["id"]),
                key=data["key"],
                project=fields.get("project", {}).get("key", ""),
                issuetype=fields.get("issuetype", {}).get("name", ""),
                summary=fields.get("summary", ""),
                description=fields.get("description", "") or "",
                status=fields.get("status", {}).get("name", ""),
                priority=fields.get("priority", {}).get("name", ""),
                assignee=fields.get("assignee", {}).get("displayName") if fields.get("assignee") else None,
                reporter=fields.get("reporter", {}).get("displayName", ""),
                created=datetime.fromisoformat(fields["created"].replace("Z", "+00:00")) if fields.get("created") else datetime.utcnow(),
                updated=datetime.fromisoformat(fields["updated"].replace("Z", "+00:00")) if fields.get("updated") else datetime.utcnow(),
                resolution=fields.get("resolution", {}).get("name") if fields.get("resolution") else None,
                fix_versions=[v["name"] for v in fields.get("fixVersions", [])],
                labels=fields.get("labels", []),
                components=[c["name"] for c in fields.get("components", [])],
                sprint=fields.get("sprint", {}).get("name") if fields.get("sprint") else None,
                epic_link=fields.get("epic", {}).get("key") if fields.get("epic") else None,
                parent_key=fields.get("parent", {}).get("key") if fields.get("parent") else None,
                comments=comments,
                attachments=[a["filename"] for a in fields.get("attachment", [])],
                linked_issues=linked,
            )
        except Exception as e:
            logger.error(f"Failed to parse issue {data.get('key', '?')}: {e}")
            return None

    def get_sprints(self, board_id: str) -> list[JiraSprint]:
        results = self.client.get_all_sprints(board_id)
        sprints = []
        for s in results.get("values", []):
            sprints.append(JiraSprint(
                id=str(s["id"]),
                name=s["name"],
                board_id=board_id,
                board_name=s.get("originBoardId", ""),
                goal=s.get("goal", "") or "",
                start_date=datetime.fromisoformat(s["startDate"].replace("Z", "+00:00")) if s.get("startDate") else None,
                end_date=datetime.fromisoformat(s["endDate"].replace("Z", "+00:00")) if s.get("endDate") else None,
                state=s.get("state", ""),
            ))
        return sprints

    def get_boards(self) -> list[dict]:
        return self.client.get_all_boards().get("values", [])

    def search_issues(self, jql: str, max_results: int = 50) -> list[JiraIssue]:
        return self.get_issues("", jql_extra=f"AND ({jql})", max_results=max_results)

    def health_check(self) -> bool:
        try:
            self.client.get_project("")
            return True
        except Exception:
            return False
