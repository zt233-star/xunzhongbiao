import type { Request, Response, NextFunction } from 'express';
import { verifyToken, error } from '../lib/utils.js';

// 扩展 Request 类型
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userRole?: string;
    }
  }
}

// 供应商认证中间件
export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return error(res, '未登录，请先登录', 401);

  const decoded = verifyToken(token);
  if (!decoded) return error(res, '登录已过期，请重新登录', 401);

  req.userId = decoded.userId;
  req.userRole = decoded.role;
  next();
}

// 管理员认证中间件
export function adminAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return error(res, '未登录', 401);

  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'admin') return error(res, '无管理员权限', 403);

  req.userId = decoded.userId;
  req.userRole = decoded.role;
  next();
}
