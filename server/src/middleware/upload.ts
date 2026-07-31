import multer from 'multer';
import path from 'path';

// Vercel Serverless 环境没有持久文件系统，使用内存存储
// 本地开发环境也可以使用磁盘存储，但为了统一行为，全部用内存存储
const storage = multer.memoryStorage();

// 文件过滤：只允许图片和 PDF
const fileFilter = (_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.pdf', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('仅支持 JPG/PNG/WebP/PDF 格式文件'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});
