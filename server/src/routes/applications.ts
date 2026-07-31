import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { success, error } from '../lib/utils.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// ===== 提交合作申请（需登录） =====
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { projectId, message } = req.body;
    if (!projectId) return error(res, '请选择项目');

    // 检查项目存在
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return error(res, '项目不存在', 404);
    if (project.status !== 'RECRUITING') return error(res, '该项目当前不在招募中');

    // 检查是否已申请
    const existing = await prisma.application.findFirst({
      where: { supplierId: req.userId!, projectId },
    });
    if (existing) return error(res, '您已申请过该项目');

    const application = await prisma.application.create({
      data: {
        supplierId: req.userId!,
        projectId,
        message: message || '',
        status: 'PENDING',
      },
      include: { project: true },
    });
    success(res, application, '申请提交成功');
  } catch (err) {
    console.error('提交申请错误:', err);
    error(res, '提交申请失败', 500);
  }
});

// ===== 获取我的申请列表（需登录） =====
router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const applications = await prisma.application.findMany({
      where: { supplierId: req.userId! },
      include: { project: true },
      orderBy: { createdAt: 'desc' },
    });
    success(res, applications);
  } catch (err) {
    console.error('获取申请列表错误:', err);
    error(res, '获取申请列表失败', 500);
  }
});

export default router;
