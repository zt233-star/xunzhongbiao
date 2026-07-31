import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import applicationRoutes from './routes/applications.js';
import adminRoutes from './routes/admin.js';
import notificationRoutes from './routes/notifications.js';
import { prisma } from './lib/prisma.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// CORS 允许的来源：支持 CORS_ORIGINS（逗号分隔多个）或 FRONTEND_URL
const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((s) => s.trim())
  : [FRONTEND_URL, 'http://localhost:4173', 'http://localhost:5173'];

// ===== 全局中间件 =====
app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json({ limit: '10mb' }));

// 速率限制
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// ===== 静态文件（上传的文件） =====
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');
app.use('/uploads', express.static(UPLOAD_DIR));

// ===== API 路由 =====
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// ===== 健康检查 =====
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ===== 全局错误处理 =====
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('服务错误:', err);
  res.status(500).json({ success: false, message: '服务器内部错误' });
});

// ===== 导出 app（Vercel Serverless 用） =====
export default app;

// ===== 启动（仅本地开发时执行，Vercel 环境跳过） =====
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 浔众标 API 服务已启动: http://localhost:${PORT}`);
    console.log(`   前端地址: ${FRONTEND_URL}`);
    console.log(`   管理员默认账号: admin / admin123`);
  });

  // 数据库连接测试（仅本地）
  prisma.$connect()
    .then(() => console.log('✅ 数据库连接成功'))
    .catch((e) => console.error('❌ 数据库连接失败:', e));
}
