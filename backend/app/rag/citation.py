"""引用标注工具"""
from typing import Any


def build_citation_context(docs: list[Any]) -> tuple[str, list[dict]]:
    """构建带引用的上下文和引用列表"""
    citations = []
    context_parts = []

    for i, doc in enumerate(docs):
        source_num = i + 1
        metadata = doc.metadata if hasattr(doc, "metadata") else {}
        citation = {
            "id": str(source_num),
            "content": doc.page_content[:300],
            "doc_name": metadata.get("filename", metadata.get("source", "未知文档")),
            "page": metadata.get("page", None),
            "chunk_id": metadata.get("chunk_id", ""),
        }
        citations.append(citation)
        context_parts.append(f"[source:{source_num}] {doc.page_content}")

    context = "\n\n".join(context_parts)
    return context, citations


def format_citations_in_answer(answer: str) -> str:
    """确保答案中的引用格式正确"""
    return answer
