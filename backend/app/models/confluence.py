"""Confluence page, attachment, and diagram models."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class ConfluencePage(BaseModel):
    id: str
    title: str
    space_key: str
    space_name: str
    url: str
    version: int
    author: str
    last_modified: datetime
    content_text: str
    content_html: str
    labels: list[str] = []
    parent_id: Optional[str] = None
    ancestors: list[str] = []
    chunk_type: str = "text"


class ConfluenceAttachment(BaseModel):
    id: str
    title: str
    page_id: str
    media_type: str
    file_size: int
    download_url: str
    description: Optional[str] = None


class DiagramMetadata(BaseModel):
    id: str
    page_id: str
    page_title: str
    filename: str
    media_type: str
    download_url: str
    vision_description: str = ""
    diagram_type: str = ""  # "drawio", "png", "svg", "excalidraw"
    width: int = 0
    height: int = 0
