"""知识库相关 Pydantic 模型"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Any


class DocumentResponse(BaseModel):
    id: str
    filename: str
    title: Optional[str] = None
    doc_type: str
    size: int
    status: str
    chunk_count: int
    uploaded_by: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class DocumentListResponse(BaseModel):
    total: int
    items: list[DocumentResponse]


class DocumentChunkResponse(BaseModel):
    id: str
    document_id: str
    chunk_index: int
    content: str
    metadata_json: Optional[str] = None
    token_count: int

    model_config = {"from_attributes": True}


class KbStatsResponse(BaseModel):
    total_documents: int
    total_chunks: int
    ready_documents: int
    processing_documents: int
    failed_documents: int
