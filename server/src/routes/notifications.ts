import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { success, error } from '../lib/utils.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// 所有通知路由需要供应商登录
router.use(authMiddleware);

// ===== 获取我的通知列表 =====
router.get('/', async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { supplierId: req.userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    success(res, notifications);
  } catch (err) {
    console.error('获取通知列表错误:', err);
    error(res, '获取通知失败', 500);
  }
});

// ===== 获取未读数量 =====
router.get('/unread-count', async (req, res) => {
  try {
    const count = await prisma.notification.count({
      where: { supplierId: req.userId, isRead: false },
    });
    success(res, { count });
  } catch (err) {
    console.error('获取未读数量错误:', err);
    error(res, '获取未读数量失败', 500);
  }
});

// ===== 标记为已读 =====
router.put('/:id/read', async (req, res) => {
  try {
    await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true },
    });
    success(res, null, '已标记为已读');
  } catch (err) {
    console.error('标记已读错误:', err);
    error(res, '操作失败', 500);
  }
});

// ===== 全部标记为已读 =====
router.put('/read-all', async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { supplierId: req.userId, isRead: false },
      data: { isRead: true },
    });
    success(res, null, '全部已标记为已读');
  } catch (err) {
    console.error('全部标记已读错误:', err);
    error(res, '操作失败', 500);
  }
});

export default router;
