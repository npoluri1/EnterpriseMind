# EnterpriseMind Architecture

## Overview

EnterpriseMind is a multi-agent LangGraph system that ingests enterprise knowledge from 9+ platforms and exposes a unified natural-language interface.

## System Architecture

```
                    ┌─────────────────────────────┐
                    │      React 18 Frontend       │
                    │  (Vite · Tailwind · Shiki)   │
                    └──────────┬──────────────────┘
                               │ HTTP / WebSocket
                    ┌──────────▼──────────────────┐
                    │    FastAPI (Uvicorn)         │
                    │    LangGraph Supervisor      │
                    └──────────┬──────────────────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         │                     │                     │
         ▼                     ▼                     ▼
   ┌──────────┐         ┌────────────┐        ┌──────────┐
   │  Milvus  │         │   Neo4j    │        │PostgreSQL│
   │Vector DB │         │ Graph Store│        │ Metadata │
   └──────────┘         └────────────┘        └──────────┘
```

## Agent Architecture (LangGraph)

The Supervisor Agent uses a `StateGraph` with the following nodes:

```
                    ┌──────────────┐
                    │   Classify   │  ← LLM classifies query type
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │  RAG     │ │ Diagram  │ │  Code    │
        │  Agent   │ │  Agent   │ │  Agent   │
        └────┬─────┘ └────┬─────┘ └────┬─────┘
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │  Jira    │ │   DB     │ │ OnPrem/  │
        │  Agent   │ │  Agent   │ │ Cloud Ag │
        └────┬─────┘ └────┬─────┘ └────┬─────┘
             └────────────┼────────────┘
                          ▼
                  ┌───────────────┐
                  │ Cross-Ref     │  ← Neo4j graph traversal
                  │ Linker        │
                  └───────┬───────┘
                          ▼
                  ┌───────────────┐
                  │  Assemble     │  ← LLM synthesizes final answer
                  │  Answer       │
                  └───────────────┘
```

## Data Flow

1. **Ingestion**: Cron job / API triggers ingestion from each platform
2. **Chunking**: Text split into overlapping chunks (1000 chars, 200 overlap)
3. **Embedding**: Each chunk embedded via Cohere/OpenAI/sentence-transformers
4. **Storage**: Vectors → Milvus, Relationships → Neo4j, Metadata → PostgreSQL
5. **Query**: User query → classified → routed to specialist agents
6. **Retrieval**: Vector search + graph traversal + cross-reference resolution
7. **Synthesis**: LLM assembles answer with source citations

## Collection Strategy (Milvus)

Each platform has a dedicated Milvus collection:

| Collection | Content | Dimensions |
|---|---|---|
| `enterprisemind_confluence` | Docs + diagrams | 1024 |
| `enterprisemind_jira` | Tickets + epics | 1024 |
| `enterprisemind_github` | Code + PRs + workflows | 1024 |
| `enterprisemind_gitlab` | Code + MRs + pipelines | 1024 |
| `enterprisemind_database` | Table schemas | 1024 |
| `enterprisemind_onprem` | Servers + services + configs | 1024 |
| `enterprisemind_cloud_aws` | EC2, RDS, Lambda, ECS, ELB | 1024 |
| `enterprisemind_cloud_azure` | VMs, SQL, AKS, Storage | 1024 |
| `enterprisemind_cloud_gcp` | Compute, Cloud SQL, GKE | 1024 |

## Graph Model (Neo4j)

Node types: `ConfluencePage`, `JiraIssue`, `JiraEpic`, `GitHubPR`, `GitLabMR`, `GitHubFile`, `GitLabFile`, `DatabaseTable`, `OnPremServer`, `OnPremService`, `AWSResource`, `AzureResource`, `GCPResource`

Relationship types: `REFERENCES`, `REFERENCED_BY`, `BELONGS_TO`, `DEPENDS_ON`, `RUNS_ON`, `HAS_CONFIG`

## Security Model

- All connectors use scoped credentials (API tokens, PATs, IAM roles)
- No production passwords stored in code
- On-prem access via SSH key forwarding (no agent keys stored)
- Cloud access via IAM role assumption (no static credentials)
- All data stays within corporate VPC / network
- Audit logging via CloudWatch / PostgreSQL
