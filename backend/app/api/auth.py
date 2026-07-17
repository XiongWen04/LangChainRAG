"""认证 API 路由"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.auth import (
    RegisterRequest, LoginRequest, TokenResponse,
    RefreshRequest, ChangePasswordRequest,
)
from app.services.auth_service import AuthService
from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/auth", tags=["认证"])


@router.post("/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    """用户注册"""
    service = AuthService(db)
    return service.register(req.username, req.password, req.email)


@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    """用户登录"""
    service = AuthService(db)
    return service.login(req.username, req.password)


@router.post("/refresh")
def refresh(req: RefreshRequest, db: Session = Depends(get_db)):
    """刷新令牌"""
    service = AuthService(db)
    return service.refresh_token(req.refresh_token)


@router.post("/change-password")
def change_password(
    req: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """修改密码"""
    service = AuthService(db)
    return service.change_password(current_user.id, req.old_password, req.new_password)
