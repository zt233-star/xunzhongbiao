// 邮件通知服务
// 开发环境：模拟发送（输出到控制台）
// 生产环境：通过 SMTP 发送真实邮件

import dotenv from 'dotenv';
dotenv.config();

interface EmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailParams): Promise<boolean> {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    // 开发环境：模拟发送
    console.log(`\n========================================`);
    console.log(`  [模拟邮件] 收件人: ${to}`);
    console.log(`  [模拟邮件] 主题: ${subject}`);
    console.log(`  [模拟邮件] 内容: ${html.substring(0, 200)}...`);
    console.log(`========================================\n`);
    return true;
  }

  try {
    // 生产环境：使用 nodemailer 发送
    // 动态导入，避免开发环境安装不必要的依赖
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || '浔众标 <noreply@ruoxun.com>',
      to,
      subject,
      html,
    });

    console.log(`[邮件] 已发送至 ${to}: ${subject}`);
    return true;
  } catch (err) {
    console.error('[邮件] 发送失败:', err);
    return false;
  }
}

// ===== 通知模板 =====

export function supplierApprovedTemplate(companyName: string): { subject: string; html: string } {
  return {
    subject: '【浔众标】供应商资质审核通过通知',
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #06b6d4;">恭喜！您的供应商资质已审核通过</h2>
        <p>尊敬的 <strong>${companyName}</strong>：</p>
        <p>您在浔众标平台提交的供应商注册信息已通过审核，现在您可以：</p>
        <ul>
          <li>浏览平台上所有在招标注项目</li>
          <li>在线申请感兴趣的合作项目</li>
          <li>查看申请进度和审核结果</li>
        </ul>
        <p>请登录平台查看详情：<a href="${process.env.CORS_ORIGIN || 'http://localhost:5173'}">浔众标平台</a></p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px;">此邮件由系统自动发送，请勿回复。如有疑问请联系平台客服。</p>
        <p style="color: #999; font-size: 12px;">© 若浔科技 · 浔众标</p>
      </div>
    `,
  };
}

export function supplierRejectedTemplate(companyName: string, reason: string): { subject: string; html: string } {
  return {
    subject: '【浔众标】供应商资质审核未通过通知',
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #ef4444;">供应商资质审核未通过</h2>
        <p>尊敬的 <strong>${companyName}</strong>：</p>
        <p>很抱歉，您提交的供应商注册信息未能通过审核。</p>
        <p><strong>原因：</strong>${reason}</p>
        <p>您可以在完善相关资料后重新提交注册申请。</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px;">此邮件由系统自动发送，请勿回复。如有疑问请联系平台客服。</p>
        <p style="color: #999; font-size: 12px;">© 若浔科技 · 浔众标</p>
      </div>
    `,
  };
}

export function applicationApprovedTemplate(companyName: string, projectTitle: string): { subject: string; html: string } {
  return {
    subject: `【浔众标】合作申请已通过 — ${projectTitle}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #06b6d4;">合作申请已通过！</h2>
        <p>尊敬的 <strong>${companyName}</strong>：</p>
        <p>您申请的 <strong>${projectTitle}</strong> 项目合作已通过审核！</p>
        <p>平台运营人员将尽快与您联系，沟通后续合作细节。</p>
        <p>请登录平台查看详情：<a href="${process.env.CORS_ORIGIN || 'http://localhost:5173'}">浔众标平台</a></p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px;">© 若浔科技 · 浔众标</p>
      </div>
    `,
  };
}

export function applicationRejectedTemplate(companyName: string, projectTitle: string): { subject: string; html: string } {
  return {
    subject: `【浔众标】合作申请未通过 — ${projectTitle}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #ef4444;">合作申请未通过</h2>
        <p>尊敬的 <strong>${companyName}</strong>：</p>
        <p>很抱歉，您申请的 <strong>${projectTitle}</strong> 项目合作未能通过审核。</p>
        <p>您可以在平台上浏览其他在招项目并继续申请。</p>
        <p>请登录平台查看详情：<a href="${process.env.CORS_ORIGIN || 'http://localhost:5173'}">浔众标平台</a></p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px;">© 若浔科技 · 浔众标</p>
      </div>
    `,
  };
}
