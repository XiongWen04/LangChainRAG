# RAG 企业级知识库问答系统

基于 LangChain 框架开发的 RAG 企业级知识库问答系统，面向电商平台商品信息场景。

## 技术栈

| 层面 | 技术 |
|------|------|
| 后端框架 | FastAPI + SQLAlchemy + SQLite |
| RAG 框架 | LangChain |
| LLM | 阿里云通义千问 Qwen-Max (DashScope) |
| Embedding | 阿里云 text-embedding-v2 |
| 向量数据库 | Chroma（可升级 Qdrant） |
| 缓存 | diskcache（可升级 Redis） |
| 前端 | React 19 + TypeScript + Ant Design 6 + Vite 8 |

## 环境要求

- **Python**: Conda 环境 `LangChainRAG_heima`（路径: `E:\Anaconda\envs\LangChainRAG_heima\python.exe`）
- **Node.js**: 18+
- **阿里云 API Key**: 配置在 `backend/.env` 中

## 快速开始

### 一键启动

双击根目录 `start.bat`，或在终端运行：
```bash
start.bat
```

### 手动启动

```bash
# 终端 1 - 后端
cd backend
conda activate LangChainRAG_heima
python main.py
# → http://localhost:8000

# 终端 2 - 前端
cd frontend
npm install   # 首次运行
npm run dev
# → http://localhost:5173
```

### 默认管理员

- 用户名: `admin`
- 密码: `123456`

## 项目结构

```
langchain-rag/
├── start.bat                     # 一键启动脚本
├── backend/
│   ├── app/
│   │   ├── main.py               # FastAPI 入口
│   │   ├── config.py             # 配置（环境变量）
│   │   ├── database.py           # 数据库连接
│   │   ├── api/                  # API 路由
│   │   │   ├── auth.py           # 认证接口
│   │   │   ├── users.py          # 用户管理接口
│   │   │   ├── kb.py             # 知识库接口
│   │   │   └── chat.py           # 对话接口（SSE 流式）
│   │   ├── models/               # SQLAlchemy 模型
│   │   ├── schemas/              # Pydantic 校验
│   │   ├── services/             # 业务逻辑
│   │   │   ├── auth_service.py
│   │   │   ├── user_service.py
│   │   │   ├── kb_service.py     # 文档上传/解析/向量化
│   │   │   └── chat_service.py   # 多会话RAG问答
│   │   ├── rag/                  # RAG 核心
│   │   │   ├── pipeline.py       # RAG 主流程（流式）
│   │   │   ├── chunking.py       # 文本分块
│   │   │   ├── retrieval.py      # MMR 检索
│   │   │   ├── embedding.py      # Embedding 服务
│   │   │   └── citation.py       # 引用标注
│   │   └── core/
│   │       ├── security.py       # JWT 加解密
│   │       ├── deps.py           # 依赖注入
│   │       └── permissions.py    # 权限控制
│   ├── requirements.txt
│   └── .env                      # API Key 配置
├── frontend/
│   ├── src/
│   │   ├── api/                  # API 接口层（Axios）
│   │   │   ├── client.ts         # 拦截器/鉴权
│   │   │   ├── auth.ts
│   │   │   ├── kb.ts
│   │   │   └── chat.ts
│   │   ├── stores/               # Zustand 状态
│   │   │   ├── authStore.ts
│   │   │   └── chatStore.ts
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Chat.tsx          # 问答对话（流式渲染+引用面板）
│   │   │   ├── KbManage.tsx      # 知识库管理（admin）
│   │   │   └── Profile.tsx       # 个人信息
│   │   ├── components/
│   │   │   ├── Layout.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── ChangePasswordModal.tsx
│   │   └── index.css
│   ├── vite.config.ts
│   └── package.json
└── CLAUDE.md
```

## API 接口

| 模块 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 认证 | POST | /api/auth/register | 注册 |
| 认证 | POST | /api/auth/login | 登录 |
| 认证 | POST | /api/auth/refresh | 刷新令牌 |
| 认证 | POST | /api/auth/change-password | 修改密码 |
| 用户 | GET | /api/users/me | 当前用户信息 |
| 知识库 | POST | /api/kb/upload | 上传文档（admin） |
| 知识库 | GET | /api/kb/documents | 文档列表（admin） |
| 知识库 | DELETE | /api/kb/documents/{id} | 删除文档（admin） |
| 知识库 | GET | /api/kb/stats | 知识库统计（admin） |
| 对话 | GET | /api/chat/conversations | 会话列表 |
| 对话 | POST | /api/chat/conversations | 创建会话 |
| 对话 | DELETE | /api/chat/conversations/{id} | 删除会话 |
| 对话 | POST | /api/chat/conversations/{id}/messages | 发送消息（SSE 流式） |

## 开发计划

1. ✅ 项目骨架（FastAPI + React）
2. ✅ 用户系统（注册/登录/JWT/权限）
3. ✅ 文档管理（上传/解析/向量化/Chroma）
4. ✅ RAG 问答（检索/流式/引用 + 阿里云通义千问）
5. ✅ 多会话管理（历史/切换/自动标题）
6. ⬜ 性能优化（混合检索/缓存/重排序）
7. ⬜ 管理后台增强 + 测试文档
