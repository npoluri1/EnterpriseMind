"""GitLab ingestion pipeline - projects, files, MRs, pipelines."""

import logging
from typing import Optional

from app.ingestion.base import BaseIngestor
from app.connectors.gitlab_client import GitLabClient

logger = logging.getLogger(__name__)


class GitLabIngestor(BaseIngestor):
    """Ingests GitLab projects: source code, MRs, pipelines."""

    def __init__(self, embeddings=None, vector_store=None, graph_store=None):
        super().__init__("gitlab", embeddings, vector_store, graph_store)
        self.client = GitLabClient()

    async def sync(self):
        logger.info("Starting GitLab full sync")
        projects = self.client.get_projects()
        for project in projects:
            await self._ingest_project(project)
            # Source code
            file_list = self.client.get_repo_tree(project.id)
            for f in file_list:
                ext = f["name"].split(".")[-1] if "." in f["name"] else ""
                if ext in {"py", "java", "ts", "tsx", "js", "go", "rs", "yaml", "yml",
                           "json", "tf", "sh", "sql", "xml", "gradle", "properties"}:
                    file_content = self.client.get_file_content(project.id, f["path"])
                    if file_content:
                        await self._ingest_file(file_content, project)
            # MRs
            mrs = self.client.get_merge_requests(project.id)
            for mr in mrs:
                await self._ingest_mr(mr, project)
        logger.info("GitLab sync complete")

    async def sync_delta(self):
        await self.sync()

    async def _ingest_project(self, project):
        content = (
            f"Project: {project.path_with_namespace}\n"
            f"Description: {project.description}\n"
            f"Visibility: {project.visibility} | Default Branch: {project.default_branch}\n"
            f"Topics: {', '.join(project.topics)}\n"
        )
        chunks = self.chunk_text(content)
        await self.ingest_chunks(
            collection="gitlab",
            source_type="gitlab_project",
            source_id=project.path_with_namespace,
            chunks=chunks,
            title=f"Project: {project.name}",
            tags=project.topics,
            url=project.url,
        )

    async def _ingest_file(self, file, project):
        chunks = self.chunk_text(file.content)
        await self.ingest_chunks(
            collection="gitlab",
            source_type="gitlab_file",
            source_id=f"{file.project}:{file.path}",
            chunks=chunks,
            title=file.path,
            metadata={"project": file.project, "language": file.language, "size": file.size},
            tags=[file.language],
            url=f"{project.url}/-/blob/main/{file.path}",
        )

    async def _ingest_mr(self, mr, project):
        content = (
            f"MR !{mr.iid}: {mr.title}\n"
            f"State: {mr.state} | Author: {mr.author}\n"
            f"Source: {mr.source_branch} -> Target: {mr.target_branch}\n"
            f"Description: {mr.description}\n"
            f"Reviewers: {', '.join(mr.reviewers)}\n"
        )
        chunks = self.chunk_text(content)
        mr_url = f"{project.url}/-/merge_requests/{mr.iid}"
        await self.ingest_chunks(
            collection="gitlab",
            source_type="gitlab_mr",
            source_id=f"{project.path_with_namespace}!{mr.iid}",
            chunks=chunks,
            title=f"MR !{mr.iid}: {mr.title}",
            metadata={"project": project.path_with_namespace, "author": mr.author, "state": mr.state},
            tags=mr.labels + [mr.state],
            url=mr_url,
        )
        for issue_key in mr.linked_issues:
            await self.link_entities(
                from_type="GitLabMR",
                from_id=f"{project.path_with_namespace}!{mr.iid}",
                to_type="JiraIssue",
                to_id=issue_key,
                context=f"MR !{mr.iid} linked to {issue_key}",
            )
