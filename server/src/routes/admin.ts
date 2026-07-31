import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { hashPassword, success, error } from '../lib/utils.js';
import { adminAuthMiddleware } from '../middleware/auth.js';
import {
  sendEmail,
  supplierApprovedTemplate,
  supplierRejectedTemplate,
  applicationApprovedTemplate,
  applicationRejectedTemplate,
} from '../lib/email.js';

const router = Router();

// ===== 所有管理路由需要管理员权限 =====
router.use(adminAuthMiddleware);

// ===== 供应商列表 =====
router.get('/suppliers', async (req, res) => {
  try {
    const { status, keyword } = req.query;
    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (keyword) {
      where.OR = [
        { companyName: { contains: String(keyword) } },
        { contactName: { contains: String(keyword) } },
        { phone: { contains: String(keyword) } },
      ];
    }
    const suppliers = await prisma.supplier.findMany({
      where,
      select: {
        id: true, phone: true, companyName: true, creditCode: true,
        contactName: true, email: true, fulltimeStaff: true,
        parttimeStaff: true, projectExperience: true,
        intendedTypes: true, status: true, rejectReason: true,
        createdAt: true, updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    success(res, suppliers);
  } catch (err) {
    console.error('获取供应商列表错误:', err);
    error(res, '获取供应商列表失败', 500);
  }
});

// ===== 审核供应商 =====
router.put('/suppliers/:id/review', async (req, res) => {
  try {
    const { status, rejectReason } = req.body;
    if (!['APPROVED', 'REJECTED', 'UNDER_REVIEW'].includes(status)) {
      return error(res, '无效的审核状态');
    }
    const supplier = await prisma.supplier.update({
      where: { id: req.params.id },
      data: { status, rejectReason: status === 'REJECTED' ? rejectReason : null },
    });

    // 发送邮件通知
    if (supplier.email) {
      const template = status === 'APPROVED'
        ? supplierApprovedTemplate(supplier.companyName)
        : supplierRejectedTemplate(supplier.companyName, rejectReason || '资质不符合要求');
      sendEmail({ to: supplier.email, ...template }).catch((e) =>
        console.error('发送供应商审核邮件失败:', e)
      );
    }

    // 创建站内通知
    await prisma.notification.create({
      data: {
        supplierId: supplier.id,
        title: status === 'APPROVED' ? '资质审核通过' : '资质审核未通过',
        content: status === 'APPROVED'
          ? '恭喜！您的供应商资质已审核通过，现在可以浏览项目并申请合作。'
          : `您的供应商资质审核未通过。原因：${rejectReason || '资质不符合要求'}`,
        type: status === 'APPROVED' ? 'APPROVAL' : 'REJECTION',
      },
    }).catch((e) => console.error('创建站内通知失败:', e));

    const { password: _, ...data } = supplier;
    success(res, data, '审核操作成功');
  } catch (err) {
    console.error('审核供应商错误:', err);
    error(res, '审核操作失败', 500);
  }
});

// ===== 项目发布 =====
router.post('/projects', async (req, res) => {
  try {
    const {
      title, type, description, requirements,
      scale, duration, teamSize, settlement, deadline,
      status, priority,
    } = req.body;

    const required = ['title', 'type', 'description', 'requirements', 'scale', 'duration'];
    for (const field of required) {
      if (!req.body[field]) return error(res, `缺少必填字段: ${field}`);
    }

    const project = await prisma.project.create({
      data: {
        title, type, description, requirements,
        scale, duration, teamSize: teamSize || '',
        settlement: settlement || '', deadline: deadline || '',
        status: status || 'RECRUITING',
        priority: priority || 0,
      },
    });
    success(res, project, '项目发布成功');
  } catch (err) {
    console.error('发布项目错误:', err);
    error(res, '项目发布失败', 500);
  }
});

// ===== 项目更新 =====
router.put('/projects/:id', async (req, res) => {
  try {
    const project = await prisma.project.update({
      where: { id: req.params.id },
      data: req.body,
    });
    success(res, project, '项目更新成功');
  } catch (err) {
    console.error('更新项目错误:', err);
    error(res, '项目更新失败', 500);
  }
});

// ===== 项目删除 =====
router.delete('/projects/:id', async (req, res) => {
  try {
    await prisma.project.delete({ where: { id: req.params.id } });
    success(res, null, '项目删除成功');
  } catch (err) {
    console.error('删除项目错误:', err);
    error(res, '项目删除失败', 500);
  }
});

// ===== 申请列表 =====
router.get('/applications', async (req, res) => {
  try {
    const { status } = req.query;
    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const applications = await prisma.application.findMany({
      where,
      include: {
        supplier: {
          select: {
            id: true, companyName: true, contactName: true,
            phone: true, email: true, fulltimeStaff: true,
            parttimeStaff: true, intendedTypes: true, status: true,
          },
        },
        project: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    success(res, applications);
  } catch (err) {
    console.error('获取申请列表错误:', err);
    error(res, '获取申请列表失败', 500);
  }
});

// ===== 审批申请 =====
router.put('/applications/:id/review', async (req, res) => {
  try {
    const { status, rejectReason } = req.body;
    if (!['APPROVED', 'REJECTED', 'UNDER_REVIEW'].includes(status)) {
      return error(res, '无效的审批状态');
    }
    const application = await prisma.application.update({
      where: { id: req.params.id },
      data: { status, rejectReason: status === 'REJECTED' ? rejectReason : null },
      include: { supplier: true, project: true },
    });

    // 发送邮件通知
    if (application.supplier.email) {
      const template = status === 'APPROVED'
        ? applicationApprovedTemplate(application.supplier.companyName, application.project.title)
        : applicationRejectedTemplate(application.supplier.companyName, application.project.title);
      sendEmail({ to: application.supplier.email, ...template }).catch((e) =>
        console.error('发送申请审批邮件失败:', e)
      );
    }

    // 创建站内通知
    await prisma.notification.create({
      data: {
        supplierId: application.supplierId,
        title: status === 'APPROVED' ? '合作申请已通过' : '合作申请未通过',
        content: status === 'APPROVED'
          ? `您申请的「${application.project.title}」项目合作已通过审核，运营人员将尽快与您联系。`
          : `您申请的「${application.project.title}」项目合作未通过审核。`,
        type: status === 'APPROVED' ? 'APPROVAL' : 'REJECTION',
      },
    }).catch((e) => console.error('创建站内通知失败:', e));

    success(res, application, '审批操作成功');
  } catch (err) {
    console.error('审批申请错误:', err);
    error(res, '审批操作失败', 500);
  }
});

// ===== 数据统计 =====
router.get('/stats', async (_req, res) => {
  try {
    const [supplierCount, projectCount, applicationCount] = await Promise.all([
      prisma.supplier.count(),
      prisma.project.count(),
      prisma.application.count(),
    ]);
    const approvedSuppliers = await prisma.supplier.count({ where: { status: 'APPROVED' } });
    const recruitingProjects = await prisma.project.count({ where: { status: 'RECRUITING' } });
    const pendingApplications = await prisma.application.count({ where: { status: 'PENDING' } });

    success(res, {
      totalSuppliers: supplierCount,
      approvedSuppliers,
      totalProjects: projectCount,
      recruitingProjects,
      totalApplications: applicationCount,
      pendingApplications,
    });
  } catch (err) {
    console.error('获取统计错误:', err);
    error(res, '获取统计数据失败', 500);
  }
});

// ===== 图表数据统计 =====
router.get('/chart-data', async (_req, res) => {
  try {
    // 供应商状态分布
    const supplierByStatus = await prisma.supplier.groupBy({
      by: ['status'],
      _count: true,
    });

    // 项目类型分布
    const projectsByType = await prisma.project.groupBy({
      by: ['type'],
      _count: true,
    });

    // 项目状态分布
    const projectsByStatus = await prisma.project.groupBy({
      by: ['status'],
      _count: true,
    });

    // 申请状态分布
    const applicationsByStatus = await prisma.application.groupBy({
      by: ['status'],
      _count: true,
    });

    // 最近7天申请趋势
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentApplications = await prisma.application.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true, status: true },
      orderBy: { createdAt: 'asc' },
    });

    // 按日期聚合
    const dailyApps: Record<string, { total: number; approved: number; rejected: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyApps[key] = { total: 0, approved: 0, rejected: 0 };
    }
    recentApplications.forEach((app) => {
      const key = app.createdAt.toISOString().slice(0, 10);
      if (dailyApps[key]) {
        dailyApps[key].total++;
        if (app.status === 'APPROVED') dailyApps[key].approved++;
        if (app.status === 'REJECTED') dailyApps[key].rejected++;
      }
    });

    success(res, {
      supplierByStatus: supplierByStatus.map((s) => ({ name: s.status, value: s._count })),
      projectsByType: projectsByType.map((p) => ({ name: p.type, value: p._count })),
      projectsByStatus: projectsByStatus.map((p) => ({ name: p.status, value: p._count })),
      applicationsByStatus: applicationsByStatus.map((a) => ({ name: a.status, value: a._count })),
      dailyApplications: Object.entries(dailyApps).map(([date, v]) => ({
        date: date.slice(5), // MM-DD
        ...v,
      })),
    });
  } catch (err) {
    console.error('获取图表数据错误:', err);
    error(res, '获取图表数据失败', 500);
  }
});

// ===== 创建管理员 =====
router.post('/admins', async (req, res) => {
  try {
    const { username, password, name, role } = req.body;
    if (!username || !password || !name) return error(res, '缺少必填字段');

    const existing = await prisma.admin.findUnique({ where: { username } });
    if (existing) return error(res, '用户名已存在');

    const hashedPassword = await hashPassword(password);
    const admin = await prisma.admin.create({
      data: { username, password: hashedPassword, name, role: role || 'OPERATOR' },
    });
    const { password: _, ...data } = admin;
    success(res, data, '管理员创建成功');
  } catch (err) {
    console.error('创建管理员错误:', err);
    error(res, '创建管理员失败', 500);
  }
});

export default router;
