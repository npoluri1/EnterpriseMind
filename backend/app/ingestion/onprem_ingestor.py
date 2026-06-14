"""On-premises systems ingestion pipeline - servers, services, configs."""

import logging
from typing import Optional

from app.ingestion.base import BaseIngestor
from app.connectors.ssh_client import SSHClient
from app.models.onprem import EnvironmentType

logger = logging.getLogger(__name__)


class OnPremIngestor(BaseIngestor):
    """Ingests on-premises infrastructure: servers, services, config files."""

    ENVIRONMENTS = ["dev", "sit", "ft", "dr", "prod"]

    def __init__(self, embeddings=None, vector_store=None, graph_store=None):
        super().__init__("onprem", embeddings, vector_store, graph_store)
        self.client = SSHClient()

    async def sync(self):
        logger.info("Starting On-Prem sync across all environments")
        for env in self.ENVIRONMENTS:
            await self._ingest_environment(env)
        logger.info("On-Prem sync complete")

    async def sync_delta(self):
        await self.sync()

    async def _ingest_environment(self, env: str):
        server = self.client.get_server_info(env)
        if not server:
            logger.warning(f"Environment {env} not reachable, skipping")
            return
        # Ingest server info
        content = (
            f"Server: {server.hostname} ({server.ip_address})\n"
            f"Environment: {env}\n"
            f"OS: {server.os_version}\n"
            f"CPU: {server.cpu_cores} cores | RAM: {server.memory_gb} GB | Disk: {server.disk_gb} GB\n"
            f"Role: {server.role}\n"
        )
        chunks = self.chunk_text(content)
        await self.ingest_chunks(
            collection="onprem",
            source_type="onprem_server",
            source_id=f"{env}:{server.hostname}",
            chunks=chunks,
            title=f"Server: {server.hostname} ({env})",
            metadata={
                "environment": env,
                "hostname": server.hostname,
                "ip": server.ip_address,
                "os": server.os_version,
                "cpu_cores": server.cpu_cores,
                "memory_gb": server.memory_gb,
                "role": server.role,
            },
            tags=[env, server.role, "onprem"],
        )
        # Ingest services
        services = self.client.get_services(env)
        for svc in services:
            svc_content = (
                f"Service: {svc.name}\n"
                f"Server: {svc.server}\n"
                f"Environment: {svc.environment.value}\n"
                f"Type: {svc.service_type}\n"
                f"Status: {svc.status}\n"
            )
            svc_chunks = self.chunk_text(svc_content)
            await self.ingest_chunks(
                collection="onprem",
                source_type="onprem_service",
                source_id=f"{env}:{svc.name}",
                chunks=svc_chunks,
                title=f"Service: {svc.name} ({env})",
                metadata={
                    "environment": env,
                    "server": svc.server,
                    "service_type": svc.service_type,
                    "status": svc.status,
                    "port": svc.port,
                    "dependencies": svc.dependencies,
                },
                tags=[env, svc.service_type, "service"],
            )
            await self.link_entities(
                from_type="OnPremService",
                from_id=f"{env}:{svc.name}",
                to_type="OnPremServer",
                to_id=f"{env}:{server.hostname}",
                context=f"{svc.name} runs on {server.hostname} ({env})",
            )
        # Ingest config files
        config_paths = ["/etc/nginx/nginx.conf", "/etc/app/config.yml",
                        "/etc/app/application.properties", "/opt/app/env",
                        "/etc/systemd/system/*.service"]
        configs = self.client.get_config_files(env, config_paths)
        for path, content in configs.items():
            if not content.strip():
                continue
            cfg_chunks = self.chunk_text(content)
            await self.ingest_chunks(
                collection="onprem",
                source_type="onprem_config",
                source_id=f"{env}:{path}",
                chunks=cfg_chunks,
                title=f"Config: {path} ({env})",
                metadata={"environment": env, "path": path, "server": server.hostname},
                tags=[env, "config"],
            )
