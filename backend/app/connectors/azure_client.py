"""Azure cloud client - discovers VMs, SQL, Functions, AKS, Storage resources."""

import logging
from datetime import datetime
from typing import Optional

from azure.identity import ClientSecretCredential, DefaultAzureCredential
from azure.mgmt.resource import ResourceManagementClient
from azure.mgmt.compute import ComputeManagementClient

from app.config import get_settings
from app.models.cloud import AzureResource, CloudAccount

logger = logging.getLogger(__name__)


class AzureClient:
    """Discovers Azure resources across subscriptions."""

    def __init__(self):
        self.settings = get_settings()
        self.credential = None
        self._init_credential()

    def _init_credential(self):
        if all([self.settings.azure_tenant_id, self.settings.azure_client_id, self.settings.azure_client_secret]):
            self.credential = ClientSecretCredential(
                tenant_id=self.settings.azure_tenant_id,
                client_id=self.settings.azure_client_id,
                client_secret=self.settings.azure_client_secret,
            )
        else:
            self.credential = DefaultAzureCredential()

    def get_subscriptions(self) -> list[str]:
        from azure.mgmt.resource import SubscriptionClient
        sub_client = SubscriptionClient(self.credential)
        subs = []
        for sub in sub_client.subscriptions.list():
            if self.settings.azure_subscriptions == "ALL":
                subs.append(sub.subscription_id)
            elif sub.subscription_id in self.settings.azure_subscriptions.split(","):
                subs.append(sub.subscription_id)
        return subs

    def discover_vms(self, subscription_id: str) -> list[AzureResource]:
        compute = ComputeManagementClient(self.credential, subscription_id)
        resources = []
        for vm in compute.virtual_machines.list_all():
            resources.append(AzureResource(
                subscription_id=subscription_id,
                resource_group=vm.id.split("/")[4],
                resource_id=vm.id,
                resource_type="VM",
                name=vm.name,
                location=vm.location,
                state=vm.provisioning_state or "unknown",
                tags=vm.tags or {},
                configuration={
                    "vm_size": vm.hardware_profile.vm_size if vm.hardware_profile else "",
                    "os": vm.storage_profile.os_disk.os_type if vm.storage_profile and vm.storage_profile.os_disk else "",
                },
            ))
        return resources

    def discover_resources(self, subscription_id: str) -> list[AzureResource]:
        resource_client = ResourceManagementClient(self.credential, subscription_id)
        resources = []
        for r in resource_client.resources.list():
            resources.append(AzureResource(
                subscription_id=subscription_id,
                resource_group=r.id.split("/")[4] if "/resourceGroups/" in r.id else "",
                resource_id=r.id,
                resource_type=r.type.split("/")[-1] if "/" in r.type else r.type,
                name=r.name,
                location=r.location or "",
                state="active",
                tags=r.tags or {},
                configuration={},
            ))
        return resources

    def discover_all(self, subscription_id: str) -> list[AzureResource]:
        all_resources = []
        all_resources.extend(self.discover_vms(subscription_id))
        all_resources.extend(self.discover_resources(subscription_id))
        logger.info(f"Discovered {len(all_resources)} Azure resources in sub {subscription_id}")
        return all_resources

    def health_check(self) -> bool:
        try:
            subs = self.get_subscriptions()
            return len(subs) > 0
        except Exception:
            return False
