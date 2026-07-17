"""对话 API 路由"""
from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.chat import (
    ConversationResponse, ConversationListResponse,
    CreateConversationRequest, MessageListResponse,
    SendMessageRequest,
)
from app.services.chat_service import ChatService
from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/chat", tags=["对话"])


@router.get("/conversations", response_model=ConversationListResponse)
def list_conversations(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取用户的会话列表"""
    service = ChatService(db)
    convs, total = service.list_conversations(current_user.id, skip, limit)
    return {"total": total, "items": convs}


@router.post("/conversations", response_model=ConversationResponse)
def create_conversation(
    req: CreateConversationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """创建新会话"""
    service = ChatService(db)
    return service.create_conversation(current_user.id, req.title)


@router.delete("/conversations/{conv_id}")
def delete_conversation(
    conv_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """删除会话"""
    service = ChatService(db)
    service.delete_conversation(conv_id, current_user.id)
    return {"message": "删除成功"}


@router.get("/conversations/{conv_id}/messages", response_model=MessageListResponse)
def get_messages(
    conv_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取会话消息"""
    service = ChatService(db)
    msgs, total = service.get_messages(conv_id, current_user.id, skip, limit)
    return {"total": total, "items": msgs}


@router.post("/conversations/{conv_id}/messages")
async def send_message(
    conv_id: str,
    req: SendMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """发送消息（流式返回，SSE）"""
    service = ChatService(db)

    return StreamingResponse(
        service.send_message_stream(conv_id, current_user.id, req.content),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
