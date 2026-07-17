"""检索策略"""
from langchain_chroma import Chroma
from app.rag.embedding import get_embedding_model
from app.config import settings


def get_vector_store(collection_name: str = "kb_docs"):
    """获取向量存储实例"""
    embedding = get_embedding_model()
    return Chroma(
        collection_name=collection_name,
        embedding_function=embedding,
        persist_directory=settings.chroma_persist_dir,
    )


def retrieve_documents(
    query: str,
    k: int = 8,
    fetch_k: int = 20,
    lambda_mult: float = 0.7,
    collection_name: str = "kb_docs",
) -> list:
    """检索相关文档（使用 Chroma 原生 MMR 去重）"""
    vector_store = get_vector_store(collection_name)

    retriever = vector_store.as_retriever(
        search_type="mmr",
        search_kwargs={
            "k": k,
            "fetch_k": fetch_k,
            "lambda_mult": lambda_mult,
        },
    )

    docs = retriever.invoke(query)
    return docs


def hybrid_retrieve(
    query: str,
    k: int = 8,
    collection_name: str = "kb_docs",
) -> list:
    """混合检索（向量+关键词）"""
    vector_store = get_vector_store(collection_name)
    docs = vector_store.similarity_search_with_score(query, k=k)
    docs.sort(key=lambda x: x[1], reverse=False)
    return [doc for doc, _ in docs[:k]]
