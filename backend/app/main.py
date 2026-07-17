"""FastAPI 应用入口"""
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.core.security import get_password_hash
from app.config import settings

app = FastAPI(
    title="RAG 企业级知识库问答系统",
    description="基于 LangChain + 阿里云通义千问 的电商知识库问答系统",
    version="1.0.0",
)

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def create_default_admin():
    """创建默认管理员账户"""
    from app.database import SessionLocal
    from app.models.user import User

    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.username == "admin").first()
        if not admin:
            admin = User(
                username="admin",
                hashed_password=get_password_hash("123456"),
                role="admin",
                is_active=True,
            )
            db.add(admin)
            db.commit()
            print("[Admin] 默认管理员已创建: admin / 123456")
    finally:
        db.close()


@app.on_event("startup")
def startup():
    """应用启动时初始化"""
    print("[RAG] 系统启动中...")
    init_db()
    create_default_admin()
    print("[RAG] 服务启动成功: http://localhost:8000")
    print("[RAG] API 文档: http://localhost:8000/docs")


@app.get("/")
def root():
    return {
        "message": "RAG 企业级知识库问答系统",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "ok"}


# 注册路由
from app.api import auth, users, kb, chat
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(kb.router)
app.include_router(chat.router)


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
