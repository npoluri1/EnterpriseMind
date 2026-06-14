"""Database connection, schema, and query models."""

from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel


class DatabaseConnection(BaseModel):
    name: str
    engine: str  # mysql, postgresql, oracle, sqlserver, sqlite
    host: str
    port: int
    database: str
    username: str
    connection_string: str = ""
    environment: str = "dev"  # dev, sit, ft, dr, prod
    is_active: bool = True
    last_synced: Optional[datetime] = None


class ColumnSchema(BaseModel):
    name: str
    data_type: str
    is_nullable: bool
    is_primary_key: bool
    default_value: Optional[Any] = None
    foreign_key: Optional[str] = None
    description: Optional[str] = None
    enum_values: list[str] = []


class TableSchema(BaseModel):
    database: str
    schema_name: str = "public"
    table_name: str
    table_type: str = "TABLE"  # TABLE, VIEW, MATERIALIZED VIEW
    columns: list[ColumnSchema] = []
    row_count: int = 0
    size_bytes: int = 0
    description: Optional[str] = None
    indexes: list[str] = []
    foreign_keys: list[str] = []
    last_analyzed: Optional[datetime] = None


class QueryResult(BaseModel):
    query: str
    database: str
    execution_time_ms: float
    row_count: int
    columns: list[str]
    rows: list[list[Any]]
    error: Optional[str] = None
