"""RAG 核心管道 - 使用阿里云通义千问"""
import json
from typing import AsyncGenerator, Optional
from langchain_community.chat_models import ChatTongyi
from langchain_core.messages import SystemMessage, HumanMessage
from app.config import settings
from app.rag.retrieval import retrieve_documents
from app.rag.citation import build_citation_context


def get_llm():
    """获取 LLM 实例（通义千问）"""
    return ChatTongyi(
        model_name=settings.llm_model,
        dashscope_api_key=settings.dashscope_api_key,
        streaming=True,
        temperature=0.7,
    )


SYSTEM_PROMPT = """你是一个专业的电商知识库智能助手。请基于提供的知识库内容，给出全面、详细的回答。

## 核心原则
- 必须基于提供的知识库内容回答，严禁编造信息
- 如果知识库信息不足以完整回答，诚实说明已知范围和局限性
- 展示专业、细致、有条理的回复风格

## 回答结构要求
- 先给出直接结论/摘要（1-2句话）
- 然后展开详细说明，分点或分段呈现
- 如有对比/分析需求，使用表格呈现
- 涉及流程、步骤时，用有序列表（1. 2. 3.）

## 引用规则
- 每个引用的信息末尾标注 [source:N]
- 涉及具体数据、规格、价格等必须引用
- 同一来源可在段落末尾统一标注

## 语言风格
- 使用中文，语气专业且友好
- 回答详细但不啰嗦，信息密度高
- 涉及商品信息时，完整引用商品名称、规格、价格、库存等

## 知识库内容
{context}"""


async def rag_query(
    query: str,
    conversation_history: Optional[list[dict]] = None,
    k: int = 8,
) -> AsyncGenerator[str, None]:
    """执行 RAG 查询，流式返回"""
    # 1. 检索相关文档
    docs = retrieve_documents(query, k=k)

    # 2. 构建引用上下文
    context, citations = build_citation_context(docs)

    # 3. 构建消息
    system_msg = SystemMessage(content=SYSTEM_PROMPT.format(context=context))
    messages = [system_msg]

    # 添加历史消息（最近 10 轮）
    if conversation_history:
        for msg in conversation_history[-10:]:
            if msg["role"] == "user":
                messages.append(HumanMessage(content=msg["content"]))
            else:
                messages.append(SystemMessage(content=f"AI: {msg['content']}"))

    messages.append(HumanMessage(content=query))

    # 4. 调用 LLM 流式生成
    llm = get_llm()
    full_answer = ""

    try:
        async for chunk in llm.astream(messages):
            if chunk.content:
                full_answer += chunk.content
                yield f"data: {json.dumps({'type': 'token', 'content': chunk.content}, ensure_ascii=False)}\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'type': 'error', 'content': str(e)}, ensure_ascii=False)}\n\n"

    # 5. 返回引用信息
    yield f"data: {json.dumps({'type': 'citations', 'citations': citations}, ensure_ascii=False)}\n\n"
    yield f"data: {json.dumps({'type': 'done'})}\n\n"


async def rag_query_with_citations(
    query: str,
    conversation_history: Optional[list[dict]] = None,
    k: int = 8,
) -> tuple[str, list[dict]]:
    """执行 RAG 查询，非流式返回（含引用）"""
    docs = retrieve_documents(query, k=k)
    context, citations = build_citation_context(docs)

    messages = [SystemMessage(content=SYSTEM_PROMPT.format(context=context))]

    if conversation_history:
        for msg in conversation_history[-10:]:
            if msg["role"] == "user":
                messages.append(HumanMessage(content=msg["content"]))
            else:
                messages.append(SystemMessage(content=f"AI: {msg['content']}"))

    messages.append(HumanMessage(content=query))

    llm = get_llm()
    llm.streaming = False
    response = llm.invoke(messages)

    return response.content, citations
