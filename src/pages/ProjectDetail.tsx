import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useDocumentTitle } from '@/hooks/use-document-title';
import {
  ArrowLeft,
  Users,
  Clock,
  Calendar,
  FileStack,
  Wallet,
  CheckCircle2,
  Tag,
  AlertCircle,
  Send,
  Building2,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { projectsApi } from '@/lib/api';
import type { AnnotationProject } from '@/types';
import { PROJECT_TYPE_LABELS, PROJECT_STATUS_LABELS } from '@/types';
import { toast } from 'sonner';

const statusStyles: Record<string, string> = {
  recruiting:
    'bg-cyan-500/15 text-cyan-400',
  ongoing:
    'bg-blue-500/15 text-blue-400',
  closed: 'bg-muted text-muted-foreground',
};

export function ProjectDetail() {
  useDocumentTitle('项目详情');
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, applyProject, hasApplied } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [project, setProject] = useState<AnnotationProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 从 API 获取项目详情
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    projectsApi
      .detail(id)
      .then((data) => {
        if (!cancelled) {
          setProject(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || '加载项目失败');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Loading 状态
  if (loading) {
    return (
      <div className="relative mx-auto max-w-5xl px-4 py-8">
        <div className="absolute inset-0 -z-10 bg-grid-tech" />
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">正在加载项目详情...</p>
        </div>
      </div>
    );
  }

  // Error 或项目不存在
  if (error || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-bold">项目不存在</h1>
        <p className="mt-2 text-muted-foreground">
          {error || '该项目可能已下架或链接有误'}
        </p>
        <Button className="mt-6 bg-gradient-brand text-primary-foreground" onClick={() => navigate('/projects')}>
          返回项目大厅
        </Button>
      </div>
    );
  }

  const applied = hasApplied(project.id);

  const handleApply = () => {
    if (!user) {
      toast.info('请先登录后再申请');
      navigate('/login', {
        state: { from: `/projects/${project.id}` },
      });
      return;
    }
    if (user.status !== 'approved') {
      toast.warning('您的企业资质尚未通过审核，暂无法申请项目');
      return;
    }
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const result = await applyProject(
      project.id,
      message ||
        '我方团队具备该项目所需的标注能力和经验，期待与贵司合作。'
    );
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(false);
      setMessage('');
      navigate('/dashboard/applications');
    } else {
      toast.error(result.message);
    }
    setSubmitting(false);
  };

  const infoItems = [
    { icon: FileStack, label: '项目规模', value: project.scale },
    { icon: Clock, label: '项目周期', value: project.duration },
    { icon: Users, label: '所需团队', value: project.teamSize },
    { icon: Wallet, label: '结算方式', value: project.settlement },
    { icon: Calendar, label: '报名截止', value: project.deadline },
  ];

  return (
    <div className="relative mx-auto max-w-5xl px-4 py-8">
      {/* 背景 */}
      <div className="absolute inset-0 -z-10 bg-grid-tech" />
      <div className="absolute top-0 right-1/4 h-[300px] w-[400px] rounded-full bg-primary/5 blur-[80px]" />

      <Button
        variant="ghost"
        size="sm"
        className="mb-6 text-primary"
        onClick={() => navigate('/projects')}
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        返回项目大厅
      </Button>

      {/* Header */}
      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
            {PROJECT_TYPE_LABELS[project.type]}
          </Badge>
          <span
            className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyles[project.status]}`}
          >
            {PROJECT_STATUS_LABELS[project.status]}
          </span>
        </div>
        <h1 className="text-3xl font-bold">
          {project.title}
        </h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          {project.description}
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {/* Main Content */}
        <div className="space-y-6 md:col-span-2">
          {/* Requirements */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                标注要求
              </CardTitle>
            </CardHeader>
            <CardContent>
              {project.requirements.length > 0 ? (
                <ul className="space-y-3">
                  {project.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">暂无特殊要求</p>
              )}
            </CardContent>
          </Card>

          {/* Tags */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-primary" />
                项目标签
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="border-primary/20">
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Info Card */}
          <Card className="glass-card glow-border">
            <CardHeader>
              <CardTitle className="text-gradient">项目信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {infoItems.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <item.icon className="h-4 w-4 text-primary" />
                    {item.label}
                  </div>
                  <span className="text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Apply Card */}
          <Card className="glass-card">
            <CardContent className="space-y-3 pt-6">
              {project.status === 'recruiting' && !applied && (
                <>
                  <Button
                    className="w-full bg-gradient-brand text-primary-foreground glow-primary"
                    size="lg"
                    onClick={handleApply}
                  >
                    <Send className="mr-2 h-4 w-4" />
                    申请合作
                  </Button>
                  {!user && (
                    <p className="text-center text-xs text-muted-foreground">
                      需要先
                      <Link to="/login" className="text-gradient hover:underline">
                        {' '}
                        登录{' '}
                      </Link>
                      或
                      <Link
                        to="/register"
                        className="text-gradient hover:underline"
                      >
                        {' '}
                        注册{' '}
                      </Link>
                      后才能申请
                    </p>
                  )}
                  {user && user.status !== 'approved' && (
                    <p className="flex items-start gap-1.5 rounded-md glass-card p-2 text-xs text-muted-foreground">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      您的企业资质尚未通过审核，审核通过后可申请项目
                    </p>
                  )}
                </>
              )}
              {project.status === 'recruiting' && applied && (
                <Button
                  className="w-full border-primary/20"
                  size="lg"
                  variant="outline"
                  disabled
                >
                  <CheckCircle2 className="mr-2 h-4 w-4 text-primary" />
                  已申请，等待审核
                </Button>
              )}
              {project.status !== 'recruiting' && (
                <Button
                  className="w-full border-border/30"
                  size="lg"
                  variant="outline"
                  disabled
                >
                  项目{PROJECT_STATUS_LABELS[project.status]}，暂不接受申请
                </Button>
              )}
              {user && (
                <div className="flex items-center gap-2 rounded-md glass-card p-2 text-xs text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                  当前账号：{user.companyName}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Apply Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="glass-card glow-border">
          <DialogHeader>
            <DialogTitle className="text-gradient">申请合作</DialogTitle>
            <DialogDescription>
              申请项目：{project.title}
              <br />
              请填写您的合作意向说明，我们将根据您提供的信息进行审核。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-sm font-medium">合作意向说明（选填）</label>
            <Textarea
              placeholder="介绍您团队的相关经验、优势和能力..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="bg-background/50 border-border/50 focus:border-primary"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" className="border-primary/30" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={submitting} className="bg-gradient-brand text-primary-foreground glow-primary">
              {submitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              {submitting ? '提交中...' : '提交申请'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
