"""Database schema ingestion pipeline."""

import logging
from typing import Optional

from app.ingestion.base import BaseIngestor
from app.connectors.database_client import DatabaseClient

logger = logging.getLogger(__name__)


class DatabaseIngestor(BaseIngestor):
    """Ingests database schemas: tables, columns, relationships."""

    def __init__(self, embeddings=None, vector_store=None, graph_store=None):
        super().__init__("database", embeddings, vector_store, graph_store)
        self.client = DatabaseClient()

    async def sync(self):
        logger.info("Starting Database schema sync")
        for conn in self.client.parse_connection_strings():
            if not conn.connection_string:
                continue
            await self._ingest_database(conn.connection_string, conn.name)
        logger.info("Database schema sync complete")

    async def sync_delta(self):
        await self.sync()

    async def _ingest_database(self, conn_string: str, db_name: str):
        tables = self.client.get_schemas(conn_string)
        for table in tables:
            # Create detailed content for embedding
            column_descriptions = []
            for col in table.columns:
                fk = f" -> FK: {col.foreign_key}" if col.foreign_key else ""
                pk = " [PK]" if col.is_primary_key else ""
                col_descriptions.append(f"  - {col.name} ({col.data_type}){pk}{fk}")
            content = (
                f"Database: {table.database}\n"
                f"Schema: {table.schema_name}\n"
                f"Table: {table.table_name} ({table.table_type})\n"
                f"Rows: {table.row_count:,}\n"
                f"Columns:\n" + "\n".join(column_descriptions) + "\n"
                f"Indexes: {', '.join(table.indexes)}\n"
                f"Foreign Keys: {', '.join(table.foreign_keys)}\n"
            )
            chunks = self.chunk_text(content)
            await self.ingest_chunks(
                collection="database",
                source_type="database_table",
                source_id=f"{table.database}.{table.schema_name}.{table.table_name}",
                chunks=chunks,
                title=f"{table.database}.{table.schema_name}.{table.table_name}",
                metadata={
                    "database": table.database,
                    "schema": table.schema_name,
                    "table_type": table.table_type,
                    "row_count": table.row_count,
                    "column_count": len(table.columns),
                    "index_count": len(table.indexes),
                },
                tags=[table.database, table.schema_name, table.table_type.lower()],
            )
            # Link foreign key relationships
            for col in table.columns:
                if col.foreign_key:
                    await self.link_entities(
                        from_type="DatabaseTable",
                        from_id=f"{table.database}.{table.schema_name}.{table.table_name}.{col.name}",
                        to_type="DatabaseTable",
                        to_id=col.foreign_key,
                        context=f"FK: {table.table_name}.{col.name} -> {col.foreign_key}",
                    )
