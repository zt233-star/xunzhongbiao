import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks/use-document-title';
import {
  FileText,
  Send,
  Clock,
  CheckCircle2,
  ArrowRight,
  Users,
  AlertCircle,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { projectsApi } from '@/lib/api';
import type { AnnotationProject } from '@/types';
import {
  PROJECT_TYPE_LABELS,
  APPLICATION_STATUS_LABELS,
} from '@/types';

export function DashboardHome() {
  useDocumentTitle('工作台');
  const { user, applications } = useAuth();
  const [recommended, setRecommended] = useState<AnnotationProject[]>([]);

  // 从 API 获取推荐项目
  useEffect(() => {
    if (!user) return;
    projectsApi
      .list({ status: 'recruiting' })
      .then((data) => {
        // 按意向类型筛选
        const intendedTypes = user.intendedTypes.split(',');
        const matched = data.filter((p) => intendedTypes.includes(p.type));
        setRecommended(matched.slice(0, 3));
      })
      .catch(() => {
        // 静默失败
      });
  }, [user]);

  if (!user) return null;

  const myApps = applications;

  const stats = [
    {
      icon: Send,
      label: '已申请项目',
      value: myApps.length,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
    },
    {
      icon: Clock,
      label: '待审核',
      value: myApps.filter((a) => a.status === 'pending').length,
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
    },
    {
      icon: CheckCircle2,
      label: '已通过',
      value: myApps.filter((a) => a.status === 'accepted').length,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
    {
      icon: Users,
      label: '团队总人数',
      value: user.fulltimeStaff + user.parttimeStaff,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10',
    },
  ];

  const statusConfig = {
    pending: {
      label: '审核中',
      variant: 'secondary' as const,
      icon: Clock,
      color: 'text-orange-400',
      desc: '您的注册信息正在审核中，请耐心等待',
    },
    approved: {
      label: '已认证',
      variant: 'default' as const,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      desc: '您的企业资质已通过审核，可以申请项目',
    },
    rejected: {
      label: '未通过',
      variant: 'destructive' as const,
      icon: AlertCircle,
      color: 'text-red-400',
      desc: '您的企业资质审核未通过，请联系客服了解详情',
    },
  };
  const status = statusConfig[user.status as keyof typeof statusConfig];
  const StatusIcon = status.icon;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">
          欢迎回来，
          <span className="text-gradient">{user.contactName}</span>
        </h1>
        <p className="mt-1 text-muted-foreground">{user.companyName}</p>
      </div>

      {/* Verification Status - 玻璃拟态 */}
      <Card className="glass-card glow-border">
        <CardContent className="flex items-center justify-between pt-6">
          <div className="flex items-center gap-3">
            <StatusIcon className={`h-8 w-8 ${status.color}`} />
            <div>
              <p className="font-semibold">企业认证状态</p>
              <p className="text-sm text-muted-foreground">{status.desc}</p>
            </div>
          </div>
          <Badge variant={status.variant}>{status.label}</Badge>
        </CardContent>
      </Card>

      {/* Stats - 玻璃拟态发光卡片 */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="glass-card hover:glow-border transition-all duration-300">
            <CardContent className="pt-6">
              <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${stat.bg}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-sm text-muted-foreground">
                {stat.label}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recommended Projects */}
      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-gradient">推荐项目</CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <Link to="/projects">
              查看全部
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recommended.length > 0 ? (
            <div className="space-y-3">
              {recommended.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between rounded-lg glass-card p-3 hover:glow-border transition-all duration-300"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/projects/${project.id}`}
                      className="font-medium hover:text-primary"
                    >
                      {project.title}
                    </Link>
                    <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                      <Badge variant="outline" className="border-primary/20">
                        {PROJECT_TYPE_LABELS[project.type]}
                      </Badge>
                      <span>{project.scale}</span>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" asChild className="shrink-0 border-primary/30 hover:bg-primary/10 hover:text-primary">
                    <Link to={`/projects/${project.id}`}>查看</Link>
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-sm text-muted-foreground">
              暂无匹配您意向类型的在招项目
            </p>
          )}
        </CardContent>
      </Card>

      {/* Recent Applications */}
      <Card className="glass-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-gradient-alt">最近申请</CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <Link to="/dashboard/applications">
              全部申请
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {myApps.length > 0 ? (
            <div className="space-y-3">
              {myApps.slice(0, 3).map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between rounded-lg glass-card p-3 hover:glow-border transition-all duration-300"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {app.project?.title || '未知项目'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      申请时间：{app.createdAt}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {APPLICATION_STATUS_LABELS[app.status as keyof typeof APPLICATION_STATUS_LABELS]}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <FileText className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">暂无申请记录</p>
              <Button size="sm" className="mt-3 bg-gradient-brand text-primary-foreground" asChild>
                <Link to="/projects">浏览项目大厅</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
