"""Cloud provider (AWS, Azure, GCP) resource models."""

from datetime import datetime
from enum import Enum
from typing import Optional
from pydantic import BaseModel


class CloudProvider(str, Enum):
    AWS = "aws"
    AZURE = "azure"
    GCP = "gcp"


class CloudAccount(BaseModel):
    provider: CloudProvider
    account_id: str
    account_name: str
    environment: str  # dev, staging, prod
    region: str = "ap-southeast-1"
    is_active: bool = True
    last_synced: Optional[datetime] = None


class AWSResource(BaseModel):
    account_id: str
    region: str
    resource_id: str
    resource_type: str  # EC2, RDS, Lambda, ECS, S3, ELB, etc.
    name: str
    state: str
    tags: dict[str, str] = {}
    configuration: dict = {}
    security_groups: list[str] = []
    created: Optional[datetime] = None
    last_modified: Optional[datetime] = None
    raw_json: str = ""


class AzureResource(BaseModel):
    subscription_id: str
    resource_group: str
    resource_id: str
    resource_type: str  # VM, SQL, Function, AKS, Storage, etc.
    name: str
    location: str
    state: str
    tags: dict[str, str] = {}
    configuration: dict = {}
    created: Optional[datetime] = None
    last_modified: Optional[datetime] = None


class GCPResource(BaseModel):
    project_id: str
    region: str
    resource_id: str
    resource_type: str  # ComputeEngine, CloudSQL, CloudRun, GKE, etc.
    name: str
    state: str
    labels: dict[str, str] = {}
    configuration: dict = {}
    created: Optional[datetime] = None
    last_modified: Optional[datetime] = None
