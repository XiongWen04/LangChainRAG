"""Embedding 服务 - 使用阿里云 DashScope 原生 SDK"""
from langchain_community.embeddings import DashScopeEmbeddings
from app.config import settings


def get_embedding_model() -> DashScopeEmbeddings:
    """获取 Embedding 模型实例"""
    return DashScopeEmbeddings(
        model=settings.embedding_model,
        dashscope_api_key=settings.dashscope_api_key,
    )
