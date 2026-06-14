"""Confluence API client - fetches pages, attachments, diagrams."""

import logging
import re
from datetime import datetime
from typing import Optional
from atlassian import Confluence
from bs4 import BeautifulSoup

from app.config import get_settings
from app.models.confluence import ConfluencePage, ConfluenceAttachment, DiagramMetadata

logger = logging.getLogger(__name__)


class ConfluenceClient:
    """Client for Atlassian Confluence Cloud / Server API."""

    def __init__(self):
        self.settings = get_settings()
        self.client = Confluence(
            url=self.settings.confluence_url or "",
            username=self.settings.confluence_username,
            password=self.settings.confluence_api_token,
            cloud=True,
        )

    def get_all_spaces(self) -> list[str]:
        spaces = self.client.get_all_spaces()
        if self.settings.confluence_spaces == "ALL":
            return [s["key"] for s in spaces.get("results", [])]
        return self.settings.confluence_spaces.split(",")

    def get_children_ids(self, page_id: str) -> list[str]:
        """Recursively get all descendant page IDs."""
        ids = []
        children = self.client.get_child_pages(page_id)
        for child in children:
            ids.append(child["id"])
            ids.extend(self.get_children_ids(child["id"]))
        return ids

    def get_all_pages(self, space_key: str) -> list[ConfluencePage]:
        pages = []
        start = 0
        limit = 50
        while True:
            results = self.client.get_all_pages_from_space(
                space_key,
                start=start,
                limit=limit,
                expand="version,body.storage,metadata.labels,ancestors,space",
            )
            if not results:
                break
            for r in results:
                page = self._parse_page(r)
                if page:
                    pages.append(page)
            start += limit
        return pages

    def get_page(self, page_id: str) -> Optional[ConfluencePage]:
        try:
            data = self.client.get_page_by_id(
                page_id,
                expand="version,body.storage,metadata.labels,ancestors,space",
            )
            return self._parse_page(data)
        except Exception as e:
            logger.error(f"Failed to get page {page_id}: {e}")
            return None

    def _parse_page(self, data: dict) -> Optional[ConfluencePage]:
        try:
            html = data.get("body", {}).get("storage", {}).get("value", "")
            text = BeautifulSoup(html, "html.parser").get_text(separator="\n")
            labels = [l["name"] for l in data.get("metadata", {}).get("labels", {}).get("results", [])]
            ancestors = [a["title"] for a in data.get("ancestors", [])]
            space = data.get("space", {})
            return ConfluencePage(
                id=str(data["id"]),
                title=data["title"],
                space_key=space.get("key", ""),
                space_name=space.get("name", ""),
                url=f"{self.settings.confluence_url}/spaces/{space.get('key', '')}/pages/{data['id']}",
                version=data.get("version", {}).get("number", 1),
                author=data.get("version", {}).get("by", {}).get("displayName", ""),
                last_modified=datetime.fromisoformat(
                    data.get("version", {}).get("when", "").replace("Z", "+00:00")
                ) if data.get("version", {}).get("when") else datetime.utcnow(),
                content_text=text,
                content_html=html,
                labels=labels,
                parent_id=data.get("parentId"),
                ancestors=ancestors,
                chunk_type="text",
            )
        except Exception as e:
            logger.error(f"Failed to parse page {data.get('id', '?')}: {e}")
            return None

    def get_attachments(self, page_id: str) -> list[ConfluenceAttachment]:
        attachments = []
        start = 0
        limit = 50
        while True:
            results = self.client.get_attachments_from_content(
                page_id, start=start, limit=limit, expand="version"
            )
            results_list = results.get("results", [])
            if not results_list:
                break
            for a in results_list:
                attachments.append(ConfluenceAttachment(
                    id=str(a["id"]),
                    title=a["title"],
                    page_id=page_id,
                    media_type=a.get("metadata", {}).get("mediaType", ""),
                    file_size=a.get("extensions", {}).get("fileSize", 0),
                    download_url=f"{self.settings.confluence_url}{a['_links']['download']}",
                    description=a.get("metadata", {}).get("comment", ""),
                ))
            start += limit
        return attachments

    def extract_diagrams(self, page: ConfluencePage) -> list[DiagramMetadata]:
        """Identify diagram attachments (Draw.io, PNG, SVG, etc.)."""
        image_extensions = {".png", ".jpg", ".jpeg", ".svg", ".drawio", ".excalidraw"}
        diagrams = []
        attachments = self.get_attachments(page.id)
        for att in attachments:
            ext = f".{att.title.split('.')[-1].lower()}" if "." in att.title else ""
            if ext in image_extensions or "drawio" in att.media_type:
                diagrams.append(DiagramMetadata(
                    id=att.id,
                    page_id=page.id,
                    page_title=page.title,
                    filename=att.title,
                    media_type=att.media_type,
                    download_url=att.download_url,
                    diagram_type="drawio" if "drawio" in att.media_type else "image",
                ))
        return diagrams

    def search(self, cql: str) -> list[ConfluencePage]:
        results = self.client.cql(cql, expand="version,body.storage,space")
        pages = []
        for r in results.get("results", []):
            page = self._parse_page(r.get("content", {}))
            if page:
                pages.append(page)
        return pages

    def health_check(self) -> bool:
        try:
            self.client.get_space("")  # will fail gracefully if unreachable
            return True
        except Exception:
            return False
