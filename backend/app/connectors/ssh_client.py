"""SSH client for on-premises server access - configs, services, deployments."""

import json
import logging
from typing import Optional, AsyncIterator

import paramiko

from app.config import get_settings
from app.models.onprem import EnvironmentType, OnPremServer, ServiceConfig, DeploymentInfo

logger = logging.getLogger(__name__)


class SSHClient:
    """Connect to on-prem servers via SSH/paramiko to collect configuration data."""

    def __init__(self):
        self.settings = get_settings()
        self.servers: dict[str, OnPremServer] = {}

    def _load_servers(self):
        if not self.servers:
            configs = [
                ("dev", self.settings.onprem_dev_host, self.settings.onprem_dev_user),
                ("sit", self.settings.onprem_sit_host, self.settings.onprem_sit_user),
                ("ft", self.settings.onprem_ft_host, self.settings.onprem_ft_user),
                ("dr", self.settings.onprem_dr_host, self.settings.onprem_dr_user),
                ("prod", self.settings.onprem_prod_host, self.settings.onprem_prod_user),
            ]
            for env, host, user in configs:
                if host:
                    self.servers[env] = OnPremServer(
                        hostname=host,
                        environment=EnvironmentType(env),
                        ip_address=host,
                        os="linux",
                        os_version="",
                        role="app_server",
                    )

    def _connect(self, hostname: str, username: str) -> paramiko.SSHClient:
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect(
            hostname,
            username=username,
            key_filename=self.settings.onprem_key_path,
            timeout=10,
        )
        return client

    def _exec(self, client: paramiko.SSHClient, command: str) -> str:
        stdin, stdout, stderr = client.exec_command(command, timeout=15)
        return stdout.read().decode("utf-8", errors="replace")

    def get_server_info(self, env: str) -> Optional[OnPremServer]:
        self._load_servers()
        server = self.servers.get(env)
        if not server:
            return None
        try:
            client = self._connect(server.hostname, "root")
            hostname = self._exec(client, "hostname -f").strip()
            os_info = self._exec(client, "cat /etc/os-release 2>/dev/null | head -3").strip()
            cpu = self._exec(client, "nproc --all").strip()
            mem = self._exec(client, "free -g | awk '/^Mem:/{print $2}'").strip()
            disk = self._exec(client, "df -h / | awk 'NR==2{print $2}'").strip()
            client.close()
            server.hostname = hostname
            server.os_version = os_info
            server.cpu_cores = int(cpu) if cpu.isdigit() else 0
            server.memory_gb = int(mem) if mem.isdigit() else 0
            return server
        except Exception as e:
            logger.warning(f"SSH failed for {env} ({server.hostname}): {e}")
            return None

    def get_services(self, env: str) -> list[ServiceConfig]:
        self._load_servers()
        server = self.servers.get(env)
        if not server:
            return []
        services = []
        try:
            client = self._connect(server.hostname, "root")
            systemd_services = self._exec(
                client, "systemctl list-units --type=service --state=running --no-legend"
            ).strip().split("\n")
            for line in systemd_services[:100]:
                parts = line.split()
                if parts:
                    services.append(ServiceConfig(
                        name=parts[0],
                        server=server.hostname,
                        environment=EnvironmentType(env),
                        service_type="systemd",
                        status="running",
                    ))
            client.close()
        except Exception as e:
            logger.warning(f"Failed to get services for {env}: {e}")
        return services

    def get_config_files(self, env: str, paths: list[str]) -> dict[str, str]:
        self._load_servers()
        server = self.servers.get(env)
        if not server:
            return {}
        configs = {}
        try:
            client = self._connect(server.hostname, "root")
            for path in paths:
                content = self._exec(client, f"cat {path} 2>/dev/null || echo ''")
                configs[path] = content
            client.close()
        except Exception as e:
            logger.warning(f"Failed to get configs for {env}: {e}")
        return configs

    def get_deployment_info(self, env: str, service_name: str) -> Optional[DeploymentInfo]:
        """Get deployment info from on-prem server."""
        self._load_servers()
        server = self.servers.get(env)
        if not server:
            return None
        try:
            client = self._connect(server.hostname, "root")
            version = self._exec(
                client, f"cat /opt/{service_name}/version.txt 2>/dev/null || echo 'unknown'"
            ).strip()
            release = self._exec(
                client, f"cat /opt/{service_name}/RELEASE_NOTES.md 2>/dev/null || echo ''"
            ).strip()
            client.close()
            return DeploymentInfo(
                service_name=service_name,
                version=version,
                environment=EnvironmentType(env),
                deployed_at=None,
                deployed_by="",
                artifact_url="",
                commit_sha="",
                release_notes=release,
            )
        except Exception as e:
            logger.warning(f"Failed to get deployment info for {env}/{service_name}: {e}")
            return None

    def health_check(self, env: str) -> dict:
        self._load_servers()
        server = self.servers.get(env)
        if not server:
            return {"status": "unknown", "error": "server not configured"}
        import time
        start = time.time()
        try:
            client = self._connect(server.hostname, "root")
            client.close()
            elapsed = (time.time() - start) * 1000
            return {"status": "ok", "latency_ms": round(elapsed, 2)}
        except Exception as e:
            return {"status": "error", "error": str(e)}
