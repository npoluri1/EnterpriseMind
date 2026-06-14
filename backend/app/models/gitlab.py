"""GitLab project, file, MR, and pipeline models."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class GitLabProject(BaseModel):
    id: int
    name: str
    path_with_namespace: str
    description: str
    url: str
    default_branch: str
    topics: list[str] = []
    language: str = ""
    visibility: str  # private, internal, public
    last_activity: datetime


class GitLabFile(BaseModel):
    project: str
    path: str
    name: str
    extension: str
    language: str
    content: str
    size: int
    last_commit_id: str
    last_modified: datetime


class GitLabMR(BaseModel):
    iid: int
    project: str
    title: str
    description: str
    state: str  # opened, closed, merged
    author: str
    created: datetime
    merged_at: Optional[datetime] = None
    source_branch: str
    target_branch: str
    labels: list[str] = []
    reviewers: list[str] = []
    notes: list[str] = []
    pipelines: list[str] = []
    linked_issues: list[str] = []


class GitLabPipeline(BaseModel):
    id: int
    project: str
    ref: str
    sha: str
    status: str  # pending, running, passed, failed
    created: datetime
    finished: Optional[datetime] = None
    jobs: list[str] = []
    triggered_by: Optional[str] = None
