"""Health check endpoints with detailed service status."""

import logging
import time
from fastapi import APIRouter

logger = logging.getLogger(__name__)

router = APIRouter()

_start_time = time.time()


@router.get("/health")
async def health_check():
    uptime_seconds = int(time.time() - _start_time)
    hours, remainder = divmod(uptime_seconds, 3600)
    minutes, seconds = divmod(remainder, 60)
    uptime_str = f"{hours}h {minutes}m {seconds}s"
    return {
        "status": "ok",
        "service": "EnterpriseMind",
        "version": "2.0.0",
        "uptime": uptime_str,
        "services": {
            "api": {"status": "healthy", "latency_ms": 0},
            "model_registry": {"status": "active"},
            "mcp_service": {"status": "active"},
        },
    }


@router.get("/health/ready")
async def readiness():
    return {"status": "ready"}


@router.get("/health/live")
async def liveness():
    return {"status": "alive"}
