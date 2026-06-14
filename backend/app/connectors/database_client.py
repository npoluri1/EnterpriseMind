"""Database connector - introspects schemas for MySQL, PostgreSQL, Oracle, SQL Server."""

import logging
from typing import Optional

import sqlalchemy
from sqlalchemy import inspect, create_engine, MetaData, text

from app.config import get_settings
from app.models.database import DatabaseConnection, TableSchema, ColumnSchema, QueryResult

logger = logging.getLogger(__name__)


class DatabaseClient:
    """Connects to various databases and extracts schema metadata."""

    def __init__(self):
        self.settings = get_settings()
        self.connections: dict[str, DatabaseConnection] = {}

    def parse_connection_strings(self) -> list[DatabaseConnection]:
        raw = self.settings.db_connection_strings
        if not raw:
            return []
        conns = []
        for i, cs in enumerate(raw.split(";")):
            cs = cs.strip()
            if not cs:
                continue
            try:
                engine = cs.split("://")[0] if "://" in cs else "unknown"
                conns.append(DatabaseConnection(
                    name=f"db_{i}",
                    engine=engine,
                    host="",
                    port=0,
                    database="",
                    username="",
                    connection_string=cs,
                    environment="dev",
                ))
            except Exception:
                pass
        return conns

    def connect(self, conn_string: str) -> sqlalchemy.engine.Engine:
        return create_engine(conn_string, pool_pre_ping=True, pool_size=5)

    def get_schemas(self, conn_string: str, schema_filter: str = "public") -> list[TableSchema]:
        engine = self.connect(conn_string)
        inspector = inspect(engine)
        tables = []
        for table_name in inspector.get_table_names(schema=schema_filter):
            columns = []
            for col in inspector.get_columns(table_name, schema=schema_filter):
                columns.append(ColumnSchema(
                    name=col["name"],
                    data_type=str(col["type"]),
                    is_nullable=col.get("nullable", True),
                    is_primary_key=col.get("primary_key", False),
                    default_value=str(col.get("default", "") or ""),
                    foreign_key="",
                    description="",
                ))
            pk = inspector.get_pk_constraint(table_name, schema=schema_filter)
            fks = inspector.get_foreign_keys(table_name, schema=schema_filter)
            try:
                with engine.connect() as conn:
                    result = conn.execute(text(f"SELECT COUNT(*) FROM {schema_filter}.{table_name}"))
                    row_count = result.scalar() or 0
            except Exception:
                row_count = 0
            tables.append(TableSchema(
                database=engine.url.database or "",
                schema_name=schema_filter,
                table_name=table_name,
                columns=columns,
                row_count=row_count,
                indexes=[i["name"] for i in inspector.get_indexes(table_name, schema=schema_filter)],
                foreign_keys=[f"{fk['constrained_columns']} -> {fk['referred_table']}.{fk['referred_columns']}" for fk in fks],
            ))
        engine.dispose()
        return tables

    def execute_query(self, conn_string: str, query: str) -> QueryResult:
        import time
        engine = self.connect(conn_string)
        start = time.time()
        try:
            with engine.connect() as conn:
                result = conn.execute(text(query))
                cols = list(result.keys())
                rows = [list(row) for row in result.fetchmany(100)]
                elapsed = (time.time() - start) * 1000
                return QueryResult(
                    query=query,
                    database=engine.url.database or "",
                    execution_time_ms=elapsed,
                    row_count=len(rows),
                    columns=cols,
                    rows=rows,
                )
        except Exception as e:
            elapsed = (time.time() - start) * 1000
            return QueryResult(
                query=query,
                database=engine.url.database or "",
                execution_time_ms=elapsed,
                row_count=0,
                columns=[],
                rows=[],
                error=str(e),
            )
        finally:
            engine.dispose()

    def health_check(self, conn_string: str) -> dict:
        import time
        engine = self.connect(conn_string)
        start = time.time()
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            elapsed = (time.time() - start) * 1000
            return {"status": "ok", "latency_ms": round(elapsed, 2)}
        except Exception as e:
            return {"status": "error", "error": str(e)}
        finally:
            engine.dispose()
