"""Confluence ingestion pipeline - pages, text, diagrams, and cross-references."""

import logging
from typing import Optional

from app.ingestion.base import BaseIngestor
from app.connectors.confluence_client import ConfluenceClient
from app.core.embeddings import EmbeddingService
from app.core.vector_store import VectorStoreService
from app.core.graph_store import GraphStoreService

logger = logging.getLogger(__name__)


class ConfluenceIngestor(BaseIngestor):
    """Ingests Confluence pages: text content, diagrams, links to Jira tickets."""

    def __init__(self, embeddings=None, vector_store=None, graph_store=None):
        super().__init__("confluence", embeddings, vector_store, graph_store)
        self.client = ConfluenceClient()
        self.diagram_count = 0
        self.page_count = 0

    async def sync(self):
        logger.info("Starting Confluence full sync")
        self.page_count = 0
        self.diagram_count = 0
        spaces = self.client.get_all_spaces()
        for space_key in spaces:
            pages = self.client.get_all_pages(space_key)
            for page in pages:
                await self._ingest_page(page)
                # Also ingest diagrams
                diagrams = self.client.extract_diagrams(page)
                for diagram in diagrams:
                    await self._ingest_diagram(diagram, page)
                self.page_count += 1
        logger.info(f"Confluence sync done: {self.page_count} pages, {self.diagram_count} diagrams")

    async def sync_delta(self):
        logger.info("Starting Confluence delta sync")
        # For simplicity, re-sync all (Confluence API doesn't easily support delta)
        await self.sync()

    async def _ingest_page(self, page):
        chunks = self.chunk_text(page.content_text)
        metadata = {
            "space_key": page.space_key,
            "space_name": page.space_name,
            "author": page.author,
            "version": page.version,
            "labels": page.labels,
            "ancestors": page.ancestors,
            "page_id": page.id,
        }
        await self.ingest_chunks(
            collection="confluence",
            source_type="confluence",
            source_id=page.id,
            chunks=chunks,
            title=page.title,
            metadata=metadata,
            tags=page.labels,
            url=page.url,
        )
        # Link to any Jira tickets referenced in the page
        jira_keys = self._extract_jira_keys(page.content_text)
        for jira_key in jira_keys:
            await self.link_entities(
                from_type="ConfluencePage",
                from_id=page.id,
                to_type="JiraIssue",
                to_id=jira_key,
                context=f"Page '{page.title}' references ticket {jira_key}",
            )
        # Link ancestors
        for ancestor in page.ancestors:
            await self.link_entities(
                from_type="ConfluencePage",
                from_id=page.id,
                to_type="ConfluencePage",
                to_id=ancestor,
                context=f"Child of {ancestor}",
            )

    async def _ingest_diagram(self, diagram, page):
        """Use vision LLM to describe diagrams, then embed the description."""
        vector, description = await self.embeddings.embed_image(diagram.download_url)
        diagram.diagram_type = "image"
        chunk_id = self.doc_id("confluence_diagram", diagram.id)
        await self.vector_store.upsert(
            collection="confluence",
            doc_id=chunk_id,
            vector=vector,
            content=description,
            source_type="confluence_diagram",
            source_id=diagram.id,
            title=f"Diagram: {diagram.filename} in {page.title}",
            metadata={
                "page_id": page.id,
                "page_title": page.title,
                "filename": diagram.filename,
                "media_type": diagram.media_type,
                "download_url": diagram.download_url,
            },
            tags=["diagram", diagram.diagram_type],
            url=diagram.download_url,
        )
        self.diagram_count += 1

    def _extract_jira_keys(self, text: str) -> list[str]:
        import re
        return list(set(re.findall(r'([A-Z]{2,}-\d+)', text)))
