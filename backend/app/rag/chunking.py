"""文本分块策略"""
from langchain_text_splitters import (
    RecursiveCharacterTextSplitter,
    MarkdownTextSplitter,
    PythonCodeTextSplitter,
)
from typing import Optional


def get_text_splitter(doc_type: Optional[str] = None):
    """根据文档类型获取合适的分块器"""
    chunk_size = 800
    chunk_overlap = 150

    if doc_type == "md":
        return MarkdownTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
    elif doc_type == "py":
        return PythonCodeTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)

    return RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", "。", ".", " ", ""],
        length_function=len,
    )


def chunk_text(text: str, doc_type: Optional[str] = None) -> list[str]:
    """将文本分块"""
    splitter = get_text_splitter(doc_type)
    return splitter.split_text(text)
