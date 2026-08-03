import {
  Building2,
  UserRound,
  Mail,
  Phone,
  Users,
  Briefcase,
  Tag,
  Calendar,
  Hash,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/context/AuthContext';
import { PROJECT_TYPE_LABELS, type ProjectType } from '@/types';
import { useDocumentTitle } from '@/hooks/use-document-title';

export function Profile() {
  useDocumentTitle('企业资料');
  const { user } = useAuth();

  if (!user) return null;

  const statusConfig = {
    pending: { label: '审核中', variant: 'secondary' as const },
    approved: { label: '已认证', variant: 'default' as const },
    rejected: { label: '未通过', variant: 'destructive' as const },
    under_review: { label: '审核中', variant: 'secondary' as const },
  };
  const status = statusConfig[user.status as keyof typeof statusConfig] || statusConfig.pending;

  const basicInfo = [
    { icon: Phone, label: '手机号', value: user.phone },
    { icon: Building2, label: '企业全称', value: user.companyName },
    {
      icon: Hash,
      label: '统一社会信用代码',
      value: user.creditCode,
    },
    { icon: UserRound, label: '联系人姓名', value: user.contactName },
    { icon: Mail, label: '邮箱', value: user.email },
  ];

  // 拆分意向类型字符串
  const intendedTypes = user.intendedTypes
    .split(',')
    .filter(Boolean) as ProjectType[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">企业资料</h1>
        <p className="mt-1 text-muted-foreground">
          查看您的企业注册信息
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>企业信息</CardTitle>
          <Badge variant={status.variant}>{status.label}</Badge>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {basicInfo.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </div>
                <p className="font-medium">{item.value}</p>
              </div>
            ))}
          </div>

          <Separator className="my-6" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                全职标注人数
              </div>
              <p className="font-medium">{user.fulltimeStaff} 人</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                兼职标注人数
              </div>
              <p className="font-medium">{user.parttimeStaff} 人</p>
            </div>
          </div>

          <Separator className="my-6" />

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Briefcase className="h-4 w-4" />
              以往项目经验
            </div>
            <p className="rounded-md bg-muted/50 p-3 text-sm leading-relaxed">
              {user.projectExperience}
            </p>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Tag className="h-4 w-4" />
              意向项目类型
            </div>
            <div className="flex flex-wrap gap-2">
              {intendedTypes.map((type) => (
                <Badge key={type} variant="secondary">
                  {PROJECT_TYPE_LABELS[type]}
                </Badge>
              ))}
            </div>
          </div>

          <Separator className="my-6" />

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            注册时间：{user.createdAt}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
