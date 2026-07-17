---
name: git-save
description: 更新 README、提交 Git、推送到 GitHub
---

# git-save 技能

执行三个步骤：
1. 更新 README.md 文档（基于当前项目状态）
2. Git 提交（add → commit）
3. 推送到 GitHub（https://github.com/XiongWen04/LangChainRAG.git）

执行流程：

## 步骤 1：更新 README.md

根据当前项目结构，用中文更新根目录 README.md，内容包括：
- 项目名称与简介
- 技术栈表格
- 环境要求（Conda 环境 LangChainRAG_heima）
- 快速启动说明（手动启动 + start.bat）
- 项目目录结构
- 功能完成状态
- 默认管理员信息

## 步骤 2：Git 提交

```bash
cd f:\项目\LangChain\RAG
git init（如果还没有）
git add .
git commit -m "描述本次更新的内容"
```

## 步骤 3：推送到 GitHub

```bash
git remote add origin https://github.com/XiongWen04/LangChainRAG.git（如果还没有）
git branch -M main
git push -u origin main
```

注意：
- 不要提交 .env 文件（确认 .gitignore 中有 .env）
- 不要提交 chroma_db 和 __pycache__ 目录
- 提交信息根据实际改动自动生成
