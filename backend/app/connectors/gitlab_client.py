"""GitLab API client - fetches projects, source code, MRs, pipelines."""

import logging
from datetime import datetime
from typing import Optional

import gitlab
from gitlab.v4.objects import Project as GitLabProjectObj

from app.config import get_settings
from app.models.gitlab import GitLabProject, GitLabFile, GitLabMR, GitLabPipeline

logger = logging.getLogger(__name__)


class GitLabClient:
    """Client for GitLab REST API via python-gitlab."""

    def __init__(self):
        self.settings = get_settings()
        self.client = gitlab.Gitlab(
            self.settings.gitlab_url or "https://gitlab.com",
            private_token=self.settings.gitlab_token,
        )
        self.client.auth()

    def get_projects(self) -> list[GitLabProject]:
        if self.settings.gitlab_group:
            group = self.client.groups.get(self.settings.gitlab_group)
            projects = group.projects.list(all=True)
        else:
            projects = self.client.projects.list(owned=True, all=True)
        result = []
        for p in projects:
            if self.settings.gitlab_projects != "ALL":
                if p.path_with_namespace not in self.settings.gitlab_projects.split(","):
                    continue
            result.append(GitLabProject(
                id=p.id,
                name=p.name,
                path_with_namespace=p.path_with_namespace,
                description=p.description or "",
                url=p.web_url,
                default_branch=p.default_branch or "main",
                topics=p.topics or [],
                language=p.attributes.get("programming_language", "") or "",
                visibility=p.visibility,
                last_activity=p.last_activity_at,
            ))
        return result

    def get_project(self, project_id: int) -> Optional[GitLabProjectObj]:
        try:
            return self.client.projects.get(project_id)
        except Exception as e:
            logger.error(f"Failed to get project {project_id}: {e}")
            return None

    def get_file_content(self, project_id: int, path: str, ref: str = "main") -> Optional[GitLabFile]:
        try:
            project = self.client.projects.get(project_id)
            f = project.files.get(file_path=path, ref=ref)
            content = f.decode().decode("utf-8", errors="replace")
            ext = path.split(".")[-1] if "." in path else ""
            return GitLabFile(
                project=project.path_with_namespace,
                path=path,
                name=path.split("/")[-1],
                extension=f".{ext}",
                language=self._guess_language(ext),
                content=content,
                size=len(content),
                last_commit_id=f.last_commit_id or "",
                last_modified=datetime.utcnow(),
            )
        except Exception as e:
            logger.warning(f"Failed to get file {project_id}/{path}: {e}")
            return None

    def get_repo_tree(self, project_id: int, ref: str = "main") -> list[dict]:
        project = self.client.projects.get(project_id)
        items = project.repository_tree(ref=ref, recursive=True, all=True)
        files = []
        for item in items:
            if item["type"] == "blob":
                files.append(item)
        return files

    def get_merge_requests(self, project_id: int, state: str = "all") -> list[GitLabMR]:
        project = self.client.projects.get(project_id)
        mrs = project.mergerequests.list(state=state, all=True)
        result = []
        for mr in mrs:
            notes = []
            try:
                notes_list = mr.notes.list(all=True)
                notes = [n.body for n in notes_list if n.body]
            except Exception:
                pass
            result.append(GitLabMR(
                iid=mr.iid,
                project=project.path_with_namespace,
                title=mr.title,
                description=mr.description or "",
                state="merged" if mr.merged_at else mr.state,
                author=mr.author["name"],
                created=mr.created_at,
                merged_at=mr.merged_at,
                source_branch=mr.source_branch,
                target_branch=mr.target_branch,
                labels=mr.labels or [],
                reviewers=[r["name"] for r in mr.reviewers if mr.reviewers] if hasattr(mr, "reviewers") else [],
                notes=notes,
                pipelines=[p["id"] for p in mr.pipelines()] if hasattr(mr, "pipelines") else [],
                linked_issues=self._extract_issue_refs(mr.description or ""),
            ))
        return result

    def get_pipelines(self, project_id: int) -> list[GitLabPipeline]:
        project = self.client.projects.get(project_id)
        pipelines = project.pipelines.list(all=True)
        result = []
        for p in pipelines:
            result.append(GitLabPipeline(
                id=p.id,
                project=project.path_with_namespace,
                ref=p.ref,
                sha=p.sha,
                status=p.status,
                created=p.created_at,
                finished=p.finished_at,
                jobs=[j.name for j in p.jobs.list(all=True)] if hasattr(p, "jobs") else [],
                triggered_by=p.triggered_by,
            ))
        return result

    def _guess_language(self, ext: str) -> str:
        mapping = {
            "py": "Python", "js": "JavaScript", "ts": "TypeScript", "tsx": "TypeScript",
            "jsx": "JavaScript", "java": "Java", "go": "Go", "rs": "Rust",
            "rb": "Ruby", "php": "PHP", "yaml": "YAML", "yml": "YAML",
            "json": "JSON", "xml": "XML", "md": "Markdown", "sql": "SQL",
            "sh": "Shell", "tf": "Terraform", "Dockerfile": "Dockerfile",
        }
        return mapping.get(ext.lower(), "Unknown")

    def _extract_issue_refs(self, text: str) -> list[str]:
        import re
        return re.findall(r'([A-Z]+-\d+)', text)

    def health_check(self) -> bool:
        try:
            self.client.projects.list(page=1, per_page=1)
            return True
        except Exception:
            return False
