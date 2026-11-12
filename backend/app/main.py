"""EnterpriseMind - Enterprise Knowledge Intelligence Platform.

Lean end-to-end implementation: ingest documents, search them with deterministic
hash embeddings (384-d), and answer questions with extractive, grounded answers
with citations. No external LLM is required to run.
"""

from __future__ import annotations

import hashlib
import math
import os
import re
import sqlite3
import sys
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "data"
DATA_DIR.mkdir(exist_ok=True)
DB_PATH = Path(os.environ.get("ENTERPRISEMIND_DB", str(DATA_DIR / "enterprisemind.db")))
DIM = 384

SCHEMA = """
CREATE TABLE IF NOT EXISTS documents (
  doc_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'manual',
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS chunks (
  chunk_id TEXT PRIMARY KEY,
  doc_id TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  body TEXT NOT NULL,
  embedding TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chunks_doc ON chunks(doc_id);
CREATE TABLE IF NOT EXISTS questions (
  question_id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  citations TEXT NOT NULL,
  grounded INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
"""


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.executescript(SCHEMA)
    return conn


def _now() -> str:
    from datetime import datetime, timezone

    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def _new_id(prefix: str) -> str:
    import uuid

    return f"{prefix}_{uuid.uuid4().hex[:12]}"


def embed(text: str) -> list[float]:
    vec = [0.0] * DIM
    for token in re.findall(r"[a-z0-9]+", (text or "").lower()):
        h = hashlib.sha256(token.encode()).digest()
        idx = int.from_bytes(h[:4], "big") % DIM
        sign = 1.0 if h[4] % 2 == 0 else -1.0
        vec[idx] += sign
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]


def cosine(a: list[float], b: list[float]) -> float:
    d = sum(x * y for x, y in zip(a, b))
    if d <= 0.0:
        return 0.0
    return d / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))


def chunk_text(body: str, size: int = 500) -> list[str]:
    sentences = re.split(r"(?<=[.!?])\s+", body.strip())
    chunks, current = [], ""
    for s in sentences:
        if not s:
            continue
        if len(current) + len(s) + 1 <= size:
            current = (current + " " + s).strip()
        else:
            if current:
                chunks.append(current)
            current = s
    if current:
        chunks.append(current)
    if not chunks:
        chunks = [body]
    return chunks


def index_document(conn: sqlite3.Connection, *, title: str, body: str, source: str = "manual", doc_id: str | None = None):
    doc_id = doc_id or _new_id("doc")
    conn.execute(
        "INSERT INTO documents (doc_id, title, source, body, created_at) VALUES (?,?,?,?,?)",
        (doc_id, title, source, body, _now()),
    )
    for i, chunk in enumerate(chunk_text(body)):
        emb = embed(chunk)
        import json

        conn.execute(
            "INSERT INTO chunks (chunk_id, doc_id, chunk_index, body, embedding) VALUES (?,?,?,?,?)",
            (f"{doc_id}#{i}", doc_id, i, chunk, json.dumps(emb)),
        )
    return doc_id


def search(conn: sqlite3.Connection, *, query: str, top_k: int = 5):
    import json

    all_chunks = conn.execute("SELECT chunk_id, doc_id, chunk_index, body, embedding FROM chunks").fetchall()
    q = embed(query)
    scored = []
    for row in all_chunks:
        emb = json.loads(row["embedding"])
        scored.append((cosine(q, emb), row))
    scored.sort(key=lambda x: -x[0])
    results = []
    for score, row in scored[:top_k]:
        if score <= 0:
            continue
        doc = conn.execute("SELECT title, source FROM documents WHERE doc_id = ?", (row["doc_id"],)).fetchone()
        results.append(
            {
                "chunk_id": row["chunk_id"],
                "doc_id": row["doc_id"],
                "title": doc["title"] if doc else "",
                "source": doc["source"] if doc else "",
                "snippet": row["body"][:300],
                "score": round(score, 4),
            }
        )
    return results


def answer(conn: sqlite3.Connection, *, question: str, top_k: int = 5):
    import json

    hits = search(conn, query=question, top_k=top_k)
    if not hits:
        now = _now()
        rid = _new_id("qna")
        conn.execute(
            "INSERT INTO questions (question_id, question, answer, citations, grounded, created_at) VALUES (?,?,?,?,?,?)",
            (rid, question, "No grounded evidence found in the indexed knowledge; refusing to speculate.", "[]", 0, now),
        )
        return {"question": question, "answer": "No grounded evidence found in the indexed knowledge; refusing to speculate.", "citations": [], "grounded": False}
    best = hits[0]
    answer_text = (
        f"Based on the indexed knowledge ({best['title']} / {best['source']}): "
        + " ".join(h["snippet"][:180] for h in hits[:3])
    )
    citations = [h["chunk_id"] for h in hits]
    now = _now()
    rid = _new_id("qna")
    conn.execute(
        "INSERT INTO questions (question_id, question, answer, citations, grounded, created_at) VALUES (?,?,?,?,?,?)",
        (rid, question, answer_text, json.dumps(citations), 1, now),
    )
    return {"question": question, "answer": answer_text, "citations": citations, "grounded": True}


@asynccontextmanager
async def lifespan(app: FastAPI):
    conn = _connect()
    conn.close()
    yield


app = FastAPI(title="EnterpriseMind", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    conn = _connect()
    count = conn.execute("SELECT COUNT(*) AS n FROM documents").fetchone()["n"]
    chunks = conn.execute("SELECT COUNT(*) AS n FROM chunks").fetchone()["n"]
    conn.close()
    return {"status": "ok", "service": "enterprisemind", "version": "1.0.0", "documents": count, "chunks": chunks}


@app.get("/metrics")
def metrics():
    conn = _connect()
    docs = conn.execute("SELECT COUNT(*) AS n FROM documents").fetchone()["n"]
    chunks = conn.execute("SELECT COUNT(*) AS n FROM chunks").fetchone()["n"]
    qna = conn.execute("SELECT COUNT(*) AS n FROM questions").fetchone()["n"]
    conn.close()
    return f"enterprisemind_documents_total {docs}\nenterprisemind_chunks_total {chunks}\nenterprisemind_questions_total {qna}\nenterprisemind_up 1\n"


@app.post("/api/documents", status_code=201)
def ingest_document(body: dict):
    title = body.get("title")
    body_text = body.get("body")
    if not title or not body_text:
        raise HTTPException(status_code=400, detail="title and body are required")
    conn = _connect()
    doc_id = index_document(conn, title=title, body=body_text, source=body.get("source") or "manual", doc_id=body.get("doc_id"))
    conn.commit()
    doc = conn.execute("SELECT doc_id, title, source, created_at FROM documents WHERE doc_id = ?", (doc_id,)).fetchone()
    conn.close()
    return dict(doc)


@app.get("/api/documents")
def list_documents():
    conn = _connect()
    rows = conn.execute("SELECT doc_id, title, source, created_at FROM documents ORDER BY created_at DESC LIMIT 100").fetchall()
    conn.close()
    return {"items": [dict(r) for r in rows], "count": len(rows)}


@app.post("/api/search")
def search_endpoint(body: dict):
    query = body.get("query")
    if not query:
        raise HTTPException(status_code=400, detail="query is required")
    top_k = int(body.get("top_k", 5))
    conn = _connect()
    hits = search(conn, query=query, top_k=top_k)
    conn.close()
    return {"query": query, "hits": hits, "count": len(hits)}


@app.post("/api/ask")
def ask_endpoint(body: dict):
    question = body.get("question")
    if not question:
        raise HTTPException(status_code=400, detail="question is required")
    top_k = int(body.get("top_k", 5))
    conn = _connect()
    out = answer(conn, question=question, top_k=top_k)
    conn.commit()
    conn.close()
    return out


@app.get("/api/questions")
def list_questions(limit: int = 20):
    import json

    conn = _connect()
    rows = conn.execute("SELECT question_id, question, answer, citations, grounded, created_at FROM questions ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    conn.close()
    return {"items": [{**dict(r), "citations": json.loads(r["citations"])} for r in rows], "count": len(rows)}


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run(app, host="0.0.0.0", port=port)
