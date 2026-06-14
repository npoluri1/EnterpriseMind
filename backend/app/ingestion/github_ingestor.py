"""GitHub ingestion pipeline - repos, files, PRs, workflows."""

import logging
from typing import Optional

from app.ingestion.base import BaseIngestor
from app.connectors.github_client import GitHubClient

logger = logging.getLogger(__name__)


class GitHubIngestor(BaseIngestor):
    """Ingests GitHub repositories: source code, PRs, workflows."""

    def __init__(self, embeddings=None, vector_store=None, graph_store=None):
        super().__init__("github", embeddings, vector_store, graph_store)
        self.client = GitHubClient()

    async def sync(self):
        logger.info("Starting GitHub full sync")
        repos = self.client.get_repos()
        for repo in repos:
            await self._ingest_repo(repo)
            # Source code
            files = self.client.get_repo_tree(repo.full_name)
            file_count = 0
            for f in files:
                if f.extension in {".py", ".java", ".ts", ".tsx", ".js", ".go", ".rs",
                                   ".yaml", ".yml", ".json", ".tf", ".sh", ".sql",
                                   ".xml", ".gradle", ".properties", ".conf", ".cfg"}:
                    full_file = self.client.get_file_content(repo.full_name, f.path)
                    if full_file and full_file.content:
                        await self._ingest_file(full_file, repo)
                        file_count += 1
            logger.info(f"Synced {file_count} files from {repo.full_name}")
            # PRs
            prs = self.client.get_pull_requests(repo.full_name)
            for pr in prs:
                await self._ingest_pr(pr, repo)
            # Workflows
            workflows = self.client.get_workflows(repo.full_name)
            for wf in workflows:
                await self._ingest_workflow(wf, repo)
        logger.info("GitHub sync complete")

    async def sync_delta(self):
        logger.info("Starting GitHub delta sync")
        repos = self.client.get_repos()
        for repo in repos:
            prs = self.client.get_pull_requests(repo.full_name)
            for pr in prs:
                await self._ingest_pr(pr, repo)

    async def _ingest_repo(self, repo):
        content = (
            f"Repository: {repo.full_name}\n"
            f"Description: {repo.description}\n"
            f"Language: {repo.language} | Stars: {repo.stars} | Forks: {repo.forks}\n"
            f"Topics: {', '.join(repo.topics)}\n"
            f"Default Branch: {repo.default_branch}\n"
        )
        chunks = self.chunk_text(content)
        await self.ingest_chunks(
            collection="github",
            source_type="github_repo",
            source_id=repo.full_name,
            chunks=chunks,
            title=f"Repo: {repo.full_name}",
            metadata={"description": repo.description, "language": repo.language, "stars": repo.stars},
            tags=repo.topics + [repo.language],
            url=repo.url,
        )

    async def _ingest_file(self, file, repo):
        chunks = self.chunk_text(file.content)
        await self.ingest_chunks(
            collection="github",
            source_type="github_file",
            source_id=f"{file.repo}:{file.path}",
            chunks=chunks,
            title=f"{file.path}",
            metadata={"repo": file.repo, "language": file.language, "size": file.size, "sha": file.sha},
            tags=[file.language, file.extension],
            url=file.url,
        )

    async def _ingest_pr(self, pr, repo):
        content = (
            f"PR #{pr.number}: {pr.title}\n"
            f"State: {pr.state} | Author: {pr.author}\n"
            f"Base: {pr.base_branch} <- Head: {pr.head_branch}\n"
            f"Description: {pr.body}\n"
            f"Changed files: {', '.join(pr.changed_files)}\n"
            f"Reviewers: {', '.join(pr.reviewers)}\n"
        )
        chunks = self.chunk_text(content)
        pr_url = f"{repo.url}/pull/{pr.number}"
        await self.ingest_chunks(
            collection="github",
            source_type="github_pr",
            source_id=f"{repo.full_name}#{pr.number}",
            chunks=chunks,
            title=f"PR #{pr.number}: {pr.title}",
            metadata={"repo": repo.full_name, "author": pr.author, "state": pr.state, "base_branch": pr.base_branch},
            tags=pr.labels + [pr.state],
            url=pr_url,
        )
        for issue_key in pr.linked_issues:
            await self.link_entities(
                from_type="GitHubPR",
                from_id=f"{repo.full_name}#{pr.number}",
                to_type="JiraIssue",
                to_id=issue_key,
                context=f"PR #{pr.number} linked to {issue_key}",
            )

    async def _ingest_workflow(self, wf, repo):
        chunks = self.chunk_text(wf.content)
        await self.ingest_chunks(
            collection="github",
            source_type="github_workflow",
            source_id=f"{repo.full_name}:{wf.path}",
            chunks=chunks,
            title=f"Workflow: {wf.name}",
            metadata={"repo": repo.full_name, "state": wf.state, "last_run_status": wf.last_run_status},
            tags=["workflow", wf.state],
            url=f"{repo.url}/blob/main/{wf.path}",
        )
