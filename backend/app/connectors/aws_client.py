"""AWS cloud client - discovers EC2, RDS, Lambda, ECS, S3, ELB resources."""

import json
import logging
from datetime import datetime
from typing import Optional

import boto3
from botocore.config import Config as BotoConfig

from app.config import get_settings
from app.models.cloud import AWSResource, CloudAccount

logger = logging.getLogger(__name__)


class AWSClient:
    """Discovers AWS resources across accounts and regions."""

    def __init__(self):
        self.settings = get_settings()
        self.accounts: list[CloudAccount] = []
        self._init_accounts()

    def _init_accounts(self):
        if not self.settings.aws_accounts:
            return
        for acct in self.settings.aws_accounts.split(","):
            acct = acct.strip()
            role_arn_attr = f"aws_role_arn_{acct}"
            role_arn = getattr(self.settings, role_arn_attr, None)
            self.accounts.append(CloudAccount(
                provider="aws",
                account_id=acct,
                account_name=acct,
                environment=acct,
            ))

    def _assume_role(self, account_id: str) -> boto3.Session:
        if not account_id or account_id in self.settings.aws_access_key_id or not self.accounts:
            return boto3.Session(
                aws_access_key_id=self.settings.aws_access_key_id,
                aws_secret_access_key=self.settings.aws_secret_access_key,
                region_name=self.settings.aws_region,
            )
        sts = boto3.client(
            "sts",
            aws_access_key_id=self.settings.aws_access_key_id,
            aws_secret_access_key=self.settings.aws_secret_access_key,
        )
        role_arn = f"arn:aws:iam::{account_id}:role/EnterpriseMindReader"
        response = sts.assume_role(RoleArn=role_arn, RoleSessionName="EnterpriseMind")
        creds = response["Credentials"]
        return boto3.Session(
            aws_access_key_id=creds["AccessKeyId"],
            aws_secret_access_key=creds["SecretAccessKey"],
            aws_session_token=creds["SessionToken"],
            region_name=self.settings.aws_region,
        )

    def discover_ec2(self, session: boto3.Session, account_id: str, region: str) -> list[AWSResource]:
        ec2 = session.client("ec2", region_name=region)
        resources = []
        paginator = ec2.get_paginator("describe_instances")
        for page in paginator.paginate():
            for reservation in page["Reservations"]:
                for instance in reservation["Instances"]:
                    resources.append(AWSResource(
                        account_id=account_id,
                        region=region,
                        resource_id=instance["InstanceId"],
                        resource_type="EC2",
                        name=self._get_tag(instance, "Name") or instance["InstanceId"],
                        state=instance["State"]["Name"],
                        tags={t["Key"]: t["Value"] for t in instance.get("Tags", [])},
                        configuration={
                            "instance_type": instance["InstanceType"],
                            "vpc_id": instance.get("VpcId", ""),
                            "subnet_id": instance.get("SubnetId", ""),
                            "private_ip": instance.get("PrivateIpAddress", ""),
                            "public_ip": instance.get("PublicIpAddress", ""),
                        },
                        security_groups=[sg["GroupName"] for sg in instance.get("SecurityGroups", [])],
                        created=instance["LaunchTime"],
                    ))
        return resources

    def discover_rds(self, session: boto3.Session, account_id: str, region: str) -> list[AWSResource]:
        rds = session.client("rds", region_name=region)
        resources = []
        for instance in rds.describe_db_instances().get("DBInstances", []):
            resources.append(AWSResource(
                account_id=account_id,
                region=region,
                resource_id=instance["DBInstanceIdentifier"],
                resource_type="RDS",
                name=instance["DBInstanceIdentifier"],
                state=instance["DBInstanceStatus"],
                tags={t["Key"]: t["Value"] for t in instance.get("TagList", [])},
                configuration={
                    "engine": instance["Engine"],
                    "engine_version": instance["EngineVersion"],
                    "instance_class": instance["DBInstanceClass"],
                    "storage_gb": instance["AllocatedStorage"],
                    "multi_az": instance["MultiAZ"],
                    "endpoint": instance["Endpoint"]["Address"] if instance.get("Endpoint") else "",
                },
            ))
        return resources

    def discover_lambda(self, session: boto3.Session, account_id: str, region: str) -> list[AWSResource]:
        lambda_client = session.client("lambda", region_name=region)
        resources = []
        for fn in lambda_client.list_functions().get("Functions", []):
            resources.append(AWSResource(
                account_id=account_id,
                region=region,
                resource_id=fn["FunctionArn"],
                resource_type="Lambda",
                name=fn["FunctionName"],
                state="active",
                configuration={
                    "runtime": fn.get("Runtime", ""),
                    "memory": fn.get("MemorySize", 128),
                    "timeout": fn.get("Timeout", 3),
                    "handler": fn.get("Handler", ""),
                },
                tags=fn.get("Tags", {}),
                last_modified=fn.get("LastModified", ""),
            ))
        return resources

    def discover_ecs(self, session: boto3.Session, account_id: str, region: str) -> list[AWSResource]:
        ecs = session.client("ecs", region_name=region)
        resources = []
        for cluster in ecs.list_clusters().get("clusterArns", []):
            cluster_name = cluster.split("/")[-1]
            services = ecs.list_services(cluster=cluster_name).get("serviceArns", [])
            for svc_arn in services:
                svc_name = svc_arn.split("/")[-1]
                resources.append(AWSResource(
                    account_id=account_id,
                    region=region,
                    resource_id=svc_arn,
                    resource_type="ECS",
                    name=svc_name,
                    state="active",
                    configuration={"cluster": cluster_name},
                    tags={},
                ))
        return resources

    def discover_elb(self, session: boto3.Session, account_id: str, region: str) -> list[AWSResource]:
        elbv2 = session.client("elbv2", region_name=region)
        resources = []
        for lb in elbv2.describe_load_balancers().get("LoadBalancers", []):
            resources.append(AWSResource(
                account_id=account_id,
                region=region,
                resource_id=lb["LoadBalancerArn"],
                resource_type="ELB",
                name=lb["LoadBalancerName"],
                state=lb["State"]["Code"],
                configuration={
                    "type": lb["Type"],
                    "scheme": lb["Scheme"],
                    "dns_name": lb["DNSName"],
                },
                tags={},
            ))
        return resources

    def discover_all(self, account_id: str, region: str = "ap-southeast-1") -> list[AWSResource]:
        session = self._assume_role(account_id)
        all_resources = []
        all_resources.extend(self.discover_ec2(session, account_id, region))
        all_resources.extend(self.discover_rds(session, account_id, region))
        all_resources.extend(self.discover_lambda(session, account_id, region))
        all_resources.extend(self.discover_ecs(session, account_id, region))
        all_resources.extend(self.discover_elb(session, account_id, region))
        logger.info(f"Discovered {len(all_resources)} AWS resources in {account_id}/{region}")
        return all_resources

    def _get_tag(self, resource: dict, key: str) -> Optional[str]:
        for tag in resource.get("Tags", []):
            if tag["Key"] == key:
                return tag["Value"]
        return None

    def health_check(self, account_id: str = "") -> bool:
        try:
            session = self._assume_role(account_id or "default")
            sts = session.client("sts")
            sts.get_caller_identity()
            return True
        except Exception:
            return False
