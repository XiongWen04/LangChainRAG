"""对话相关 Pydantic 模型"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ConversationResponse(BaseModel):
    id: str
    title: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ConversationListResponse(BaseModel):
    total: int
    items: list[ConversationResponse]


class CreateConversationRequest(BaseModel):
    title: str = "新对话"


class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    citations: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class MessageListResponse(BaseModel):
    total: int
    items: list[MessageResponse]


class SendMessageRequest(BaseModel):
    content: str
