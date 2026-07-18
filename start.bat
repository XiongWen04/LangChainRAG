@echo off
echo ========================================
echo RAG Knowledge Base System - Quick Start
echo ========================================
echo.

echo [1/2] Starting Backend...
start "rag-backend" cmd /c "cd /d %~dp0backend && conda activate LangChainRAG_heima && python -m app.main"

echo [2/2] Starting Frontend...
start "rag-frontend" cmd /c "cd /d %~dp0frontend && npm run dev"

echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo API Docs: http://localhost:8000/docs
echo.
echo Default Admin: admin / 123456
echo.
pause
