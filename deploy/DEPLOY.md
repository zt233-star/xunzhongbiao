# 浔众标 — 部署指南

## 一、Docker 部署（推荐）

### 1. 构建镜像
```bash
cd annotation-platform
docker build -t xunzhongbiao:latest .
```

### 2. 运行容器
```bash
docker run -d \
  --name xunzhongbiao \
  -p 80:80 \
  -v xunzhongbiao-db:/app/server/prisma \
  -v xunzhongbiao-uploads:/app/server/uploads \
  --restart unless-stopped \
  xunzhongbiao:latest
```

### 3. 访问
- 平台首页：`http://服务器IP/`
- 管理后台：`http://服务器IP/#/admin/login`（admin / admin123）

---

## 二、手动部署（Linux 服务器）

### 前置要求
- Node.js 22+
- Nginx
- PM2（`npm install -g pm2`）

### 1. 上传代码
```bash
# 将 annotation-platform 目录上传到服务器 /opt/xunzhongbiao
scp -r annotation-platform root@服务器IP:/opt/xunzhongbiao
```

### 2. 构建前端
```bash
cd /opt/xunzhongbiao
npm ci
npm run build
```

### 3. 安装后端依赖并初始化数据库
```bash
cd /opt/xunzhongbiao/server
npm ci
npx prisma migrate deploy
npx tsx prisma/seed.ts
```

### 4. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env，修改 JWT_SECRET 和其他配置
vi .env
```

### 5. PM2 启动后端
```bash
cd /opt/xunzhongbiao
pm2 start deploy/ecosystem.config.cjs
pm2 save
pm2 startup  # 设置开机自启
```

### 6. 配置 Nginx
```bash
cp deploy/nginx.conf /etc/nginx/conf.d/xunzhongbiao.conf
# 修改 server_name 为你的域名
vi /etc/nginx/conf.d/xunzhongbiao.conf
nginx -t && systemctl reload nginx
```

---

## 三、域名 & SSL 配置

### 1. 域名解析
将域名 A 记录指向服务器 IP。

### 2. SSL 证书（免费 Let's Encrypt）
```bash
# 安装 certbot
yum install -y certbot python3-certbot-nginx   # CentOS
apt install -y certbot python3-certbot-nginx    # Ubuntu

# 申请证书
certbot --nginx -d your-domain.com

# 自动续期
certbot renew --dry-run
```

### 3. Nginx HTTPS 配置
修改 nginx.conf：
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # ... 其余配置同上
}

# HTTP 跳转 HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$host$request_uri;
}
```

---

## 四、环境变量说明（.env）

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| PORT | 后端端口 | 3001 |
| JWT_SECRET | JWT 签名密钥（**务必修改**） | xunzhongbiao-secret-2026 |
| DATABASE_URL | 数据库连接 | file:./dev.db |
| CORS_ORIGIN | CORS 允许来源 | http://localhost:5173 |
| UPLOAD_DIR | 上传文件目录 | ./uploads |
| SMTP_HOST | 邮件服务器 | - |
| SMTP_PORT | 邮件端口 | 465 |
| SMTP_USER | 邮箱账号 | - |
| SMTP_PASS | 邮箱密码 | - |
| SMS_APP_ID | 短信服务 AppID | - |
| SMS_APP_KEY | 短信服务 AppKey | - |

---

## 五、日常维护

```bash
# 查看后端日志
pm2 logs xunzhongbiao-api

# 重启后端
pm2 restart xunzhongbiao-api

# 更新代码后重新部署
cd /opt/xunzhongbiao
git pull
npm run build
cd server && npm ci
pm2 restart xunzhongbiao-api

# 数据库备份
cp /opt/xunzhongbiao/server/prisma/dev.db /backup/dev-$(date +%Y%m%d).db
```
