"""知识库管理 API 路由"""
from fastapi import APIRouter, Depends, Query, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.kb import DocumentResponse, DocumentListResponse, KbStatsResponse
from app.services.kb_service import KbService
from app.core.deps import get_current_user, require_admin
from app.models.user import User

router = APIRouter(prefix="/api/kb", tags=["知识库管理"])


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """上传文档（仅管理员）"""
    service = KbService(db)
    doc = await service.upload_document(file, current_user.id)
    return doc


@router.get("/documents", response_model=DocumentListResponse)
def list_documents(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status: str = Query(None),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """获取文档列表（仅管理员）"""
    service = KbService(db)
    docs, total = service.list_documents(skip, limit, status)
    return {"total": total, "items": docs}


@router.get("/documents/{doc_id}", response_model=DocumentResponse)
def get_document(
    doc_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """获取文档详情（仅管理员）"""
    service = KbService(db)
    return service.get_document(doc_id)


@router.delete("/documents/{doc_id}")
def delete_document(
    doc_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """删除文档（仅管理员）"""
    service = KbService(db)
    service.delete_document(doc_id)
    return {"message": "删除成功"}


@router.get("/stats", response_model=KbStatsResponse)
def get_kb_stats(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """获取知识库统计（仅管理员）"""
    service = KbService(db)
    return service.get_stats()
