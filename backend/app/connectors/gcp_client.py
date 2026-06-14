"""GCP cloud client - discovers Compute Engine, Cloud SQL, Cloud Run, GKE resources."""

import logging
from typing import Optional

from app.config import get_settings
from app.models.cloud import GCPResource, CloudAccount

logger = logging.getLogger(__name__)


class GCPClient:
    """Discovers GCP resources across projects."""

    def __init__(self):
        self.settings = get_settings()
        self.credentials = None
        self._init_credentials()

    def _init_credentials(self):
        from google.auth import default as google_default
        from google.oauth2 import service_account
        if self.settings.gcp_service_account_path:
            self.credentials = service_account.Credentials.from_service_account_file(
                self.settings.gcp_service_account_path,
                scopes=["https://www.googleapis.com/auth/cloud-platform"],
            )
        else:
            self.credentials, _ = google_default(scopes=["https://www.googleapis.com/auth/cloud-platform"])

    def get_projects(self) -> list[str]:
        from google.cloud import resource_manager
        client = resource_manager.Client(credentials=self.credentials)
        if self.settings.gcp_project_ids == "ALL":
            return [p.project_id for p in client.list_projects() if p.status == "ACTIVE"]
        return [p.strip() for p in self.settings.gcp_project_ids.split(",") if p.strip()]

    def discover_compute_instances(self, project_id: str, region: str = "asia-southeast1") -> list[GCPResource]:
        from google.cloud import compute_v1
        client = compute_v1.InstancesClient(credentials=self.credentials)
        resources = []
        try:
            instances = client.list(project=project_id, zone=region)
            for instance in instances:
                resources.append(GCPResource(
                    project_id=project_id,
                    region=region,
                    resource_id=instance.name,
                    resource_type="ComputeEngine",
                    name=instance.name,
                    state=instance.status,
                    labels=dict(instance.labels) if instance.labels else {},
                    configuration={
                        "machine_type": instance.machine_type.split("/")[-1] if instance.machine_type else "",
                        "cpu_platform": instance.cpu_platform or "",
                    },
                ))
        except Exception as e:
            logger.warning(f"Failed to discover compute in {project_id}/{region}: {e}")
        return resources

    def discover_gke_clusters(self, project_id: str, region: str = "asia-southeast1") -> list[GCPResource]:
        from google.cloud.container_v1 import ClusterManagerClient
        try:
            client = ClusterManagerClient(credentials=self.credentials)
            parent = f"projects/{project_id}/locations/{region}"
            clusters = client.list_clusters(parent=parent)
            resources = []
            for cluster in clusters.clusters:
                resources.append(GCPResource(
                    project_id=project_id,
                    region=region,
                    resource_id=cluster.name,
                    resource_type="GKE",
                    name=cluster.name,
                    state=cluster.status.name,
                    labels=dict(cluster.resource_labels) if cluster.resource_labels else {},
                    configuration={
                        "cluster_version": cluster.current_master_version,
                        "node_count": sum(np.initial_node_count for np in cluster.node_pools) if cluster.node_pools else 0,
                        "endpoint": cluster.endpoint,
                    },
                ))
            return resources
        except Exception as e:
            logger.warning(f"Failed to discover GKE in {project_id}: {e}")
            return []

    def discover_cloud_run(self, project_id: str, region: str = "asia-southeast1") -> list[GCPResource]:
        from google.cloud.run_v2 import ServicesClient
        try:
            client = ServicesClient(credentials=self.credentials)
            parent = f"projects/{project_id}/locations/{region}"
            resources = []
            for service in client.list_services(parent=parent):
                resources.append(GCPResource(
                    project_id=project_id,
                    region=region,
                    resource_id=service.name,
                    resource_type="CloudRun",
                    name=service.uid,
                    state="active",
                    labels=dict(service.labels) if service.labels else {},
                    configuration={
                        "uri": service.uri,
                        "revision": service.latest_ready_revision.split("/")[-1] if service.latest_ready_revision else "",
                    },
                ))
            return resources
        except Exception as e:
            logger.warning(f"Failed to discover Cloud Run in {project_id}: {e}")
            return []

    def discover_all(self, project_id: str, region: str = "asia-southeast1") -> list[GCPResource]:
        all_resources = []
        all_resources.extend(self.discover_compute_instances(project_id, region))
        all_resources.extend(self.discover_gke_clusters(project_id, region))
        all_resources.extend(self.discover_cloud_run(project_id, region))
        logger.info(f"Discovered {len(all_resources)} GCP resources in {project_id}/{region}")
        return all_resources

    def health_check(self) -> bool:
        try:
            projects = self.get_projects()
            return len(projects) > 0
        except Exception:
            return False
