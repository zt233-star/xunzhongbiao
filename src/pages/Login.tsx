import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { Eye, EyeOff, MessageSquare, ArrowLeft, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

type Mode = 'password' | 'sms' | 'reset';

export function Login() {
  useDocumentTitle('供应商登录');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [mode, setMode] = useState<Mode>('password');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errors, setErrors] = useState<{ phone?: string; password?: string; code?: string; confirm?: string }>({});

  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  // 发送验证码
  const handleSendCode = async () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setErrors({ phone: '请输入正确的11位手机号' });
      return;
    }
    setSendingCode(true);
    try {
      const res = await fetch(`${API_BASE}/auth/sms/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        toast.error(json.message);
      }
    } catch {
      toast.error('发送验证码失败');
    }
    setSendingCode(false);
  };

  // 验证码登录
  const handleSmsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    if (!/^1[3-9]\d{9}$/.test(phone)) newErrors.phone = '请输入正确的11位手机号';
    if (!smsCode || smsCode.length !== 6) newErrors.code = '请输入6位验证码';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login/sms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code: smsCode }),
      });
      const json = await res.json();
      if (json.success) {
        localStorage.setItem('xzb_token', json.data.token);
        toast.success(json.message);
        navigate(from, { replace: true });
        window.location.reload();
      } else {
        toast.error(json.message);
        setSubmitting(false);
      }
    } catch {
      toast.error('登录失败');
      setSubmitting(false);
    }
  };

  // 密码登录
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    if (!/^1[3-9]\d{9}$/.test(phone)) newErrors.phone = '请输入正确的11位手机号';
    if (password.length < 6) newErrors.password = '密码至少6位字符';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    const result = await login(phone, password);
    if (result.success) {
      toast.success(result.message);
      navigate(from, { replace: true });
    } else {
      toast.error(result.message);
      setSubmitting(false);
    }
  };

  // 重置密码
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    if (!/^1[3-9]\d{9}$/.test(phone)) newErrors.phone = '请输入正确的11位手机号';
    if (!smsCode || smsCode.length !== 6) newErrors.code = '请输入6位验证码';
    if (newPassword.length < 6) newErrors.password = '密码至少6位';
    if (newPassword !== confirmPassword) newErrors.confirm = '两次密码不一致';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code: smsCode, newPassword }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        setMode('password');
        setSmsCode('');
        setNewPassword('');
        setConfirmPassword('');
        setErrors({});
      } else {
        toast.error(json.message);
      }
    } catch {
      toast.error('重置失败');
    }
    setSubmitting(false);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setErrors({});
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      {/* 科技感背景 */}
      <div className="absolute inset-0 bg-grid-tech" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[500px] w-[600px] rounded-full bg-primary/8 blur-[100px]" />
      <div className="absolute bottom-0 right-1/4 h-[300px] w-[300px] rounded-full bg-violet-500/6 blur-[60px]" />

      <Card className="relative w-full max-w-md glass-card glow-border">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-gradient-brand text-primary-foreground glow-primary">
            {mode === 'reset' ? (
              <KeyRound className="h-6 w-6" />
            ) : (
              <img src="/logo.png" alt="浔众标" className="h-full w-full object-cover" />
            )}
          </div>
          <CardTitle className="text-2xl">
            {mode === 'reset' ? (
              <>
                重置
                <span className="text-gradient">密码</span>
              </>
            ) : (
              <>
                供应商
                <span className="text-gradient">登录</span>
              </>
            )}
          </CardTitle>
          <CardDescription>
            {mode === 'reset' ? '通过手机验证码重置登录密码' : '登录后查看项目并申请合作'}
          </CardDescription>

          {/* 登录模式切换 */}
          {mode !== 'reset' && (
            <div className="mt-4 inline-flex rounded-lg border border-border/50 bg-background/30 p-1">
              <button
                type="button"
                onClick={() => switchMode('password')}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                  mode === 'password' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                密码登录
              </button>
              <button
                type="button"
                onClick={() => switchMode('sms')}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                  mode === 'sms' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                验证码登录
              </button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {mode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">手机号</Label>
                <Input
                  id="phone"
                  placeholder="请输入注册时的手机号"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-background/50 border-border/50 focus:border-primary"
                />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">密码</Label>
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-xs text-primary hover:underline"
                  >
                    忘记密码？
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="请输入密码"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10 bg-background/50 border-border/50 focus:border-primary"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="显示/隐藏密码"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
              </div>
              <Button type="submit" className="w-full bg-gradient-brand text-primary-foreground glow-primary" size="lg" disabled={submitting}>
                {submitting ? '登录中...' : '登录'}
              </Button>
            </form>
          )}

          {mode === 'sms' && (
            <form onSubmit={handleSmsLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sms-phone">手机号</Label>
                <Input
                  id="sms-phone"
                  placeholder="请输入注册时的手机号"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-background/50 border-border/50 focus:border-primary"
                />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="sms-code">验证码</Label>
                <div className="flex gap-2">
                  <Input
                    id="sms-code"
                    placeholder="请输入6位验证码"
                    maxLength={6}
                    value={smsCode}
                    onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ''))}
                    className="bg-background/50 border-border/50 focus:border-primary"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="border-primary/30 hover:bg-primary/10 hover:text-primary shrink-0"
                    disabled={countdown > 0 || sendingCode}
                    onClick={handleSendCode}
                  >
                    {countdown > 0 ? `${countdown}s` : sendingCode ? '发送中...' : '获取验证码'}
                  </Button>
                </div>
                {errors.code && <p className="text-xs text-destructive">{errors.code}</p>}
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MessageSquare className="h-3 w-3" />
                  开发环境验证码请查看后端控制台输出
                </p>
              </div>
              <Button type="submit" className="w-full bg-gradient-brand text-primary-foreground glow-primary" size="lg" disabled={submitting}>
                {submitting ? '登录中...' : '验证码登录'}
              </Button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-phone">手机号</Label>
                <Input
                  id="reset-phone"
                  placeholder="请输入注册时的手机号"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-background/50 border-border/50 focus:border-primary"
                />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reset-code">验证码</Label>
                <div className="flex gap-2">
                  <Input
                    id="reset-code"
                    placeholder="请输入6位验证码"
                    maxLength={6}
                    value={smsCode}
                    onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ''))}
                    className="bg-background/50 border-border/50 focus:border-primary"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="border-primary/30 hover:bg-primary/10 hover:text-primary shrink-0"
                    disabled={countdown > 0 || sendingCode}
                    onClick={handleSendCode}
                  >
                    {countdown > 0 ? `${countdown}s` : sendingCode ? '发送中...' : '获取验证码'}
                  </Button>
                </div>
                {errors.code && <p className="text-xs text-destructive">{errors.code}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">新密码</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="请输入新密码（至少6位）"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="bg-background/50 border-border/50 focus:border-primary"
                />
                {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">确认新密码</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="请再次输入新密码"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-background/50 border-border/50 focus:border-primary"
                />
                {errors.confirm && <p className="text-xs text-destructive">{errors.confirm}</p>}
              </div>
              <Button type="submit" className="w-full bg-gradient-brand text-primary-foreground glow-primary" size="lg" disabled={submitting}>
                {submitting ? '重置中...' : '重置密码'}
              </Button>
              <button
                type="button"
                onClick={() => switchMode('password')}
                className="flex w-full items-center justify-center gap-1 text-sm text-muted-foreground hover:text-primary"
              >
                <ArrowLeft className="h-3 w-3" />
                返回登录
              </button>
            </form>
          )}

          {mode !== 'reset' && (
            <div className="mt-6 text-center text-sm text-muted-foreground">
              还没有账号？
              <Link to="/register" className="ml-1 text-gradient hover:underline">立即注册</Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
