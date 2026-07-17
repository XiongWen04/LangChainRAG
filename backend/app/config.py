"""应用配置管理"""
from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    # 阿里云 DashScope
    dashscope_api_key: str = ""
    dashscope_api_base: str = "https://dashscope.aliyuncs.com/compatible-mode/v1"
    llm_model: str = "qwen-max"
    embedding_model: str = "text-embedding-v2"

    # JWT
    secret_key: str = "rag-system-jwt-secret-key-change-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    # 数据库
    database_url: str = "sqlite:///./rag_system.db"

    # 应用
    upload_dir: str = "./uploads"
    chroma_persist_dir: str = "./chroma_db"
    cache_dir: str = "./cache"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()

# 确保目录存在
os.makedirs(settings.upload_dir, exist_ok=True)
os.makedirs(settings.chroma_persist_dir, exist_ok=True)
os.makedirs(settings.cache_dir, exist_ok=True)
