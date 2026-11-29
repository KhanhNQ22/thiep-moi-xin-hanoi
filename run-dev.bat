@echo off
REM Nhay dup chuot vao file nay de chay du an
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run-dev.ps1" %*
pause
