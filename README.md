# 🧠 EnterpriseMind — Enterprise Knowledge Intelligence Platform

**Ask anything about your company.** EnterpriseMind ingests Confluence docs, Jira tickets, GitHub/GitLab code, database schemas, on-prem servers (Dev→Prod), and cloud infrastructure (AWS/Azure/GCP) — then lets anyone query everything via natural language.

## ✨ What It Does

| You Ask | EnterpriseMind Finds |
|---|---|
| *"What's the architecture of the payment service?"* | Confluence design docs + diagrams |
| *"Which Jira ticket introduced the retry logic?"* | Jira issue + linked PR + Confluence doc |
| *"Show me the Kafka config in production"* | GitHub config file + on-prem server config |
| *"What's running in my SIT environment?"* | On-prem services + cloud resources |
| *"What's the user_accounts table schema?"* | Database schema + foreign key relationships |
| *"Who owns the auth module?"* | Cross-referenced from Confluence + GitHub + Jira |

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React 18)                       │
│              Chat UI  ·  Search  ·  Diagram Viewer           │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP / WebSocket
┌──────────────────────────▼──────────────────────────────────┐
│               FastAPI + LangGraph (Supervisor)               │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────────┐ │
│  │ RAG  │ │Diagram│ │ Code │ │ Jira │ │  DB  │ │OnPrem/Cloud│
│  │Agent │ │Agent  │ │Agent │ │Agent │ │Agent │ │  Agent    │ │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────────┘ │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
┌──────────────┐ ┌────────────────┐ ┌────────────────┐
│  Milvus      │ │   Neo4j        │ │  PostgreSQL    │
│  Vector DB   │ │  Graph Store   │ │  Sync Logs     │
│  (embeddings)│ │ (relationships)│ │  Chat History  │
└──────────────┘ └────────────────┘ └────────────────┘
```

## 🔌 Integrated Platforms

| Platform | What's Ingested | Connection |
|---|---|---|
| **Confluence** | Pages, diagrams, code macros, attachments | REST API + API Token |
| **Jira** | Issues, epics, sprints, comments, linked issues | REST API + API Token |
| **GitHub** | Source code, PRs, workflows, file tree | Personal Access Token |
| **GitLab** | Source code, MRs, pipelines, file tree | Personal Access Token |
| **Databases** | Schemas, tables, columns, FK relationships | JDBC Connection String |
| **On-Prem (Dev/SIT/FT/DR/Prod)** | Server info, services, config files | SSH Key Access |
| **AWS** | EC2, RDS, Lambda, ECS, ELB resources | IAM Role Assumption |
| **Azure** | VMs, SQL, Functions, AKS, Storage | Service Principal |
| **GCP** | Compute Engine, Cloud SQL, Cloud Run, GKE | Service Account |

## 🔗 Cross-Reference Linking (The Killer Feature)

EnterpriseMind automatically links entities across platforms:
- Confluence pages → Jira ticket keys mentioned in page
- GitHub PRs → Jira issues in PR descriptions
- Jira issues → Epic parent + linked issues
- On-prem services → Config files → Environment
- Cloud resources → Tags → Projects

Ask a question about *one* thing, get answers from *all* platforms.

## 🚀 Quick Start

```bash
# 1. Clone
cd EnterpriseMind

# 2. Copy env and fill in your tokens
cp .env.example .env

# 3. Start infrastructure
docker compose up -d milvus postgres neo4j redis

# 4. Start backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# 5. Start frontend
cd ../frontend
npm install
npm run dev

# 6. Trigger data ingestion
curl -X POST http://localhost:8000/api/v1/ingestion/sync?source=all

# 7. Start chatting!
open http://localhost:3000
```

## 🐳 Full Docker Deploy

```bash
docker compose up -d --build
```

## 📁 Project Structure

```
EnterpriseMind/
├── backend/
│   └── app/
│       ├── main.py              # FastAPI entry point
│       ├── config.py            # All env configuration
│       ├── models/              # Pydantic data models per platform
│       ├── core/                # LLM, Embeddings, VectorStore, GraphStore
│       ├── connectors/          # 9 platform API clients
│       ├── ingestion/           # 7 ingestion pipelines
│       ├── agents/              # LangGraph agent system (8 agents)
│       ├── api/                 # REST + WebSocket endpoints
│       └── db/                  # SQLAlchemy + migrations
├── frontend/
│   └── src/
│       ├── components/          # Chat, SourceCard, DiagramViewer, CodeBlock
│       ├── pages/               # Dashboard, Search
│       ├── hooks/               # useChat custom hook
│       └── services/            # API client
├── infra/
│   ├── terraform/               # AWS ECS Fargate deployment
│   └── k8s/                     # Kubernetes manifests
├── docs/
│   ├── ARCHITECTURE.md
│   ├── SETUP.md
│   └── API.md
├── scripts/                     # Setup & sync utilities
├── docker-compose.yml
└── .env.example
```

## 🧠 Tech Stack

| Component | Technology |
|---|---|
| **Backend** | Python 3.12, FastAPI, LangGraph |
| **LLM** | Claude Sonnet (Bedrock) / GPT-4o / Claude API |
| **Embeddings** | Cohere / OpenAI / sentence-transformers |
| **Vector DB** | Milvus (multi-collection per platform) |
| **Graph DB** | Neo4j (cross-entity relationships) |
| **Cache** | Redis |
| **DB** | PostgreSQL (sync logs, chat history) |
| **Frontend** | React 18, Tailwind, react-markdown, Shiki |
| **Code Parsing** | tree-sitter (multi-language AST) |
| **OCR** | Tesseract/Pillow (diagram analysis via vision LLM) |
| **Deploy** | Docker Compose / ECS Fargate / Kubernetes |

## 🔐 Security

- All credentials via `.env` or AWS Secrets Manager
- Confluence/Jira: API tokens (not passwords)
- GitHub/GitLab: Scoped PATs
- On-Prem: SSH key access
- Cloud: IAM role assumption (no static keys)
- All data stays within your VPC / network
- PII/credentials filtered before embedding

## 📊 License

Enterprise License — LTA Singapore GovTech aligned (IM8 compliant)
