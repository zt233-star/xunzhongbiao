import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { success, error } from '../lib/utils.js';

const router = Router();

// ===== 项目列表（公开，无需登录） =====
router.get('/', async (req, res) => {
  try {
    const { type, status, keyword } = req.query;

    const where: Record<string, unknown> = {};
    if (type && type !== 'all') where.type = type;
    if (status) where.status = status;
    if (keyword) {
      where.OR = [
        { title: { contains: String(keyword) } },
        { description: { contains: String(keyword) } },
      ];
    }

    const projects = await prisma.project.findMany({
      where,
      orderBy: { priority: 'desc' },
    });
    success(res, projects);
  } catch (err) {
    console.error('获取项目列表错误:', err);
    error(res, '获取项目列表失败', 500);
  }
});

// ===== 项目详情（公开） =====
router.get('/:id', async (req, res) => {
  try {
    const project = await prisma.project.findUnique({ where: { id: req.params.id } });
    if (!project) return error(res, '项目不存在', 404);
    success(res, project);
  } catch (err) {
    console.error('获取项目详情错误:', err);
    error(res, '获取项目详情失败', 500);
  }
});

export default router;
