# EnterpriseMind API Reference

## Base URL: `http://localhost:8000/api/v1`

---

## Health

### `GET /health`
Returns service health status.

```json
{"status": "ok", "service": "EnterpriseMind", "version": "1.0.0"}
```

### `GET /health/ready`
Readiness probe.

### `GET /health/live`
Liveness probe.

---

## Chat

### `POST /chat`
Main chat endpoint. Sends a query to the LangGraph supervisor.

**Request:**
```json
{
    "query": "What's the architecture of the payment service?",
    "session_id": "session_abc123"
}
```

**Response:**
```json
{
    "query": "What's the architecture of the payment service?",
    "answer": "The payment service uses a microservices architecture...",
    "query_type": "doc",
    "sources": [
        {
            "title": "Payment Service Design",
            "url": "https://company.atlassian.net/wiki/spaces/...",
            "type": "📄 Documentation",
            "relevance": 0.923
        }
    ],
    "cross_references": [
        {"type": "jira", "id": "PAY-42", "context": "See ticket PAY-42..."}
    ],
    "context_count": {
        "docs": 5, "diagrams": 2, "code": 3, "jira": 4,
        "database": 0, "onprem": 0, "cloud": 0, "cross_refs": 3
    }
}
```

### `WS /ws/chat`
WebSocket endpoint for streaming chat.

**Send:**
```json
{"query": "What's the architecture?", "session_id": "default"}
```

**Receive:**
```json
{
    "query": "...",
    "answer": "...",
    "sources": [...],
    "cross_references": [...],
    "context_count": {...}
}
```

---

## Search

### `GET /search`
Direct vector search without LLM synthesis.

**Query Params:**
| Param | Type | Default | Description |
|---|---|---|---|
| `q` | string | required | Search query |
| `collection` | string | `all` | Collection to search |
| `top_k` | int | 10 | Max results (1-50) |

**Response:**
```json
{
    "query": "payment service",
    "results": [
        {
            "id": "abc123",
            "title": "Payment Service Architecture",
            "content": "The payment service handles...",
            "source_type": "confluence",
            "url": "https://...",
            "score": 0.923,
            "tags": ["architecture", "payment"]
        }
    ],
    "total": 42,
    "collections_searched": ["confluence", "jira", "github"]
}
```

### `GET /collections`
List collections with document counts.

**Response:**
```json
{
    "collections": {
        "confluence": 1523,
        "jira": 8921,
        "github": 45231,
        "gitlab": 1234,
        "database": 89,
        "onprem": 156,
        "cloud_aws": 345,
        "cloud_azure": 123,
        "cloud_gcp": 67
    }
}
```

---

## Ingestion

### `POST /ingestion/sync`
Trigger data ingestion from one or all platforms.

**Query Params:**
| Param | Type | Default | Description |
|---|---|---|---|
| `source` | string | `all` | Platform to sync (`confluence`, `jira`, `github`, `gitlab`, `database`, `onprem`, `cloud`, or `all`) |

**Response:**
```json
{
    "triggered": ["confluence", "jira", "github", "gitlab", "database", "onprem", "cloud"],
    "message": "Sync triggered for 7 sources"
}
```

### Individual Sync Endpoints:
- `POST /ingestion/sync/confluence`
- `POST /ingestion/sync/jira`
- `POST /ingestion/sync/github`
- `POST /ingestion/sync/gitlab`
- `POST /ingestion/sync/database`
- `POST /ingestion/sync/onprem`
- `POST /ingestion/sync/cloud`

---

## Error Handling

All endpoints return standard HTTP status codes:

| Code | Meaning |
|---|---|
| 200 | Success |
| 400 | Bad request (invalid params) |
| 401 | Unauthorized (missing/wrong API key) |
| 404 | Not found |
| 500 | Internal server error |

Error responses:
```json
{
    "detail": "Error message describing what went wrong"
}
```
