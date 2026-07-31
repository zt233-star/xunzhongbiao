# 浔众标 — 免费部署指南（方案B）

> 目标：零成本把平台跑起来，用 Vercel（前端）+ Render（后端）+ Supabase（数据库）三大免费服务。
> 全程不需要买服务器、不需要备案，约 1-2 小时完成。

---

## 架构总览

```
用户浏览器
  ↓
Vercel（前端静态文件）     ← 免费
  ↓ API 请求
Render（后端 Node.js API） ← 免费
  ↓ 读写数据
Supabase（PostgreSQL 数据库） ← 免费 500MB
```

| 服务 | 用途 | 免费额度 | 注册地址 |
|------|------|---------|---------|
| Supabase | PostgreSQL 数据库 | 500MB 存储，不删除 | https://supabase.com |
| Render | 后端 API 托管 | 512MB 内存，15分钟无请求会休眠 | https://render.com |
| Vercel | 前端静态托管 | 100GB 流量/月 | https://vercel.com |

> ⚠️ Render 免费版 15 分钟无请求会自动休眠，下次访问需等待约 30-60 秒冷启动。测试阶段够用。

---

## 前置准备

1. 注册一个 GitHub 账号（如果没有）：https://github.com
2. 把项目代码推到 GitHub 仓库
3. 准备好以下三个平台的账号

---

## 第一步：Supabase — 创建数据库（10分钟）

### 1.1 注册
1. 打开 https://supabase.com
2. 点击「Start your project」→ 用 GitHub 账号登录
3. 授权 Supabase 访问 GitHub

### 1.2 创建项目
1. 点击「New Project」
2. 填写：
   - **Name**: `xunzhongbiao`
   - **Database Password**: 设置一个强密码，**务必记下来**
   - **Region**: `Southeast Asia (Singapore)` 或离你最近的
   - **Plan**: Free
3. 点击「Create new project」，等待约 2 分钟初始化

### 1.3 获取数据库连接字符串
1. 进入项目后，左侧菜单点击「Project Settings」（齿轮图标）
2. 点击「Database」
3. 找到「Connection string」→ 选择「URI」格式
4. 复制连接字符串，格式类似：
   ```
   postgresql://postgres.[你的项目ID]:[YOUR-PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres
   ```
5. 把 `[YOUR-PASSWORD]` 替换为你刚才设置的数据库密码

> 🔑 **保存好这个连接字符串**，后面要用它作为 `DATABASE_URL`。

### 1.4 初始化数据库表
1. 在 Supabase 左侧菜单点击「SQL Editor」
2. 点击「New query」
3. 打开本地项目文件 `server/prisma/schema.prisma`，我们用 Prisma 来建表
4. **先别急**——表结构会在后端部署时通过 Prisma 自动创建，这步跳过即可

---

## 第二步：Render — 部署后端 API（20分钟）

### 2.1 注册
1. 打开 https://render.com
2. 点击「Get Started」→ 用 GitHub 账号登录
3. 授权 Render 访问你的 GitHub

### 2.2 创建 Web Service
1. 点击「New +」→ 选择「Web Service」
2. 连接你的 GitHub 仓库（选择浔众标项目所在的仓库）
3. 填写配置：

   | 配置项 | 值 |
   |--------|-----|
   | **Name** | `xunzhongbiao-api` |
   | **Region** | `Singapore`（或离你最近的） |
   | **Root Directory** | `server` |
   | **Runtime** | `Node` |
   | **Build Command** | `npm install` |
   | **Start Command** | `npm start` |
   | **Instance Type** | `Free` |

4. 展开下方「Environment Variables」，添加以下变量：

   | Key | Value |
   |-----|-------|
   | `NODE_ENV` | `production` |
   | `DATABASE_URL` | 第一步获取的 Supabase 连接字符串 |
   | `JWT_SECRET` | 随便输一串强密码，如 `xzb-prod-secret-a8f3k2...` |
   | `JWT_EXPIRES_IN` | `7d` |
   | `FRONTEND_URL` | 先填 `https://your-app.vercel.app`（后面拿到 Vercel 域名后再改） |

5. 点击「Create Web Service」

### 2.3 等待构建
- Render 会自动 `npm install` → `prisma generate` → `npm start`
- 首次构建约 3-5 分钟
- 看到日志显示 `🚀 浔众标 API 服务已启动` 和 `✅ 数据库连接成功` 就说明成功了

### 2.4 初始化数据库表 + 种子数据
构建成功后，表还没创建。需要执行 Prisma 命令：

**方法一：在 Render 的 Shell 中执行**
1. 进入你的 Web Service → 点击顶部「Shell」标签
2. 执行：
   ```bash
   npx prisma db push
   ```
   这会根据 schema.prisma 在 Supabase 中创建所有表
3. 然后执行种子数据：
   ```bash
   npx tsx prisma/seed.ts
   ```
   这会创建默认管理员（admin/admin123）和 8 个示例项目

**方法二：本地执行（推荐，更可靠）**
1. 在本地 `server/` 目录下，创建 `.env` 文件，填入 Supabase 的 `DATABASE_URL`
2. 执行：
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

### 2.5 验证后端
1. 在 Render 的 Web Service 页面找到你的域名，格式类似：
   `https://xunzhongbiao-api.onrender.com`
2. 浏览器访问 `https://xunzhongbiao-api.onrender.com/api/health`
3. 应该返回：
   ```json
   {"status":"ok","timestamp":"2026-..."}
   ```
4. 访问 `https://xunzhongbiao-api.onrender.com/api/projects`，应该返回项目列表

> 🔑 **保存好你的后端域名**，后面前端要用。

---

## 第三步：Vercel — 部署前端（15分钟）

### 3.1 注册
1. 打开 https://vercel.com
2. 点击「Sign Up」→ 用 GitHub 账号登录
3. 授权 Vercel 访问你的 GitHub

### 3.2 导入项目
1. 点击「Add New...」→ 选择「Project」
2. 选择你的 GitHub 仓库
3. 配置：

   | 配置项 | 值 |
   |--------|-----|
   | **Framework Preset** | `Vite` |
   | **Root Directory** | `annotation-platform`（如果仓库根目录就是前端则留空） |
   | **Build Command** | `npm run build` |
   | **Output Directory** | `dist` |

4. 展开下方「Environment Variables」，添加：

   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | `https://xunzhongbiao-api.onrender.com/api`（替换为你的 Render 域名） |

5. 点击「Deploy」

### 3.3 等待构建
- Vercel 会自动 `npm install` → `npm run build`
- 约 2-3 分钟完成
- 完成后获得一个域名：`https://your-app.vercel.app`

### 3.4 回填前端域名到后端
1. 拿到 Vercel 分配的域名（如 `https://xunzhongbiao.vercel.app`）
2. 回到 Render → 你的 Web Service → 「Environment」
3. 把 `FRONTEND_URL` 的值改为你的 Vercel 域名
4. Render 会自动重新部署

---

## 第四步：验证部署

1. 打开你的 Vercel 域名（`https://xxx.vercel.app`）
2. 首页应该正常显示，项目大厅应该有 8 个项目
3. 点击「注册」，完成注册流程
4. 登录管理后台：在登录页选择管理员入口，账号 `admin`，密码 `admin123`
5. 管理后台应该能看到统计数据和供应商列表

---

## 常见问题

### Q: 首次访问很慢？
A: Render 免费版会休眠，首次访问需要 30-60 秒冷启动。之后再访问就快了。

### Q: 文件上传（营业执照）会丢失吗？
A: 会。Render 免费版的文件系统是临时的，每次部署/重启后上传的文件会丢失。测试阶段可以先不传文件（注册时文件为选填），后续迁移到正式服务器后就能正常使用。

### Q: 数据库数据会丢吗？
A: 不会。Supabase 的 PostgreSQL 是持久化的，数据不会丢。

### Q: 如何更新代码？
A: push 代码到 GitHub，Render 和 Vercel 会自动重新部署。

### Q: 免费额度够用吗？
A: 测试和初期使用完全够。Supabase 500MB 数据库、Vercel 100GB 流量、Render 不限请求（但会休眠）。等用户量上来了再升级或迁移到国内服务器。

---

## 环境变量速查表

| 在哪设 | 变量名 | 值 |
|--------|--------|-----|
| Render | `DATABASE_URL` | Supabase 的 PostgreSQL 连接字符串 |
| Render | `JWT_SECRET` | 强随机字符串 |
| Render | `JWT_EXPIRES_IN` | `7d` |
| Render | `FRONTEND_URL` | Vercel 域名 |
| Render | `NODE_ENV` | `production` |
| Vercel | `VITE_API_URL` | `https://你的render域名.onrender.com/api` |

---

## 后续：迁移到国内服务器

等备案下来后，迁移步骤：
1. 买国内服务器（阿里云/腾讯云）
2. 服务器装 Node.js + Nginx + PM2
3. 把 Supabase 数据库导出 → 导入到本地 PostgreSQL（或换回 SQLite）
4. 把后端代码部署到服务器
5. 把前端 `dist/` 放到 Nginx 静态目录
6. 域名解析到服务器 IP
7. 配置 HTTPS 证书

整个迁移约 1-2 小时，代码几乎不用改。
