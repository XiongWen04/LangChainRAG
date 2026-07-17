---
name: test
description: 对项目进行后端 API 测试、前端类型检查等
---

# test 技能

对 RAG 项目执行自动化测试，包括后端 API 测试、前端类型检查。

## 步骤 1：后端 API 测试

用 pytest 运行 `backend/tests/` 目录下的测试用例：

```bash
cd f:\项目\LangChain\RAG\backend
conda activate LangChainRAG_heima
pytest tests/ -v 2>&1
```

如果没有 tests 目录或测试文件，先创建 `backend/tests/` 目录，包含以下测试：

- `test_auth.py` — 注册、登录、token 刷新、修改密码
- `test_chat.py` — 创建会话、发送消息、流式响应
- `test_kb_api.py` — 知识库 API 的基本测试

测试要求：
- 使用 FastAPI TestClient
- 测试关键 API 状态码和响应结构
- 暂时不依赖外部 LLM API（可使用 mock 或跳过流式测试）

## 步骤 2：前端类型检查

```bash
cd f:\项目\LangChain\RAG\frontend
npx tsc --noEmit 2>&1
```

## 步骤 3：前端构建测试

```bash
cd f:\项目\LangChain\RAG\frontend
npm run build 2>&1
```

## 验证标准

| 检查项 | 预期结果 |
|--------|----------|
| pytest 测试 | 全部通过或跳过 |
| TypeScript 检查 | 无错误 |
| 前端构建 | 构建成功 |
