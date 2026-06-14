"""Database session - PostgreSQL (async) or SQLite fallback for local mode."""

import logging
import os
from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase

logger = logging.getLogger(__name__)

_use_local = os.environ.get("LOCAL_MODE", "").lower() == "true"

# Use SQLite for local mode, PostgreSQL otherwise
if _use_local:
    _db_path = os.environ.get("SQLITE_PATH", os.path.join(os.getcwd(), "data", "enterprisemind.db"))
    os.makedirs(os.path.dirname(_db_path), exist_ok=True)
    DATABASE_URL = f"sqlite+aiosqlite:///{_db_path}"
    engine = create_async_engine(DATABASE_URL, echo=False)
else:
    DATABASE_URL = os.environ.get(
        "DATABASE_URL",
        "postgresql+asyncpg://enterprisemind:enterprisemind@localhost:5432/enterprisemind"
    )
    engine = create_async_engine(DATABASE_URL, echo=False, pool_size=10, max_overflow=20)

async_session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def init_db():
    """Create all tables if they don't exist."""
    try:
        async with engine.begin() as conn:
            from app.db.models import SyncLog, ChatSession, Feedback
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables initialized")
    except Exception as e:
        logger.warning(f"Database init skipped: {e}")


async def get_session() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_factory() as session:
        try:
            yield session
        finally:
            await session.close()
