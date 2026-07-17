"""用户管理 API 路由"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.user import UserResponse, UserUpdateRequest
from app.services.user_service import UserService
from app.core.deps import get_current_user, require_admin
from app.models.user import User

router = APIRouter(prefix="/api/users", tags=["用户管理"])


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """获取当前用户信息"""
    return current_user


@router.put("/me", response_model=UserResponse)
def update_me(
    req: UserUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """更新个人信息"""
    service = UserService(db)
    return service.update_user(current_user.id, req.email)


@router.get("/list")
def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """管理员 - 获取用户列表"""
    service = UserService(db)
    users, total = service.list_users(skip, limit)
    return {"total": total, "items": users}


@router.post("/{user_id}/toggle-active")
def toggle_user_active(
    user_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """管理员 - 启用/禁用用户"""
    service = UserService(db)
    return service.toggle_user_active(user_id)
