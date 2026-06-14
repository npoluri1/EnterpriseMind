"""GitHub repository, file, PR, and workflow models."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class GitHubRepo(BaseModel):
    id: int
    name: str
    full_name: str
    description: str
    url: str
    default_branch: str
    topics: list[str] = []
    language: str = ""
    stars: int = 0
    forks: int = 0
    last_modified: datetime
    is_archived: bool = False


class GitHubFile(BaseModel):
    repo: str
    path: str
    name: str
    extension: str
    language: str
    content: str
    size: int
    sha: str
    url: str
    last_modified: datetime
    contributors: list[str] = []


class GitHubPR(BaseModel):
    number: int
    repo: str
    title: str
    body: str
    state: str  # open, closed, merged
    author: str
    created: datetime
    merged_at: Optional[datetime] = None
    base_branch: str
    head_branch: str
    labels: list[str] = []
    reviewers: list[str] = []
    review_comments: list[str] = []
    commits: list[str] = []
    changed_files: list[str] = []
    linked_issues: list[str] = []


class GitHubWorkflow(BaseModel):
    id: int
    repo: str
    name: str
    path: str
    state: str  # active, deleted, disabled
    content: str
    last_run_status: Optional[str] = None
    last_run_at: Optional[datetime] = None
