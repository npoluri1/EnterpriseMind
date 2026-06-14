"""On-premises server, environment, service, and deployment models."""

from datetime import datetime
from enum import Enum
from typing import Optional
from pydantic import BaseModel


class EnvironmentType(str, Enum):
    DEV = "dev"
    SIT = "sit"
    FT = "ft"
    UAT = "uat"
    DR = "dr"
    PROD = "prod"


class OnPremServer(BaseModel):
    hostname: str
    environment: EnvironmentType
    ip_address: str
    os: str  # linux, windows
    os_version: str
    role: str  # app_server, db_server, web_server, batch_server
    cpu_cores: int = 0
    memory_gb: int = 0
    disk_gb: int = 0
    tags: dict[str, str] = {}
    services: list[str] = []
    last_seen: Optional[datetime] = None


class ServiceConfig(BaseModel):
    name: str
    server: str
    environment: EnvironmentType
    service_type: str  # systemd, docker, k8s, windows_service
    status: str  # running, stopped, failed
    config_files: list[str] = []
    env_vars: list[str] = []
    log_paths: list[str] = []
    port: Optional[int] = None
    health_check_url: Optional[str] = None
    dependencies: list[str] = []
    startup_command: Optional[str] = None


class DeploymentInfo(BaseModel):
    service_name: str
    version: str
    environment: EnvironmentType
    deployed_at: datetime
    deployed_by: str
    artifact_url: str
    commit_sha: str
    release_notes: str
    rollback_version: Optional[str] = None
    health_status: str = "unknown"
