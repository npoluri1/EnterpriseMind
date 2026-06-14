"""Cloud infrastructure ingestion pipeline - AWS, Azure, GCP resources."""

import logging
from typing import Optional

from app.ingestion.base import BaseIngestor
from app.connectors.aws_client import AWSClient
from app.connectors.azure_client import AzureClient
from app.connectors.gcp_client import GCPClient

logger = logging.getLogger(__name__)


class CloudIngestor(BaseIngestor):
    """Ingests cloud resources from AWS, Azure, and GCP."""

    def __init__(self, embeddings=None, vector_store=None, graph_store=None):
        super().__init__("cloud", embeddings, vector_store, graph_store)
        self.aws = AWSClient()
        self.azure = AzureClient()
        self.gcp = GCPClient()

    async def sync(self):
        logger.info("Starting Cloud infrastructure sync")
        await self._sync_aws()
        await self._sync_azure()
        await self._sync_gcp()
        logger.info("Cloud sync complete")

    async def sync_delta(self):
        await self.sync()

    async def _sync_aws(self):
        for account in self.aws.accounts:
            resources = self.aws.discover_all(account.account_id)
            for resource in resources:
                content = (
                    f"AWS | {resource.resource_type} | {resource.name}\n"
                    f"Account: {resource.account_id} | Region: {resource.region}\n"
                    f"State: {resource.state}\n"
                    f"Configuration: {resource.configuration}\n"
                    f"Tags: {resource.tags}\n"
                    f"Security Groups: {', '.join(resource.security_groups)}\n"
                )
                chunks = self.chunk_text(content)
                await self.ingest_chunks(
                    collection="cloud_aws",
                    source_type="aws_resource",
                    source_id=resource.resource_id,
                    chunks=chunks,
                    title=f"AWS {resource.resource_type}: {resource.name} ({resource.state})",
                    metadata={
                        "account_id": resource.account_id,
                        "region": resource.region,
                        "resource_type": resource.resource_type,
                        "state": resource.state,
                        "tags": resource.tags,
                    },
                    tags=[f"aws", resource.resource_type.lower(), resource.state, resource.account_id],
                )
        logger.info(f"AWS sync done")

    async def _sync_azure(self):
        subs = self.azure.get_subscriptions()
        for sub in subs:
            resources = self.azure.discover_all(sub)
            for resource in resources:
                content = (
                    f"Azure | {resource.resource_type} | {resource.name}\n"
                    f"Subscription: {resource.subscription_id} | Location: {resource.location}\n"
                    f"Resource Group: {resource.resource_group}\n"
                    f"State: {resource.state}\n"
                    f"Tags: {resource.tags}\n"
                )
                chunks = self.chunk_text(content)
                await self.ingest_chunks(
                    collection="cloud_azure",
                    source_type="azure_resource",
                    source_id=resource.resource_id,
                    chunks=chunks,
                    title=f"Azure {resource.resource_type}: {resource.name}",
                    metadata={
                        "subscription_id": resource.subscription_id,
                        "resource_group": resource.resource_group,
                        "resource_type": resource.resource_type,
                        "state": resource.state,
                        "location": resource.location,
                    },
                    tags=[f"azure", resource.resource_type.lower(), resource.state],
                )
        logger.info(f"Azure sync done")

    async def _sync_gcp(self):
        projects = self.gcp.get_projects()
        for project_id in projects:
            resources = self.gcp.discover_all(project_id)
            for resource in resources:
                content = (
                    f"GCP | {resource.resource_type} | {resource.name}\n"
                    f"Project: {resource.project_id} | Region: {resource.region}\n"
                    f"State: {resource.state}\n"
                    f"Labels: {resource.labels}\n"
                )
                chunks = self.chunk_text(content)
                await self.ingest_chunks(
                    collection="cloud_gcp",
                    source_type="gcp_resource",
                    source_id=resource.resource_id,
                    chunks=chunks,
                    title=f"GCP {resource.resource_type}: {resource.name}",
                    metadata={
                        "project_id": resource.project_id,
                        "region": resource.region,
                        "resource_type": resource.resource_type,
                        "state": resource.state,
                    },
                    tags=[f"gcp", resource.resource_type.lower(), resource.state],
                )
        logger.info(f"GCP sync done")
