import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import {
  generateToken,
  hashPassword,
  comparePassword,
  success,
  error,
} from '../lib/utils.js';
import { authMiddleware } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { sendSmsCode, verifySmsCode } from '../lib/sms.js';

const router = Router();

// ===== 供应商注册 =====
router.post('/register', async (req, res) => {
  try {
    const {
      phone,
      password,
      companyName,
      creditCode,
      contactName,
      email,
      fulltimeStaff,
      parttimeStaff,
      projectExperience,
      intendedTypes,
    } = req.body;

    // 校验必填字段
    const requiredFields = [
      'phone', 'password', 'companyName', 'creditCode',
      'contactName', 'email', 'fulltimeStaff', 'parttimeStaff',
      'projectExperience', 'intendedTypes',
    ];
    for (const field of requiredFields) {
      if (!req.body[field]) return error(res, `缺少必填字段: ${field}`);
    }

    // 手机号格式校验
    if (!/^1[3-9]\d{9}$/.test(phone)) return error(res, '手机号格式不正确');

    // 手机号唯一校验
    const existingPhone = await prisma.supplier.findUnique({ where: { phone } });
    if (existingPhone) return error(res, '该手机号已注册');

    // 信用代码唯一校验
    const existingCredit = await prisma.supplier.findUnique({ where: { creditCode } });
    if (existingCredit) return error(res, '该统一社会信用代码已注册');

    // 邮箱格式校验
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error(res, '邮箱格式不正确');

    // 密码长度校验
    if (password.length < 6) return error(res, '密码至少6位');

    // 创建供应商
    const hashedPassword = await hashPassword(password);
    const supplier = await prisma.supplier.create({
      data: {
        phone,
        password: hashedPassword,
        companyName,
        creditCode,
        contactName,
        email,
        fulltimeStaff: Number(fulltimeStaff),
        parttimeStaff: Number(parttimeStaff),
        projectExperience,
        intendedTypes, // 逗号分隔字符串
        status: 'PENDING',
      },
    });

    // 生成 token
    const token = generateToken({ userId: supplier.id, role: 'supplier' });

    // 返回（不返回密码）
    const { password: _, ...supplierData } = supplier;
    success(res, { supplier: supplierData, token }, '注册成功');
  } catch (err) {
    console.error('注册错误:', err);
    error(res, '注册失败，请稍后重试', 500);
  }
});

// ===== 供应商登录 =====
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return error(res, '请输入手机号和密码');

    const supplier = await prisma.supplier.findUnique({ where: { phone } });
    if (!supplier) return error(res, '该手机号未注册');

    const valid = await comparePassword(password, supplier.password);
    if (!valid) return error(res, '密码不正确');

    const token = generateToken({ userId: supplier.id, role: 'supplier' });
    const { password: _, ...supplierData } = supplier;
    success(res, { supplier: supplierData, token }, '登录成功');
  } catch (err) {
    console.error('登录错误:', err);
    error(res, '登录失败', 500);
  }
});

// ===== 获取当前用户信息 =====
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const supplier = await prisma.supplier.findUnique({
      where: { id: req.userId },
      select: {
        id: true, phone: true, companyName: true, creditCode: true,
        contactName: true, email: true, fulltimeStaff: true,
        parttimeStaff: true, projectExperience: true,
        intendedTypes: true, status: true, rejectReason: true,
        createdAt: true, updatedAt: true,
      },
    });
    if (!supplier) return error(res, '用户不存在', 404);
    success(res, supplier);
  } catch (err) {
    console.error('获取用户信息错误:', err);
    error(res, '获取失败', 500);
  }
});

// ===== 上传营业执照/资质文件 =====
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return error(res, '请选择文件');

    const { type } = req.body; // 'license' 或 'qualification'
    if (!['license', 'qualification'].includes(type)) {
      return error(res, '文件类型参数错误');
    }

    // Vercel Serverless 使用内存存储，文件不持久化到磁盘
    // 数据库中存储文件名作为标记
    const fileName = `${type}-${Date.now()}-${req.file.originalname}`;

    const updateData = type === 'license'
      ? { licenseFile: fileName }
      : { qualificationFile: fileName };

    await prisma.supplier.update({
      where: { id: req.userId },
      data: updateData,
    });

    success(res, { path: fileName, filename: req.file.originalname }, '文件上传成功');
  } catch (err) {
    console.error('文件上传错误:', err);
    error(res, '文件上传失败', 500);
  }
});

// ===== 发送短信验证码 =====
router.post('/sms/send', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
      return error(res, '手机号格式不正确');
    }
    const result = await sendSmsCode(phone);
    if (result.success) {
      success(res, null, result.message);
    } else {
      error(res, result.message);
    }
  } catch (err) {
    console.error('发送验证码错误:', err);
    error(res, '发送验证码失败', 500);
  }
});

// ===== 验证码登录 =====
router.post('/login/sms', async (req, res) => {
  try {
    const { phone, code } = req.body;
    if (!phone || !code) return error(res, '请输入手机号和验证码');

    // 验证验证码
    const verifyResult = verifySmsCode(phone, code);
    if (!verifyResult.success) return error(res, verifyResult.message);

    // 查找用户
    const supplier = await prisma.supplier.findUnique({ where: { phone } });
    if (!supplier) return error(res, '该手机号未注册');

    const token = generateToken({ userId: supplier.id, role: 'supplier' });
    const { password: _, ...supplierData } = supplier;
    success(res, { supplier: supplierData, token }, '登录成功');
  } catch (err) {
    console.error('验证码登录错误:', err);
    error(res, '登录失败', 500);
  }
});

// ===== 重置密码 =====
router.post('/reset-password', async (req, res) => {
  try {
    const { phone, code, newPassword } = req.body;
    if (!phone || !code || !newPassword) {
      return error(res, '请输入手机号、验证码和新密码');
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) return error(res, '手机号格式不正确');
    if (newPassword.length < 6) return error(res, '密码至少6位');

    // 验证验证码
    const verifyResult = verifySmsCode(phone, code);
    if (!verifyResult.success) return error(res, verifyResult.message);

    // 查找用户
    const supplier = await prisma.supplier.findUnique({ where: { phone } });
    if (!supplier) return error(res, '该手机号未注册');

    // 更新密码
    const hashedPassword = await hashPassword(newPassword);
    await prisma.supplier.update({
      where: { id: supplier.id },
      data: { password: hashedPassword },
    });

    success(res, null, '密码重置成功，请使用新密码登录');
  } catch (err) {
    console.error('重置密码错误:', err);
    error(res, '重置密码失败', 500);
  }
});

// ===== 管理员登录 =====
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return error(res, '请输入用户名和密码');

    const admin = await prisma.admin.findUnique({ where: { username } });
    if (!admin) return error(res, '用户名不存在');

    const valid = await comparePassword(password, admin.password);
    if (!valid) return error(res, '密码不正确');

    const token = generateToken({ userId: admin.id, role: 'admin' });
    success(res, { admin: { id: admin.id, username: admin.username, name: admin.name, role: admin.role }, token }, '登录成功');
  } catch (err) {
    console.error('管理员登录错误:', err);
    error(res, '登录失败', 500);
  }
});

export default router;
