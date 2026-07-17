@echo off
chcp 65001 >nul
cd /d "%~dp0"
call conda activate LangChainRAG_heima
python main.py
pause
