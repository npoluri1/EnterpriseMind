"""Tests for Pydantic models."""

from datetime import datetime

import pytest


class TestConfluenceModels:
    def test_confluence_page(self):
        from app.models.confluence import ConfluencePage
        page = ConfluencePage(
            id="123",
            title="Test Page",
            space_key="TEST",
            space_name="Test Space",
            url="http://confluence/test",
            version=1,
            author="user1",
            last_modified=datetime.utcnow(),
            content_text="Hello world",
            content_html="<p>Hello world</p>",
        )
        assert page.id == "123"
        assert page.title == "Test Page"
        assert page.space_key == "TEST"
        assert page.labels == []

    def test_confluence_page_with_labels(self):
        from app.models.confluence import ConfluencePage
        page = ConfluencePage(
            id="456",
            title="Architecture",
            space_key="ARCH",
            space_name="Arch Space",
            url="http://confluence/arch",
            version=2,
            author="user2",
            last_modified=datetime.utcnow(),
            content_text="Architecture docs",
            content_html="<p>Architecture docs</p>",
            labels=["architecture", "diagram"],
        )
        assert "architecture" in page.labels
        assert "diagram" in page.labels

    def test_diagram_metadata(self):
        from app.models.confluence import DiagramMetadata
        diagram = DiagramMetadata(
            id="img1",
            page_id="123",
            page_title="System Arch",
            filename="arch.png",
            media_type="image/png",
            download_url="http://confluence/img/arch.png",
            vision_description="Architecture diagram showing services",
            diagram_type="png",
        )
        assert diagram.page_id == "123"
        assert diagram.vision_description


class TestJiraModels:
    def test_jira_issue(self):
        from app.models.jira import JiraIssue
        issue = JiraIssue(
            id="1001",
            key="PROJ-123",
            summary="Fix login bug",
            issuetype="Bug",
            status="In Progress",
            priority="High",
            project="PROJ",
            description="Users cannot log in",
            reporter="user1",
            created=datetime.utcnow(),
            updated=datetime.utcnow(),
        )
        assert issue.key == "PROJ-123"
        assert issue.issuetype == "Bug"
        assert issue.priority == "High"

    def test_jira_epic(self):
        from app.models.jira import JiraEpic
        epic = JiraEpic(
            key="EPIC-1",
            name="Q1 Platform",
            summary="Q1 Platform Updates",
            description="All Q1 work",
            status="In Progress",
        )
        assert "Q1" in epic.summary


class TestGitHubModels:
    def test_github_repo(self):
        from app.models.github import GitHubRepo
        repo = GitHubRepo(
            id=1,
            name="test-repo",
            full_name="org/test-repo",
            description="A test repo",
            url="http://github.com/org/test-repo",
            default_branch="main",
            language="Python",
            last_modified=datetime.utcnow(),
        )
        assert repo.name == "test-repo"
        assert repo.language == "Python"

    def test_github_pr(self):
        from app.models.github import GitHubPR
        pr = GitHubPR(
            number=42,
            repo="org/test-repo",
            title="Fix the thing",
            body="Fixes PROJ-123",
            state="open",
            author="dev1",
            created=datetime.utcnow(),
            base_branch="main",
            head_branch="fix/thing",
        )
        assert pr.number == 42
        assert pr.state == "open"

    def test_github_pr_merged(self):
        from app.models.github import GitHubPR
        pr = GitHubPR(
            number=43,
            repo="org/test-repo",
            title="Merged PR",
            body="",
            state="merged",
            author="dev1",
            created=datetime.utcnow(),
            base_branch="main",
            head_branch="feature/x",
            merged_at=datetime.utcnow(),
        )
        assert pr.state == "merged"
        assert pr.merged_at is not None


class TestOnPremModels:
    def test_onprem_server(self):
        from app.models.onprem import OnPremServer, EnvironmentType
        server = OnPremServer(
            hostname="app1.dev.example.com",
            environment=EnvironmentType.DEV,
            ip_address="10.0.0.1",
            os="linux",
            os_version="Ubuntu 22.04",
            role="app_server",
        )
        assert server.environment == EnvironmentType.DEV
        assert "app1" in server.hostname

    def test_service_config(self):
        from app.models.onprem import ServiceConfig, EnvironmentType
        svc = ServiceConfig(
            name="nginx",
            server="10.0.0.1",
            environment=EnvironmentType.SIT,
            service_type="systemd",
            status="running",
        )
        assert svc.name == "nginx"
        assert svc.status == "running"

    def test_environment_type_values(self):
        from app.models.onprem import EnvironmentType
        values = [e.value for e in EnvironmentType]
        assert "dev" in values
        assert "sit" in values
        assert "ft" in values
        assert "dr" in values
        assert "prod" in values
        assert "uat" in values


class TestCloudModels:
    def test_cloud_account(self):
        from app.models.cloud import CloudAccount, CloudProvider
        account = CloudAccount(
            provider=CloudProvider.AWS,
            account_id="123456789012",
            account_name="dev-account",
            environment="dev",
        )
        assert account.provider == CloudProvider.AWS
        assert account.account_name == "dev-account"

    def test_aws_resource(self):
        from app.models.cloud import AWSResource
        resource = AWSResource(
            account_id="dev",
            region="ap-southeast-1",
            resource_id="i-1234",
            resource_type="EC2",
            name="web-server-1",
            state="running",
        )
        assert resource.resource_type == "EC2"
        assert resource.state == "running"

    def test_azure_resource(self):
        from app.models.cloud import AzureResource
        resource = AzureResource(
            subscription_id="sub1",
            resource_group="rg1",
            resource_id="/subscriptions/s/rg/rg1/...",
            resource_type="VM",
            name="vm1",
            location="southeastasia",
            state="active",
        )
        assert resource.resource_type == "VM"

    def test_gcp_resource(self):
        from app.models.cloud import GCPResource
        resource = GCPResource(
            project_id="project1",
            region="asia-southeast1",
            resource_id="instances/1",
            resource_type="ComputeEngine",
            name="instance1",
            state="RUNNING",
        )
        assert resource.resource_type == "ComputeEngine"
