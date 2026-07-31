# ===== 前端构建阶段 =====
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY annotation-platform/package*.json ./
RUN npm ci
COPY annotation-platform/ ./
RUN npm run build

# ===== 后端依赖阶段 =====
FROM node:22-alpine AS backend-build
WORKDIR /app/server
COPY annotation-platform/server/package*.json ./
RUN npm ci
COPY annotation-platform/server/ ./
RUN npx prisma generate

# ===== 生产运行阶段 =====
FROM node:22-alpine AS production
WORKDIR /app

# 安装 PM2
RUN npm install -g pm2

# 复制后端
COPY --from=backend-build /app/server ./server
COPY --from=backend-build /app/server/node_modules ./server/node_modules
COPY --from=backend-build /app/server/prisma ./server/prisma

# 复制前端构建产物
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

# 复制 Nginx 配置
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf

# 安装 Nginx
RUN apk add --no-cache nginx

# 创建上传目录
RUN mkdir -p /app/server/uploads

# 暴露端口
EXPOSE 80

# 启动脚本
COPY deploy/start.sh /app/start.sh
RUN chmod +x /app/start.sh

CMD ["/app/start.sh"]
