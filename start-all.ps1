# StepCash 启动脚本
# 同时启动后端和前端

Write-Host "🚀 启动 StepCash 应用..." -ForegroundColor Green

# 检查是否安装了 concurrently
$concurrentlyInstalled = npm list -g concurrently 2>$null
if (-not $concurrentlyInstalled) {
    Write-Host "📦 安装 concurrently..." -ForegroundColor Yellow
    npm install -g concurrently
}

# 启动后端和前端
concurrently `
    --names "SERVER,CLIENT" `
    --prefix-colors "cyan,green" `
    --kill-others `
    "cd server && npm run dev" `
    "npm run dev"
