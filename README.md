# RAG 企业级知识库问答系统

基于 LangChain 框架开发的 RAG 企业级知识库问答系统，面向电商平台商品信息场景。支持多用户、多会话管理，在回答中引用知识库内容作为参考来源。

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

**终端 1 - 后端：**

```bash
cd backend
conda activate LangChainRAG_heima
python main.py
# → http://localhost:8000
```

**终端 2 - 前端：**

```bash
cd frontend
npm install   # 首次运行需要
npm run dev
# → http://localhost:5173
```

### 配置 API Key

编辑 `backend/.env`，填入阿里云 DashScope API Key：

```
DASHSCOPE_API_KEY=your_api_key_here
```

### 默认管理员

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | 123456 | 管理员（可管理知识库） |

普通用户通过注册页面自行注册，仅限问答功能。

## 功能概览

### ✅ 已实现功能

- **用户系统** — 注册、登录、JWT 认证、修改密码
- **权限控制** — 管理员（admin）管理知识库，普通用户仅问答
- **知识库管理** — 上传文档（PDF/DOCX/MD/TXT）、查看列表、删除文档、统计
- **RAG 问答** — 向量检索 + 大模型回答 + 引用来源标注 `[1]` `[2]`
- **流式输出** — SSE 实时展示 AI 打字机效果
- **多会话管理** — 每个用户独立会话列表，历史记录持久化
- **自动标题** — 根据首条消息自动生成会话标题
- **Markdown 渲染** — AI 回复支持代码块、表格、列表

### ⬜ 待优化

- 混合检索（向量 + BM25 关键词）
- 查询重写与 MultiQuery
- 重排序 (Rerank)
- 响应缓存
- 管理后台增强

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
│   │   │   ├── users.py          # 用户管理
│   │   │   ├── kb.py             # 知识库管理
│   │   │   └── chat.py           # 对话接口（SSE 流式）
│   │   ├── models/               # SQLAlchemy 模型
│   │   ├── schemas/              # Pydantic 数据校验
│   │   ├── services/             # 业务逻辑层
│   │   ├── rag/                  # RAG 核心
│   │   │   ├── pipeline.py       # RAG 主流程（流式）
│   │   │   ├── chunking.py       # 文本分块
│   │   │   ├── retrieval.py      # MMR 检索
│   │   │   ├── embedding.py      # 向量嵌入
│   │   │   └── citation.py       # 引用标注
│   │   └── core/                 # 工具（JWT、权限）
│   ├── requirements.txt
│   └── .env                      # API Key 配置
├── frontend/
│   ├── src/
│   │   ├── api/                  # API 接口层（Axios）
│   │   ├── stores/               # Zustand 状态管理
│   │   ├── pages/                # 页面组件
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Chat.tsx          # 问答对话页
│   │   │   ├── KbManage.tsx      # 知识库管理（admin）
│   │   │   └── Profile.tsx       # 个人信息
│   │   └── components/           # 通用组件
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

## License

MIT
