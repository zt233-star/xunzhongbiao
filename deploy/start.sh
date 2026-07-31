#!/bin/sh
set -e

echo "=== 启动浔众标平台 ==="

# 初始化数据库（首次运行）
cd /app/server
if [ ! -f prisma/dev.db ]; then
    echo ">> 初始化数据库..."
    npx prisma migrate deploy
    npx tsx prisma/seed.ts
fi

# 启动后端 API（PM2 管理）
echo ">> 启动后端 API (PM2)..."
pm2 start "npx tsx src/index.ts" --name xunzhongbiao-api
pm2 save

# 启动 Nginx（前台运行）
echo ">> 启动 Nginx..."
nginx -g 'daemon off;'
