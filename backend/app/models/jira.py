"""Jira issue, sprint, and epic models."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class JiraIssue(BaseModel):
    id: str
    key: str
    project: str
    issuetype: str  # Bug, Story, Epic, Task, Sub-task
    summary: str
    description: str
    status: str
    priority: str
    assignee: Optional[str] = None
    reporter: str
    created: datetime
    updated: datetime
    resolution: Optional[str] = None
    fix_versions: list[str] = []
    labels: list[str] = []
    components: list[str] = []
    sprint: Optional[str] = None
    epic_link: Optional[str] = None
    parent_key: Optional[str] = None
    comments: list[str] = []
    attachments: list[str] = []
    linked_issues: dict[str, list[str]] = {}  # {"relates to": ["ABC-1", "ABC-2"]}


class JiraSprint(BaseModel):
    id: str
    name: str
    board_id: str
    board_name: str
    goal: str
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    state: str  # active, future, closed
    issues: list[str] = []


class JiraEpic(BaseModel):
    key: str
    name: str
    summary: str
    description: str
    status: str
    assignee: Optional[str] = None
    issues: list[str] = []
    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None
