"""pytest 共享配置"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

import pytest
from fastapi.testclient import TestClient
from app.database import init_db, SessionLocal
from app.main import app
from app.core.security import get_password_hash
from app.models.user import User


@pytest.fixture(scope="session", autouse=True)
def setup_db():
    """测试前初始化数据库并创建管理员"""
    # 使用测试专用的 SQLite 文件
    import app.config as cfg
    cfg.settings.database_url = "sqlite:///./test_rag.db"

    init_db()

    # 创建测试管理员
    db = SessionLocal()
    if not db.query(User).filter(User.username == "admin").first():
        db.add(User(
            username="admin",
            hashed_password=get_password_hash("123456"),
            role="admin",
            is_active=True,
        ))
        db.commit()
    db.close()

    yield

    # 清理测试数据库
    db = SessionLocal()
    db.query(User).delete()
    db.commit()
    db.close()
    os.remove("./test_rag.db") if os.path.exists("./test_rag.db") else None


@pytest.fixture
def client():
    """FastAPI 测试客户端"""
    return TestClient(app)


@pytest.fixture
def admin_token(client):
    """获取管理员 token"""
    resp = client.post("/api/auth/login", json={
        "username": "admin",
        "password": "123456",
    })
    return resp.json()["access_token"]


@pytest.fixture
def user_token(client):
    """获取普通用户 token（先注册）"""
    client.post("/api/auth/register", json={
        "username": "testuser",
        "password": "test123456",
    })
    resp = client.post("/api/auth/login", json={
        "username": "testuser",
        "password": "test123456",
    })
    return resp.json()["access_token"]
