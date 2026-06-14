"""EnterpriseMind - Enterprise Knowledge Intelligence Platform
FastAPI application entry point with LangGraph agent orchestration.
"""

import asyncio
import logging
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.api import chat, search, ingestion, health, models, mcp, hub
from app.core.llm import LLMService
from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService
from app.core.graph_store import GraphStoreService
from app.core.enhanced_llm import EnhancedLLMService
from app.core.rag_pipeline import RAGPipeline
from app.core.mcp_service import get_mcp_service
from app.core.seed_data import seed_demo_data
from app.agents.supervisor import SupervisorAgent
from app.db.session import init_db

settings = get_settings()
logger = logging.getLogger(__name__)

LOCAL_MODE = os.environ.get("LOCAL_MODE", "true").lower() == "true"


async def _safe_init(service_class, name):
    """Initialize a service safely, returning None on failure."""
    try:
        return await asyncio.wait_for(
            asyncio.to_thread(service_class), timeout=10
        )
    except asyncio.TimeoutError:
        logger.warning(f"{name} init timed out (10s)")
        return None
    except Exception as e:
        err_msg = str(e)[:100] if str(e) else "unknown error"
        logger.warning(f"{name} init skipped: {err_msg}")
        return None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifecycle: startup & shutdown."""
    logger.info(f"Starting {settings.app_name} v{settings.app_version} (local={LOCAL_MODE})")

    # Set local mode for all downstream services
    if LOCAL_MODE:
        os.environ["LOCAL_MODE"] = "true"

    # Initialize database (graceful if not available)
    try:
        await init_db()
    except Exception as e:
        logger.warning(f"Database init skipped: {e}")

    # Initialize core services (all graceful with timeout)
    app.state.llm = await _safe_init(LLMService, "LLM")
    app.state.embeddings = await _safe_init(EmbeddingService, "Embeddings")
    app.state.vector_store = await _safe_init(VectorStoreService, "VectorStore")
    app.state.graph_store = await _safe_init(GraphStoreService, "GraphStore")

    # Enhanced services (no external deps)
    app.state.enhanced_llm = EnhancedLLMService()
    app.state.rag_pipeline = RAGPipeline(
        llm=app.state.enhanced_llm,
        embeddings=app.state.embeddings,
        vector_store=app.state.vector_store,
        graph_store=app.state.graph_store,
    )
    app.state.mcp_service = get_mcp_service()

    # Supervisor agent
    try:
        app.state.supervisor = SupervisorAgent(
            llm=app.state.llm,
            embeddings=app.state.embeddings,
            vector_store=app.state.vector_store,
            graph_store=app.state.graph_store,
            enhanced_llm=app.state.enhanced_llm,
        )
    except Exception as e:
        logger.warning(f"Supervisor agent init skipped: {e}")
        app.state.supervisor = None

    # Seed demo data into vector store for local mode
    try:
        if app.state.embeddings and app.state.vector_store:
            seeded = await seed_demo_data(app.state.embeddings, app.state.vector_store)
            if seeded > 0:
                logger.info(f"✅ Seeded {seeded} demo documents")
    except Exception as e:
        logger.warning(f"Demo data seeding skipped: {e}")

    logger.info("EnterpriseMind ready (services may be degraded in local mode)")
    yield
    logger.info("Shutting down EnterpriseMind")


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routes
app.include_router(health.router, prefix="/api/v1", tags=["Health"])
app.include_router(chat.router, prefix="/api/v1", tags=["Chat"])
app.include_router(search.router, prefix="/api/v1", tags=["Search"])
app.include_router(ingestion.router, prefix="/api/v1", tags=["Ingestion"])
app.include_router(models.router, prefix="/api/v1", tags=["Models"])
app.include_router(mcp.router, prefix="/api/v1", tags=["MCP"])
app.include_router(hub.router, prefix="/api/v1", tags=["Hub"])


@app.get("/")
async def root():
    return {
        "app": settings.app_name,
        "version": settings.app_version,
        "status": "running",
    }
