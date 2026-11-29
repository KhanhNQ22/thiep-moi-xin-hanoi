# Chạy toàn bộ dự án trên máy (không cần Docker).
# Cách dùng: chuột phải file này > "Run with PowerShell", hoặc trong PowerShell gõ:  .\run-dev.ps1
# Thêm -Reset để xóa dữ liệu cũ và tạo lại dữ liệu mẫu.
param([switch]$Reset)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

function Need($cmd, $hint) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        Write-Host "Thiếu $cmd. $hint" -ForegroundColor Red
        Read-Host "Nhấn Enter để thoát"
        exit 1
    }
}
Need python "Cài Python 3.11+ tại https://www.python.org/downloads/ (tick 'Add Python to PATH')."
Need npm "Cài Node.js 20+ tại https://nodejs.org/"

Write-Host "1/4 Cài thư viện backend (Python)..." -ForegroundColor Cyan
python -m pip install -q -r (Join-Path $backend "requirements.txt")

Write-Host "2/4 Tạo dữ liệu mẫu..." -ForegroundColor Cyan
$db = Join-Path $backend "dev.db"
if ($Reset -and (Test-Path $db)) { Remove-Item $db }
Push-Location $backend; python seed.py; Pop-Location

Write-Host "3/4 Cài thư viện frontend (Node)..." -ForegroundColor Cyan
if (-not (Test-Path (Join-Path $frontend "node_modules"))) {
    Push-Location $frontend; npm install; Pop-Location
}

Write-Host "4/4 Khởi động 2 cửa sổ: backend (cổng 8000) và frontend (cổng 3000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; `$host.UI.RawUI.WindowTitle='BACKEND - dung tat'; python -m uvicorn app.main:app --reload --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; `$host.UI.RawUI.WindowTitle='FRONTEND - dung tat'; npm run dev"

Start-Sleep -Seconds 8
Start-Process "http://localhost:3000"
Write-Host ""
Write-Host "Xong! Web: http://localhost:3000   API docs: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "User demo: demo@example.com / Demo@12345   Admin: admin@example.com / Admin@12345"
Write-Host "Muốn tắt: đóng 2 cửa sổ BACKEND và FRONTEND."
