"""Seed data - populates the local vector store with realistic sample data for demo/testing."""

import logging

logger = logging.getLogger(__name__)

# ── Import the massive generator ──
try:
    from app.core.seed_generator import generate_all_seed_data
    HAS_GENERATOR = True
except ImportError:
    HAS_GENERATOR = False
    logger.warning("seed_generator not available, falling back to minimal seed")


async def seed_demo_data(
    embeddings,
    vector_store,
    force: bool = False,
) -> int:
    """Seed the vector store with demo data. Uses the massive generator (1500+ docs)."""
    # Check if data already exists
    collections = await vector_store.list_collections()
    total = sum(collections.values())

    if total > 0 and not force:
        logger.info(f"Vector store already has {total} items, skipping seed")
        return 0

    # Try the massive generator first (1500+ documents)
    if HAS_GENERATOR:
        logger.info("Using massive seed generator (1500+ documents)...")
        try:
            count = await generate_all_seed_data(embeddings, vector_store, force=force)
            if count > 0:
                logger.info(f"✅ Massive seed complete: {count} documents stored")
                return count
        except Exception as e:
            logger.warning(f"Massive seed generator failed: {e}. Falling back to minimal seed.")

    # Fallback to minimal seed if generator not available
    logger.info("Falling back to minimal seed data (21 documents)...")
    count = await _minimal_seed(embeddings, vector_store, force)
    logger.info(f"Minimal seed complete: {count} documents stored")
    return count


async def _minimal_seed(embeddings, vector_store, force=False) -> int:
    """Minimal fallback seed with 21 sample documents."""
    import uuid

    CONFLUENCE_PAGES = [
        {
            "title": "Payment Service Architecture",
            "content": "# Payment Service Architecture\n\n## Overview\nThe Payment Service handles financial transactions. Supporting Stripe, PayPal, and bank transfers.\n\n## Tech Stack\n- Node.js 20 + TypeScript + Express\n- PostgreSQL + Redis + Kafka\n\n## Key Components\n1. Payment Gateway - Stripe integration\n2. Fraud Detection - ML-based scoring\n3. Reconciliation Engine - Daily batch processing\n\n## Flow\nUser initiates payment → Gateway tokenizes → Fraud check → Kafka event → Notification",
            "url": "https://confluence.atlassian.net/wiki/spaces/ENG/pages/1245",
            "tags": ["architecture", "payment", "microservices", "stripe"],
            "space": "ENG",
        },
        {
            "title": "Authentication Module Design",
            "content": "# Authentication Module Design\n\nThe Auth module provides OAuth 2.0 + OpenID Connect authentication.\n\n## Features\n- SSO with Okta + Azure AD\n- JWT token management with refresh tokens\n- RBAC support\n- MFA (TOTP, SMS)\n\n## Related Issues\n- AUTH-42: OAuth 2.0 implementation\n- AUTH-55: MFA support",
            "url": "https://confluence.atlassian.net/wiki/spaces/SEC/pages/789",
            "tags": ["auth", "security", "oauth", "sso", "rbac"],
            "space": "SEC",
        },
        {
            "title": "RAG Agent & Supervisor Agent Architecture",
            "content": "# RAG Agent & Supervisor Agent Architecture\n\nThe RAG Agent retrieves and synthesizes information using vector similarity search. The Supervisor Agent orchestrates specialist agents using LangGraph.",
            "url": "https://confluence.atlassian.net/wiki/spaces/ENG/pages/1890",
            "tags": ["rag", "supervisor", "agent", "architecture"],
            "space": "ENG",
        },
    ]

    JIRA_ISSUES = [
        {
            "key": "PAY-101",
            "title": "Integrate Stripe Payment Gateway",
            "content": "Integrate Stripe as the primary payment gateway with idempotency keys and 3D Secure.",
            "status": "Done",
            "priority": "High",
            "assignee": "Sarah Chen",
            "sprint": "Payment Sprint 4",
            "epic": "Payment Platform",
        },
        {
            "key": "AUTH-42",
            "title": "Implement OAuth 2.0 Authorization Code Flow",
            "content": "Implement OAuth 2.0 authorization code flow with PKCE support for mobile apps.",
            "status": "Done",
            "priority": "High",
            "assignee": "Priya Patel",
            "sprint": "Auth Sprint 3",
            "epic": "Auth Platform",
        },
    ]

    GITHUB_DATA = [
        {
            "title": "Payment Service - main.ts",
            "content": "Repository: company/payment-service\nFile: src/main.ts\n\nimport express from 'express';\nconst app = express();\napp.listen(3000, () => console.log('Running'));",
            "url": "https://github.com/enterprisemind/payment-service/blob/main/src/main.ts",
        },
    ]

    collection_map = {
        "confluence": CONFLUENCE_PAGES,
        "jira": JIRA_ISSUES,
        "github": GITHUB_DATA,
    }

    count = 0
    for collection, items in collection_map.items():
        for item in items:
            try:
                text = f"{item['title']}\n\n{item['content']}"
                embedding = await embeddings.embed_text(text)
                doc_id = str(uuid.uuid4())
                metadata = {
                    "id": doc_id,
                    "title": item["title"],
                    "source_type": collection,
                    "url": item.get("url", ""),
                    "tags": item.get("tags", []),
                }
                await vector_store.store_embedding(
                    collection=collection,
                    embedding=embedding,
                    text=text,
                    metadata=metadata,
                )
                count += 1
            except Exception as e:
                logger.warning(f"Failed to seed {item.get('title', '?')}: {e}")

    return count
