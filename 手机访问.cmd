@echo off
setlocal
chcp 65001 >nul
set "CAMPUS_NODE=%ProgramFiles%\nodejs\node.exe"
if not exist "%CAMPUS_NODE%" set "CAMPUS_NODE=node.exe"
"%CAMPUS_NODE%" "%~dp0tools\phone-share.cjs"
if errorlevel 1 pause
endlocal
