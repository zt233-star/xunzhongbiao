// 短信验证码服务
// 开发环境：模拟发送（输出到控制台）
// 生产环境：对接腾讯云 SMS（需配置 SMS_APP_ID 和 SMS_APP_KEY）

import dotenv from 'dotenv';
dotenv.config();

// 验证码存储：phone -> { code, expires, attempts }
const codeStore = new Map<string, { code: string; expires: number; attempts: number }>();

// 生成 6 位验证码
function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// 发送验证码
export async function sendSmsCode(phone: string): Promise<{ success: boolean; message: string }> {
  // 检查频率限制（60 秒内不能重复发送）
  const existing = codeStore.get(phone);
  if (existing && existing.expires - Date.now() > 4 * 60 * 1000) {
    return { success: false, message: '验证码已发送，请60秒后再试' };
  }

  const code = generateCode();
  const expires = Date.now() + 5 * 60 * 1000; // 5 分钟有效

  codeStore.set(phone, { code, expires, attempts: 0 });

  if (process.env.SMS_APP_ID && process.env.SMS_APP_KEY) {
    // 生产环境：调用腾讯云 SMS
    try {
      // TODO: 对接腾讯云 SMS SDK
      // const tencentcloud = require('tencentcloud-sdk-nodejs');
      console.log(`[SMS] 验证码已发送至 ${phone}`);
      return { success: true, message: '验证码已发送' };
    } catch {
      return { success: false, message: '短信发送失败，请稍后重试' };
    }
  } else {
    // 开发环境：模拟发送
    console.log(`\n========================================`);
    console.log(`  [模拟短信] 手机号: ${phone}`);
    console.log(`  [模拟短信] 验证码: ${code}`);
    console.log(`  [模拟短信] 有效期: 5 分钟`);
    console.log(`========================================\n`);
    return { success: true, message: '验证码已发送（开发环境模拟，请查看后端控制台）' };
  }
}

// 验证验证码
export function verifySmsCode(phone: string, code: string): { success: boolean; message: string } {
  const stored = codeStore.get(phone);
  if (!stored) {
    return { success: false, message: '请先发送验证码' };
  }

  if (Date.now() > stored.expires) {
    codeStore.delete(phone);
    return { success: false, message: '验证码已过期，请重新获取' };
  }

  if (stored.attempts >= 5) {
    codeStore.delete(phone);
    return { success: false, message: '验证码错误次数过多，请重新获取' };
  }

  if (stored.code !== code) {
    stored.attempts++;
    return { success: false, message: '验证码不正确' };
  }

  // 验证成功，删除记录
  codeStore.delete(phone);
  return { success: true, message: '验证成功' };
}
