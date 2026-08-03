import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks/use-document-title';
import {
  ClipboardCheck,
  ArrowLeft,
  Building2,
  Users,
  Briefcase,
  ShieldCheck,
  Upload,
  FileCheck2,
  X,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { PROJECT_TYPE_OPTIONS, type ProjectType } from '@/types';
import type { RegisterPayload } from '@/lib/api';
import { authApi } from '@/lib/api';
import { toast } from 'sonner';

interface FormState {
  phone: string;
  password: string;
  confirmPassword: string;
  companyName: string;
  creditCode: string;
  contactName: string;
  email: string;
  fullTimeCount: string;
  partTimeCount: string;
  experience: string;
  projectTypes: ProjectType[];
}

const initialState: FormState = {
  phone: '',
  password: '',
  confirmPassword: '',
  companyName: '',
  creditCode: '',
  contactName: '',
  email: '',
  fullTimeCount: '',
  partTimeCount: '',
  experience: '',
  projectTypes: [],
};

type FormErrors = Partial<Record<keyof FormState, string>>;

function validate(data: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!/^1[3-9]\d{9}$/.test(data.phone))
    errors.phone = '请输入正确的11位手机号';
  if (data.password.length < 6)
    errors.password = '密码至少6位字符';
  if (data.password !== data.confirmPassword)
    errors.confirmPassword = '两次输入的密码不一致';
  if (data.companyName.trim().length < 2)
    errors.companyName = '请输入企业全称';
  if (!/^[0-9A-Z]{18}$/.test(data.creditCode))
    errors.creditCode = '统一社会信用代码为18位字母或数字';
  if (data.contactName.trim().length < 2)
    errors.contactName = '请输入联系人姓名';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    errors.email = '请输入正确的邮箱地址';
  const ft = parseInt(data.fullTimeCount);
  if (isNaN(ft) || ft < 0)
    errors.fullTimeCount = '请输入有效的全职标注人数';
  const pt = parseInt(data.partTimeCount);
  if (isNaN(pt) || pt < 0)
    errors.partTimeCount = '请输入有效的兼职标注人数';
  if (data.experience.trim().length < 10)
    errors.experience = '请详细描述以往项目经验（至少10字）';
  if (data.projectTypes.length === 0)
    errors.projectTypes = '请至少选择1种意向项目类型';
  return errors;
}

function FieldError({ error }: { error?: string }) {
  if (!error) return null;
  return <p className="mt-1 text-xs text-destructive">{error}</p>;
}

export function Register() {
  useDocumentTitle('供应商注册');
  const navigate = useNavigate();
  const { register } = useAuth();
  const [data, setData] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // 文件上传状态
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [qualificationFile, setQualificationFile] = useState<File | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const licenseInputRef = useRef<HTMLInputElement>(null);
  const qualificationInputRef = useRef<HTMLInputElement>(null);

  const update = <K extends keyof FormState,>(
    key: K,
    value: FormState[K]
  ) => {
    setData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const toggleType = (type: ProjectType) => {
    const exists = data.projectTypes.includes(type);
    update(
      'projectTypes',
      exists
        ? data.projectTypes.filter((t) => t !== type)
        : [...data.projectTypes, type]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate(data);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error('请完善表单信息后再提交');
      return;
    }

    setSubmitting(true);
    const result = await register({
      phone: data.phone,
      password: data.password,
      companyName: data.companyName.trim(),
      creditCode: data.creditCode,
      contactName: data.contactName.trim(),
      email: data.email,
      fulltimeStaff: parseInt(data.fullTimeCount),
      parttimeStaff: parseInt(data.partTimeCount),
      projectExperience: data.experience.trim(),
      intendedTypes: data.projectTypes.join(','),
    } as RegisterPayload);

    if (result.success) {
      // 注册成功后上传文件（如果有）
      if (licenseFile || qualificationFile) {
        setUploadingFile(true);
        try {
          if (licenseFile) {
            await authApi.uploadFile(licenseFile, 'license');
          }
          if (qualificationFile) {
            await authApi.uploadFile(qualificationFile, 'qualification');
          }
          toast.success('注册成功，资质文件已上传');
        } catch {
          toast.warning('注册成功，但文件上传失败，请稍后在企业资料中补充上传');
        }
        setUploadingFile(false);
      } else {
        toast.success(result.message);
      }
      navigate('/dashboard');
    } else {
      toast.error(result.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="relative mx-auto max-w-3xl px-4 py-12">
      {/* 科技感背景 */}
      <div className="absolute inset-0 -z-10 bg-grid-tech" />
      <div className="absolute top-1/4 right-1/4 h-[400px] w-[400px] rounded-full bg-primary/6 blur-[80px]" />
      <div className="absolute bottom-1/4 left-1/4 h-[300px] w-[300px] rounded-full bg-violet-500/4 blur-[60px]" />

      <Button
        variant="ghost"
        size="sm"
        className="mb-6 text-primary"
        onClick={() => navigate('/')}
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        返回首页
      </Button>

      <Card className="glass-card glow-border">
        <CardHeader>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-2xl">
                供应商
                <span className="text-gradient">注册</span>
              </CardTitle>
              <CardDescription>
                完成注册后即可浏览项目并申请合作
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Account Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <h3 className="font-semibold">账号信息</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone">
                    手机号 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="phone"
                    placeholder="请输入11位手机号"
                    value={data.phone}
                    onChange={(e) => update('phone', e.target.value)}
                  />
                  <FieldError error={errors.phone} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">
                    登录密码 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="至少6位字符"
                    value={data.password}
                    onChange={(e) => update('password', e.target.value)}
                  />
                  <FieldError error={errors.password} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="confirmPassword">
                    确认密码 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="请再次输入密码"
                    value={data.confirmPassword}
                    onChange={(e) =>
                      update('confirmPassword', e.target.value)
                    }
                  />
                  <FieldError error={errors.confirmPassword} />
                </div>
              </div>
            </div>

            <Separator />

            {/* Company Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                <h3 className="font-semibold">企业信息</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="companyName">
                    企业全称 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="companyName"
                    placeholder="请输入营业执照上的企业全称"
                    value={data.companyName}
                    onChange={(e) => update('companyName', e.target.value)}
                  />
                  <FieldError error={errors.companyName} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="creditCode">
                    统一社会信用代码{' '}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="creditCode"
                    placeholder="18位字母或数字"
                    maxLength={18}
                    value={data.creditCode}
                    onChange={(e) =>
                      update('creditCode', e.target.value.toUpperCase())
                    }
                  />
                  <FieldError error={errors.creditCode} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactName">
                    联系人姓名 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="contactName"
                    placeholder="请输入联系人姓名"
                    value={data.contactName}
                    onChange={(e) => update('contactName', e.target.value)}
                  />
                  <FieldError error={errors.contactName} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="email">
                    邮箱 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="请输入企业邮箱"
                    value={data.email}
                    onChange={(e) => update('email', e.target.value)}
                  />
                  <FieldError error={errors.email} />
                </div>
              </div>
            </div>

            <Separator />

            {/* Team Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <h3 className="font-semibold">团队信息</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullTimeCount">
                    全职标注人数 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="fullTimeCount"
                    type="number"
                    min={0}
                    placeholder="请输入全职标注人员数量"
                    value={data.fullTimeCount}
                    onChange={(e) =>
                      update('fullTimeCount', e.target.value)
                    }
                  />
                  <FieldError error={errors.fullTimeCount} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="partTimeCount">
                    兼职标注人数 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="partTimeCount"
                    type="number"
                    min={0}
                    placeholder="请输入兼职标注人员数量"
                    value={data.partTimeCount}
                    onChange={(e) =>
                      update('partTimeCount', e.target.value)
                    }
                  />
                  <FieldError error={errors.partTimeCount} />
                </div>
              </div>
            </div>

            <Separator />

            {/* Experience & Intent */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                <h3 className="font-semibold">项目经验与意向</h3>
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience">
                  以往项目经验 <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="experience"
                  placeholder="请描述贵司以往参与的数据标注项目经验，包括项目类型、规模、完成情况等（至少10字）"
                  rows={4}
                  value={data.experience}
                  onChange={(e) => update('experience', e.target.value)}
                />
                <FieldError error={errors.experience} />
              </div>
              <div className="space-y-3">
                <Label>
                  意向项目类型 <span className="text-destructive">*</span>
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    （可多选）
                  </span>
                </Label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {PROJECT_TYPE_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      htmlFor={`type-${opt.value}`}
                      className="flex cursor-pointer items-center gap-2 rounded-md border p-2.5 text-sm transition-colors hover:bg-muted has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                    >
                      <Checkbox
                        id={`type-${opt.value}`}
                        checked={data.projectTypes.includes(opt.value)}
                        onCheckedChange={() => toggleType(opt.value)}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
                <FieldError error={errors.projectTypes} />
              </div>
            </div>

            <Separator />

            {/* File Upload */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-primary" />
                <h3 className="font-semibold">资质文件上传（选填）</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                上传营业执照和资质证明可加速审核通过，支持 JPG/PNG/PDF 格式，单个文件不超过 10MB
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {/* 营业执照 */}
                <div className="space-y-2">
                  <Label>营业执照</Label>
                  <input
                    ref={licenseInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf,.webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setLicenseFile(file);
                    }}
                  />
                  {licenseFile ? (
                    <div className="flex items-center justify-between rounded-md border border-primary/30 bg-primary/5 px-3 py-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileCheck2 className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate text-sm">{licenseFile.name}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => { setLicenseFile(null); if (licenseInputRef.current) licenseInputRef.current.value = ''; }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => licenseInputRef.current?.click()}
                      className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border/50 px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      <Upload className="h-4 w-4" />
                      点击上传
                    </button>
                  )}
                </div>

                {/* 资质证明 */}
                <div className="space-y-2">
                  <Label>资质证明</Label>
                  <input
                    ref={qualificationInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf,.webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setQualificationFile(file);
                    }}
                  />
                  {qualificationFile ? (
                    <div className="flex items-center justify-between rounded-md border border-primary/30 bg-primary/5 px-3 py-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileCheck2 className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate text-sm">{qualificationFile.name}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => { setQualificationFile(null); if (qualificationInputRef.current) qualificationInputRef.current.value = ''; }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => qualificationInputRef.current?.click()}
                      className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border/50 px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      <Upload className="h-4 w-4" />
                      点击上传
                    </button>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Submit */}
            <div className="space-y-4">
              <Button
                type="submit"
                className="w-full bg-gradient-brand text-primary-foreground glow-primary"
                size="lg"
                disabled={submitting || uploadingFile}
              >
                {submitting ? (uploadingFile ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    上传文件中...
                  </>
                ) : '提交中...') : '提交注册'}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                提交注册即表示您同意我们的服务条款，我们将在3个工作日内完成资质审核
              </p>
              <div className="text-center text-sm text-muted-foreground">
                已有账号？
                <Link
                  to="/login"
                  className="ml-1 text-gradient hover:underline"
                >
                  直接登录
                </Link>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
