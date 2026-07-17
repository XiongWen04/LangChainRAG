"""知识库管理服务"""
import os
import json
import uuid
from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, UploadFile, status
from langchain_community.document_loaders import (
    TextLoader,
    PyPDFLoader,
    UnstructuredWordDocumentLoader,
    CSVLoader,
    UnstructuredMarkdownLoader,
)
from langchain_community.document_loaders.unstructured import UnstructuredFileLoader
from langchain_core.documents import Document as LCDocument

from app.models.document import Document, DocumentChunk
from app.rag.chunking import chunk_text
from app.rag.embedding import get_embedding_model
from app.config import settings


# 支持的文档类型及对应的加载器
LOADER_MAP = {
    "txt": TextLoader,
    "md": UnstructuredMarkdownLoader,
    "pdf": PyPDFLoader,
    "docx": UnstructuredWordDocumentLoader,
    "csv": CSVLoader,
}


class KbService:
    def __init__(self, db: Session):
        self.db = db

    def _get_file_type(self, filename: str) -> str:
        ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "txt"
        return ext if ext in LOADER_MAP else "txt"

    async def upload_document(self, file: UploadFile, user_id: str) -> Document:
        """上传并处理文档"""
        # 检查文件类型
        doc_type = self._get_file_type(file.filename)
        if doc_type not in LOADER_MAP:
            raise HTTPException(status_code=400, detail=f"不支持的文件类型: {doc_type}")

        # 保存文件
        file_id = str(uuid.uuid4())
        save_path = os.path.join(settings.upload_dir, f"{file_id}_{file.filename}")
        content = await file.read()
        os.makedirs(os.path.dirname(save_path), exist_ok=True)
        with open(save_path, "wb") as f:
            f.write(content)

        # 创建文档记录
        doc = Document(
            filename=file.filename,
            title=file.filename,
            doc_type=doc_type,
            size=len(content),
            status="processing",
            uploaded_by=user_id,
        )
        self.db.add(doc)
        self.db.commit()
        self.db.refresh(doc)

        try:
            # 解析文档
            loader_class = LOADER_MAP[doc_type]
            # Windows 下 TextLoader 默认编码非 UTF-8，显式指定
            loader_kwargs = {}
            if loader_class == TextLoader:
                loader_kwargs["encoding"] = "utf-8"
            loader = loader_class(save_path, **loader_kwargs)
            lc_docs = loader.load()

            # 分块
            all_text = "\n\n".join([d.page_content for d in lc_docs])
            chunks = chunk_text(all_text, doc_type)

            # 生成 Embedding 并存入 Chroma
            embedding = get_embedding_model()
            from langchain_chroma import Chroma

            vector_store = Chroma(
                collection_name="kb_docs",
                embedding_function=embedding,
                persist_directory=settings.chroma_persist_dir,
            )

            # 构建 LangChain Document 列表用于存入向量库
            lc_chunks = []
            for i, chunk_text_content in enumerate(chunks):
                lc_chunks.append(LCDocument(
                    page_content=chunk_text_content,
                    metadata={
                        "doc_id": doc.id,
                        "chunk_index": i,
                        "filename": doc.filename,
                        "doc_type": doc.doc_type,
                    }
                ))

            # 存入向量库（新版 Chroma 自动持久化）
            vector_store.add_documents(lc_chunks)

            # 保存分块记录到数据库
            for i, chunk_text_content in enumerate(chunks):
                doc_chunk = DocumentChunk(
                    document_id=doc.id,
                    chunk_index=i,
                    content=chunk_text_content,
                    token_count=len(chunk_text_content),
                )
                self.db.add(doc_chunk)

            doc.status = "ready"
            doc.chunk_count = len(chunks)
            self.db.commit()
            self.db.refresh(doc)

        except Exception as e:
            doc.status = "failed"
            self.db.commit()
            raise HTTPException(status_code=500, detail=f"文档处理失败: {str(e)}")

        return doc

    def list_documents(
        self, skip: int = 0, limit: int = 20, status: Optional[str] = None
    ) -> tuple[list[Document], int]:
        """获取文档列表"""
        query = self.db.query(Document)
        if status:
            query = query.filter(Document.status == status)
        total = query.count()
        docs = query.order_by(Document.created_at.desc()).offset(skip).limit(limit).all()
        return docs, total

    def get_document(self, doc_id: str) -> Document:
        """获取文档详情"""
        doc = self.db.query(Document).filter(Document.id == doc_id).first()
        if not doc:
            raise HTTPException(status_code=404, detail="文档不存在")
        return doc

    def delete_document(self, doc_id: str):
        """删除文档及对应的向量"""
        doc = self.get_document(doc_id)

        # 从 Chroma 中删除向量
        try:
            from app.rag.embedding import get_embedding_model
            from langchain_chroma import Chroma

            vector_store = Chroma(
                collection_name="kb_docs",
                embedding_function=get_embedding_model(),
                persist_directory=settings.chroma_persist_dir,
            )
            # 删除所有属于该文档的向量
            docs_in_store = vector_store.get()
            if docs_in_store and docs_in_store.get("metadatas"):
                ids_to_delete = []
                for i, meta in enumerate(docs_in_store["metadatas"]):
                    if meta and meta.get("doc_id") == doc_id:
                        ids_to_delete.append(docs_in_store["ids"][i])
                if ids_to_delete:
                    vector_store.delete(ids_to_delete)
        except Exception:
            pass  # 向量删除失败不影响数据库删除

        # 删除数据库记录（级联删除 chunks）
        self.db.delete(doc)
        self.db.commit()

    def get_stats(self) -> dict:
        """获取知识库统计"""
        total = self.db.query(Document).count()
        ready = self.db.query(Document).filter(Document.status == "ready").count()
        processing = self.db.query(Document).filter(Document.status == "processing").count()
        failed = self.db.query(Document).filter(Document.status == "failed").count()
        total_chunks = self.db.query(DocumentChunk).count()
        return {
            "total_documents": total,
            "ready_documents": ready,
            "processing_documents": processing,
            "failed_documents": failed,
            "total_chunks": total_chunks,
        }
