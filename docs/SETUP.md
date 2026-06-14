# EnterpriseMind Setup Guide

## Prerequisites

- Python 3.12+
- Node.js 20+
- Docker & Docker Compose
- Access to your company's platforms (Confluence, Jira, GitHub, etc.)

## Step 1: Infrastructure

Start the required infrastructure services:

```bash
docker compose up -d milvus postgres neo4j redis
```

This starts:
- **Milvus** (port 19530) — vector database
- **PostgreSQL** (port 5432) — metadata/sync logs
- **Neo4j** (port 7474/7687) — graph relationships
- **Redis** (port 6379) — caching/pub-sub

## Step 2: Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend runs on http://localhost:8000

## Step 3: Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:3000

## Step 4: Configuration

Edit `.env` with your credentials:

| Variable | Where to Get It |
|---|---|
| `CONFLUENCE_API_TOKEN` | https://id.atlassian.com/manage/api-tokens |
| `JIRA_API_TOKEN` | https://id.atlassian.com/manage/api-tokens |
| `GITHUB_TOKEN` | GitHub Settings → Developer Settings → PAT |
| `GITLAB_TOKEN` | GitLab Settings → Access Tokens |
| `AWS_ACCESS_KEY_ID` | AWS IAM User with programmatic access |
| `AWS_SECRET_ACCESS_KEY` | AWS IAM User |
| `AZURE_*` | Azure AD App Registration |
| `GCP_SERVICE_ACCOUNT_PATH` | GCP IAM Service Account JSON |

## Step 5: Ingest Data

```bash
# Ingest all platforms
curl -X POST http://localhost:8000/api/v1/ingestion/sync?source=all

# Or one at a time
curl -X POST http://localhost:8000/api/v1/ingestion/sync/confluence
curl -X POST http://localhost:8000/api/v1/ingestion/sync/jira
curl -X POST http://localhost:8000/api/v1/ingestion/sync/github
curl -X POST http://localhost:8000/api/v1/ingestion/sync/gitlab
curl -X POST http://localhost:8000/api/v1/ingestion/sync/database
curl -X POST http://localhost:8000/api/v1/ingestion/sync/onprem
curl -X POST http://localhost:8000/api/v1/ingestion/sync/cloud
```

## Step 6: Start Chatting

Open http://localhost:3000 and ask questions!

## Environment-Specific Setup

### On-Prem (Dev/SIT/FT/DR/Prod)

Ensure SSH key is loaded:
```bash
ssh-add ~/.ssh/id_rsa
```

Test connectivity:
```bash
ssh deploy@dev-server.company.com
```

### AWS Cloud

Create a EnterpriseMindReader IAM role in each account with read-only permissions:
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "ec2:Describe*",
                "rds:Describe*",
                "lambda:List*",
                "ecs:List*",
                "elasticloadbalancing:Describe*"
            ],
            "Resource": "*"
        }
    ]
}
```

### Azure Cloud

Create a service principal:
```bash
az ad sp create-for-rbac --name "enterprisemind-reader" --role Reader
```

### GCP Cloud

Create a service account with `compute.viewer`, `cloudsql.viewer`, `run.viewer`, `container.viewer` roles.
