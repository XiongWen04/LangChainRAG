"""对话服务"""
import json
from typing import AsyncGenerator, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.conversation import Conversation
from app.models.message import Message
from app.rag.pipeline import rag_query, rag_query_with_citations


class ChatService:
    def __init__(self, db: Session):
        self.db = db

    def create_conversation(self, user_id: str, title: str = "新对话") -> Conversation:
        """创建新会话"""
        conv = Conversation(user_id=user_id, title=title)
        self.db.add(conv)
        self.db.commit()
        self.db.refresh(conv)
        return conv

    def list_conversations(self, user_id: str, skip: int = 0, limit: int = 50) -> tuple[list[Conversation], int]:
        """获取用户的会话列表"""
        query = self.db.query(Conversation).filter(
            Conversation.user_id == user_id,
            Conversation.is_active == True,
        )
        total = query.count()
        convs = query.order_by(Conversation.updated_at.desc()).offset(skip).limit(limit).all()
        return convs, total

    def get_conversation(self, conv_id: str, user_id: str) -> Conversation:
        """获取会话详情"""
        conv = self.db.query(Conversation).filter(Conversation.id == conv_id).first()
        if not conv or conv.user_id != user_id:
            raise HTTPException(status_code=404, detail="会话不存在")
        return conv

    def delete_conversation(self, conv_id: str, user_id: str):
        """删除会话（软删除）"""
        conv = self.get_conversation(conv_id, user_id)
        conv.is_active = False
        self.db.commit()

    def get_messages(self, conv_id: str, user_id: str, skip: int = 0, limit: int = 100) -> tuple[list[Message], int]:
        """获取会话消息"""
        conv = self.get_conversation(conv_id, user_id)
        query = self.db.query(Message).filter(Message.conversation_id == conv_id)
        total = query.count()
        msgs = query.order_by(Message.created_at.asc()).offset(skip).limit(limit).all()
        return msgs, total

    async def send_message_stream(
        self, conv_id: str, user_id: str, content: str
    ) -> AsyncGenerator[str, None]:
        """发送消息并流式获取回复"""
        conv = self.get_conversation(conv_id, user_id)

        # 保存用户消息
        user_msg = Message(
            conversation_id=conv_id,
            role="user",
            content=content,
        )
        self.db.add(user_msg)
        self.db.commit()

        # 更新会话时间
        conv.updated_at = conv.updated_at
        self.db.commit()

        # 自动生成标题（如果是第一条消息）
        is_first = self.db.query(Message).filter(
            Message.conversation_id == conv_id
        ).count() <= 1
        if is_first:
            conv.title = content[:50] + ("..." if len(content) > 50 else "")
            self.db.commit()

        # 获取历史消息
        history_msgs = self.db.query(Message).filter(
            Message.conversation_id == conv_id,
            Message.role == "user",
        ).order_by(Message.created_at.asc()).all()

        conversation_history = [{"role": "user", "content": m.content} for m in history_msgs[:-1]]

        # 流式 RAG 查询
        full_answer = ""
        citations = []

        async for chunk in rag_query(content, conversation_history):
            yield chunk
            data = chunk.replace("data: ", "").strip()
            if data:
                try:
                    parsed = json.loads(data)
                    if parsed.get("type") == "token":
                        full_answer += parsed["content"]
                    elif parsed.get("type") == "citations":
                        citations = parsed["citations"]
                except json.JSONDecodeError:
                    pass

        # 保存 AI 回复
        ai_msg = Message(
            conversation_id=conv_id,
            role="assistant",
            content=full_answer,
            citations=json.dumps(citations, ensure_ascii=False) if citations else None,
        )
        self.db.add(ai_msg)
        self.db.commit()

    async def send_message(
        self, conv_id: str, user_id: str, content: str
    ) -> tuple[Message, Message]:
        """发送消息并获取回复（非流式）"""
        conv = self.get_conversation(conv_id, user_id)

        # 保存用户消息
        user_msg = Message(
            conversation_id=conv_id,
            role="user",
            content=content,
        )
        self.db.add(user_msg)
        self.db.commit()

        # 自动生成标题
        is_first = self.db.query(Message).filter(
            Message.conversation_id == conv_id
        ).count() <= 1
        if is_first:
            conv.title = content[:50] + ("..." if len(content) > 50 else "")
            self.db.commit()

        # 获取历史消息
        history_msgs = self.db.query(Message).filter(
            Message.conversation_id == conv_id,
            Message.role == "user",
        ).order_by(Message.created_at.asc()).all()

        conversation_history = [{"role": "user", "content": m.content} for m in history_msgs[:-1]]

        # 执行 RAG 查询
        answer, citations = await rag_query_with_citations(content, conversation_history)

        # 保存 AI 回复
        ai_msg = Message(
            conversation_id=conv_id,
            role="assistant",
            content=answer,
            citations=json.dumps(citations, ensure_ascii=False) if citations else None,
        )
        self.db.add(ai_msg)
        self.db.commit()
        self.db.refresh(ai_msg)

        return user_msg, ai_msg
