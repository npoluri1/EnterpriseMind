"""GitHub API client - fetches repos, source code, PRs, workflows."""

import base64
import logging
from datetime import datetime
from typing import Optional

from github import Github, GithubIntegration
from github.ContentFile import ContentFile

from app.config import get_settings
from app.models.github import GitHubRepo, GitHubFile, GitHubPR, GitHubWorkflow

logger = logging.getLogger(__name__)


class GitHubClient:
    """Client for GitHub REST API via PyGithub."""

    def __init__(self):
        self.settings = get_settings()
        self.client = Github(self.settings.github_token)

    def get_repos(self) -> list[GitHubRepo]:
        if self.settings.github_organization:
            org = self.client.get_organization(self.settings.github_organization)
            repos = org.get_repos(type="all", sort="updated", direction="desc")
        else:
            repos = self.client.get_user().get_repos(type="all", sort="updated")
        result = []
        for r in repos:
            if self.settings.github_repos != "ALL":
                if r.name not in self.settings.github_repos.split(","):
                    continue
            result.append(GitHubRepo(
                id=r.id,
                name=r.name,
                full_name=r.full_name,
                description=r.description or "",
                url=r.html_url,
                default_branch=r.default_branch,
                topics=r.get_topics(),
                language=r.language or "",
                stars=r.stargazers_count,
                forks=r.forks_count,
                last_modified=r.updated_at,
                is_archived=r.archived,
            ))
        return result

    def get_file_content(self, repo_name: str, path: str, branch: str = "main") -> Optional[GitHubFile]:
        try:
            repo = self.client.get_repo(repo_name)
            content_file = repo.get_contents(path, ref=branch)
            if isinstance(content_file, list):
                return None
            content = base64.b64decode(content_file.content).decode("utf-8", errors="replace")
            ext = path.split(".")[-1] if "." in path else ""
            return GitHubFile(
                repo=repo_name,
                path=path,
                name=path.split("/")[-1],
                extension=f".{ext}",
                language=self._guess_language(ext),
                content=content,
                size=content_file.size,
                sha=content_file.sha,
                url=content_file.html_url,
                last_modified=content_file.last_modified or datetime.utcnow(),
            )
        except Exception as e:
            logger.warning(f"Failed to get file {repo_name}/{path}: {e}")
            return None

    def get_repo_tree(self, repo_name: str, branch: str = "main") -> list[GitHubFile]:
        repo = self.client.get_repo(repo_name)
        tree = repo.get_git_tree(branch, recursive=True)
        files = []
        for item in tree.tree:
            if item.type == "blob":
                ext = item.path.split(".")[-1] if "." in item.path else ""
                files.append(GitHubFile(
                    repo=repo_name,
                    path=item.path,
                    name=item.path.split("/")[-1],
                    extension=f".{ext}",
                    language=self._guess_language(ext),
                    content="",  # content loaded lazily
                    size=item.size or 0,
                    sha=item.sha,
                    url=f"{repo.html_url}/blob/{branch}/{item.path}",
                    last_modified=datetime.utcnow(),
                ))
        return files

    def get_pull_requests(self, repo_name: str, state: str = "all") -> list[GitHubPR]:
        repo = self.client.get_repo(repo_name)
        prs = repo.get_pulls(state=state, sort="updated", direction="desc")
        result = []
        for pr in prs:
            result.append(GitHubPR(
                number=pr.number,
                repo=repo_name,
                title=pr.title,
                body=pr.body or "",
                state="merged" if pr.merged else pr.state,
                author=pr.user.login,
                created=pr.created_at,
                merged_at=pr.merged_at,
                base_branch=pr.base.ref,
                head_branch=pr.head.ref,
                labels=[l.name for l in pr.labels],
                reviewers=[r.login for r in pr.get_reviews()],
                review_comments=[c.body for c in pr.get_review_comments() if c.body],
                commits=[c.sha for c in pr.get_commits()],
                changed_files=[f.filename for f in pr.get_files()],
                linked_issues=self._extract_issue_refs(pr.body or ""),
            ))
        return result

    def get_workflows(self, repo_name: str) -> list[GitHubWorkflow]:
        repo = self.client.get_repo(repo_name)
        workflows = repo.get_workflows()
        result = []
        for w in workflows:
            runs = w.get_runs()
            last_run = None
            last_status = None
            try:
                last_run = runs[0]
                last_status = last_run.conclusion or last_run.status
            except (IndexError, StopIteration):
                pass
            content_file = self.get_file_content(repo_name, w.path)
            result.append(GitHubWorkflow(
                id=w.id,
                repo=repo_name,
                name=w.name,
                path=w.path,
                state=w.state,
                content=content_file.content if content_file else "",
                last_run_status=last_status,
                last_run_at=last_run.created_at if last_run else None,
            ))
        return result

    def _guess_language(self, ext: str) -> str:
        mapping = {
            "py": "Python", "js": "JavaScript", "ts": "TypeScript", "tsx": "TypeScript",
            "jsx": "JavaScript", "java": "Java", "go": "Go", "rs": "Rust",
            "rb": "Ruby", "php": "PHP", "c": "C", "cpp": "C++", "cs": "C#",
            "swift": "Swift", "kt": "Kotlin", "yaml": "YAML", "yml": "YAML",
            "json": "JSON", "xml": "XML", "md": "Markdown", "sql": "SQL",
            "sh": "Shell", "bash": "Shell", "dockerfile": "Dockerfile",
            "tf": "Terraform", "gradle": "Groovy", "toml": "TOML",
        }
        return mapping.get(ext.lower(), "Unknown")

    def _extract_issue_refs(self, text: str) -> list[str]:
        import re
        return re.findall(r'([A-Z]+-\d+)', text)

    def search_code(self, query: str, repo_name: Optional[str] = None) -> list[GitHubFile]:
        q = f"repo:{self.settings.github_organization}/{repo_name}+" if repo_name and self.settings.github_organization else ""
        q += query
        results = self.client.search_code(q)
        files = []
        for r in results[:50]:
            files.append(GitHubFile(
                repo=r.repository.full_name,
                path=r.path,
                name=r.name,
                extension=f".{r.name.split('.')[-1]}" if "." in r.name else "",
                language=r.language or "",
                content="",  # lazy
                size=0,
                sha=r.sha,
                url=r.html_url,
                last_modified=datetime.utcnow(),
            ))
        return files

    def health_check(self) -> bool:
        try:
            self.client.get_rate_limit()
            return True
        except Exception:
            return False
