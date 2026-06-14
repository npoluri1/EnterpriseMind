"""Ingestion API - trigger and monitor data sync from all platforms."""

from fastapi import APIRouter, BackgroundTasks, Request
from pydantic import BaseModel

router = APIRouter()


class SyncStatus(BaseModel):
    source: str
    status: str
    message: str = ""


class SyncResponse(BaseModel):
    triggered: list[str]
    message: str


@router.post("/ingestion/sync", response_model=SyncResponse)
async def trigger_sync(request: Request, background_tasks: BackgroundTasks, source: str = "all"):
    from app.ingestion.base import IngestorRegistry

    registry = IngestorRegistry()
    # Register all ingestors
    from app.ingestion import (
        ConfluenceIngestor, JiraIngestor, GitHubIngestor, GitLabIngestor,
        DatabaseIngestor, OnPremIngestor, CloudIngestor,
    )
    for ingestor_cls in [ConfluenceIngestor, JiraIngestor, GitHubIngestor,
                         GitLabIngestor, DatabaseIngestor, OnPremIngestor, CloudIngestor]:
        ingestor = ingestor_cls(
            embeddings=request.app.state.embeddings,
            vector_store=request.app.state.vector_store,
            graph_store=request.app.state.graph_store,
        )
        registry.register(ingestor)

    if source == "all":
        background_tasks.add_task(registry.sync_all)
        triggered = registry.list()
        return SyncResponse(triggered=triggered, message=f"Sync triggered for {len(triggered)} sources")
    else:
        ingestor = registry.get(source)
        if ingestor:
            background_tasks.add_task(ingestor.sync)
            return SyncResponse(triggered=[source], message=f"Sync triggered for {source}")
        return SyncResponse(triggered=[], message=f"No ingestor found for '{source}'")


@router.get("/ingestion/status")
async def ingestion_status():
    return {"status": "running"}


@router.post("/ingestion/sync/confluence")
async def sync_confluence(request: Request, background_tasks: BackgroundTasks):
    from app.ingestion.confluence_ingestor import ConfluenceIngestor
    ingestor = ConfluenceIngestor(
        embeddings=request.app.state.embeddings,
        vector_store=request.app.state.vector_store,
        graph_store=request.app.state.graph_store,
    )
    background_tasks.add_task(ingestor.sync)
    return {"status": "triggered", "source": "confluence"}


@router.post("/ingestion/sync/jira")
async def sync_jira(request: Request, background_tasks: BackgroundTasks):
    from app.ingestion.jira_ingestor import JiraIngestor
    ingestor = JiraIngestor(
        embeddings=request.app.state.embeddings,
        vector_store=request.app.state.vector_store,
        graph_store=request.app.state.graph_store,
    )
    background_tasks.add_task(ingestor.sync)
    return {"status": "triggered", "source": "jira"}


@router.post("/ingestion/sync/github")
async def sync_github(request: Request, background_tasks: BackgroundTasks):
    from app.ingestion.github_ingestor import GitHubIngestor
    ingestor = GitHubIngestor(
        embeddings=request.app.state.embeddings,
        vector_store=request.app.state.vector_store,
        graph_store=request.app.state.graph_store,
    )
    background_tasks.add_task(ingestor.sync)
    return {"status": "triggered", "source": "github"}


@router.post("/ingestion/sync/gitlab")
async def sync_gitlab(request: Request, background_tasks: BackgroundTasks):
    from app.ingestion.gitlab_ingestor import GitLabIngestor
    ingestor = GitLabIngestor(
        embeddings=request.app.state.embeddings,
        vector_store=request.app.state.vector_store,
        graph_store=request.app.state.graph_store,
    )
    background_tasks.add_task(ingestor.sync)
    return {"status": "triggered", "source": "gitlab"}


@router.post("/ingestion/sync/database")
async def sync_database(request: Request, background_tasks: BackgroundTasks):
    from app.ingestion.database_ingestor import DatabaseIngestor
    ingestor = DatabaseIngestor(
        embeddings=request.app.state.embeddings,
        vector_store=request.app.state.vector_store,
        graph_store=request.app.state.graph_store,
    )
    background_tasks.add_task(ingestor.sync)
    return {"status": "triggered", "source": "database"}


@router.post("/ingestion/sync/onprem")
async def sync_onprem(request: Request, background_tasks: BackgroundTasks):
    from app.ingestion.onprem_ingestor import OnPremIngestor
    ingestor = OnPremIngestor(
        embeddings=request.app.state.embeddings,
        vector_store=request.app.state.vector_store,
        graph_store=request.app.state.graph_store,
    )
    background_tasks.add_task(ingestor.sync)
    return {"status": "triggered", "source": "onprem"}


@router.post("/ingestion/sync/cloud")
async def sync_cloud(request: Request, background_tasks: BackgroundTasks):
    from app.ingestion.cloud_ingestor import CloudIngestor
    ingestor = CloudIngestor(
        embeddings=request.app.state.embeddings,
        vector_store=request.app.state.vector_store,
        graph_store=request.app.state.graph_store,
    )
    background_tasks.add_task(ingestor.sync)
    return {"status": "triggered", "source": "cloud"}
