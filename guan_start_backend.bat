@echo off
chcp 65001 >nul
REM 姓名：关斯译 | 学号：24001010318 |
REM 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
title 云音乐后端服务 - http://localhost:3318

cd /d "%~dp0backend"

echo [guan] 正在启动后端服务：http://localhost:3318
call npm start

echo.
echo [guan] 服务已停止，按任意键关闭窗口...
pause >nul
