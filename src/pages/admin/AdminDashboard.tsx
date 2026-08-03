import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks/use-document-title';
import {
  Users,
  FolderOpen,
  FileText,
  CheckCircle2,
  XCircle,
  Plus,
  Pencil,
  Power,
  Loader2,
  BarChart3,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function getAdminToken() {
  return localStorage.getItem('xzb_admin_token');
}

function adminFetch(path: string, options?: RequestInit) {
  const token = getAdminToken();
  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options?.headers as Record<string, string>),
    },
  }).then((res) => res.json());
}

// 项目类型选项
const PROJECT_TYPES = [
  { value: 'image', label: '图像标注' },
  { value: 'text', label: '文本标注' },
  { value: 'voice', label: '语音标注' },
  { value: 'video', label: '视频标注' },
  { value: '3d', label: '3D点云标注' },
  { value: 'rlhf', label: '大模型RLHF' },
  { value: 'collection', label: '数据采集' },
  { value: 'other', label: '其他' },
];

const PROJECT_STATUSES = [
  { value: 'RECRUITING', label: '招募中' },
  { value: 'IN_PROGRESS', label: '进行中' },
  { value: 'COMPLETED', label: '已结束' },
  { value: 'PAUSED', label: '已暂停' },
];

const STATUS_LABELS: Record<string, string> = {
  RECRUITING: '招募中',
  IN_PROGRESS: '进行中',
  COMPLETED: '已结束',
  PAUSED: '已暂停',
};

const STATUS_STYLES: Record<string, string> = {
  RECRUITING: 'bg-cyan-500/15 text-cyan-400',
  IN_PROGRESS: 'bg-blue-500/15 text-blue-400',
  COMPLETED: 'bg-muted text-muted-foreground',
  PAUSED: 'bg-orange-500/15 text-orange-400',
};

interface ProjectItem {
  id: string;
  title: string;
  type: string;
  description: string;
  requirements: string;
  scale: string;
  duration: string;
  teamSize: string;
  settlement: string;
  deadline: string;
  status: string;
  priority: number;
  createdAt: string;
}

interface ProjectForm {
  title: string;
  type: string;
  description: string;
  requirements: string;
  scale: string;
  duration: string;
  teamSize: string;
  settlement: string;
  deadline: string;
  status: string;
  priority: number;
}

const EMPTY_FORM: ProjectForm = {
  title: '',
  type: 'image',
  description: '',
  requirements: '',
  scale: '',
  duration: '',
  teamSize: '',
  settlement: '',
  deadline: '',
  status: 'RECRUITING',
  priority: 0,
};

export function AdminDashboard() {
  useDocumentTitle('管理后台');
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalSuppliers: 0, approvedSuppliers: 0, totalProjects: 0,
    recruitingProjects: 0, totalApplications: 0, pendingApplications: 0,
  });
  const [suppliers, setSuppliers] = useState<Record<string, unknown>[]>([]);
  const [applications, setApplications] = useState<Record<string, unknown>[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // 图表数据
  const [chartData, setChartData] = useState<{
    supplierByStatus: { name: string; value: number }[];
    projectsByType: { name: string; value: number }[];
    applicationsByStatus: { name: string; value: number }[];
    dailyApplications: { date: string; total: number; approved: number; rejected: number }[];
  } | null>(null);

  // 项目发布/编辑 Dialog
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [form, setForm] = useState<ProjectForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!getAdminToken()) {
      navigate('/admin/login');
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, suppliersRes, appsRes, projectsRes, chartRes] = await Promise.all([
        adminFetch('/admin/stats'),
        adminFetch('/admin/suppliers'),
        adminFetch('/admin/applications'),
        adminFetch('/projects'),
        adminFetch('/admin/chart-data'),
      ]);
      if (statsRes.success) setStats(statsRes.data);
      if (suppliersRes.success) setSuppliers(suppliersRes.data);
      if (appsRes.success) setApplications(appsRes.data);
      if (projectsRes.success) setProjects(projectsRes.data);
      if (chartRes.success) setChartData(chartRes.data);
    } catch {
      toast.error('数据加载失败');
    }
    setLoading(false);
  };

  // 供应商审核
  const handleReviewSupplier = async (id: string, status: string, rejectReason?: string) => {
    try {
      const res = await adminFetch(`/admin/suppliers/${id}/review`, {
        method: 'PUT',
        body: JSON.stringify({ status, rejectReason }),
      });
      if (res.success) {
        toast.success('审核操作成功');
        loadData();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error('操作失败');
    }
  };

  // 申请审批
  const handleReviewApplication = async (id: string, status: string) => {
    try {
      const res = await adminFetch(`/admin/applications/${id}/review`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      if (res.success) {
        toast.success('审批操作成功');
        loadData();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error('操作失败');
    }
  };

  // 打开新建项目 Dialog
  const handleNewProject = () => {
    setEditingProject(null);
    setForm(EMPTY_FORM);
    setProjectDialogOpen(true);
  };

  // 打开编辑项目 Dialog
  const handleEditProject = (project: ProjectItem) => {
    setEditingProject(project);
    setForm({
      title: project.title,
      type: project.type,
      description: project.description,
      requirements: project.requirements,
      scale: project.scale,
      duration: project.duration,
      teamSize: project.teamSize,
      settlement: project.settlement,
      deadline: project.deadline,
      status: project.status,
      priority: project.priority,
    });
    setProjectDialogOpen(true);
  };

  // 提交项目表单（新建或编辑）
  const handleProjectSubmit = async () => {
    if (!form.title || !form.type || !form.description || !form.requirements || !form.scale || !form.duration) {
      toast.error('请填写所有必填字段');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        priority: Number(form.priority) || 0,
      };
      const res = editingProject
        ? await adminFetch(`/admin/projects/${editingProject.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await adminFetch('/admin/projects', {
            method: 'POST',
            body: JSON.stringify(payload),
          });

      if (res.success) {
        toast.success(editingProject ? '项目更新成功' : '项目发布成功');
        setProjectDialogOpen(false);
        loadData();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error('操作失败');
    }
    setSubmitting(false);
  };

  // 切换项目状态（上架/下架）
  const handleToggleProjectStatus = async (project: ProjectItem) => {
    const newStatus = project.status === 'PAUSED' ? 'RECRUITING' : 'PAUSED';
    try {
      const res = await adminFetch(`/admin/projects/${project.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.success) {
        toast.success(newStatus === 'RECRUITING' ? '项目已上架' : '项目已暂停');
        loadData();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error('操作失败');
    }
  };

  const filteredSuppliers = suppliers.filter((s) =>
    String(s.companyName || '').includes(search) ||
    String(s.contactName || '').includes(search) ||
    String(s.phone || '').includes(search)
  );

  const supplierStatusConfig: Record<string, { label: string; variant: 'secondary' | 'default' | 'destructive'; color: string }> = {
    PENDING: { label: '待审核', variant: 'secondary', color: 'text-orange-600' },
    UNDER_REVIEW: { label: '审核中', variant: 'secondary', color: 'text-blue-600' },
    APPROVED: { label: '已通过', variant: 'default', color: 'text-green-600' },
    REJECTED: { label: '未通过', variant: 'destructive', color: 'text-red-600' },
  };

  const appStatusConfig: Record<string, { label: string; color: string }> = {
    PENDING: { label: '待审核', color: 'bg-orange-100 text-orange-700' },
    UNDER_REVIEW: { label: '审核中', color: 'bg-blue-100 text-blue-700' },
    APPROVED: { label: '已通过', color: 'bg-green-100 text-green-700' },
    REJECTED: { label: '未通过', color: 'bg-red-100 text-red-700' },
  };

  const updateForm = (key: keyof ProjectForm, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-3 text-muted-foreground">加载中...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            管理<span className="text-gradient">后台</span>
          </h1>
          <p className="mt-1 text-muted-foreground">浔众标平台管理面板</p>
        </div>
        <Button variant="outline" className="border-primary/30" onClick={() => { localStorage.removeItem('xzb_admin_token'); navigate('/admin/login'); }}>
          退出登录
        </Button>
      </div>

      {/* Stats Cards - 玻璃拟态 */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: Users, label: '注册供应商', value: stats.totalSuppliers, sub: `${stats.approvedSuppliers} 已通过` },
          { icon: FolderOpen, label: '标注项目', value: stats.totalProjects, sub: `${stats.recruitingProjects} 招募中` },
          { icon: FileText, label: '合作申请', value: stats.totalApplications, sub: `${stats.pendingApplications} 待审批` },
        ].map((item) => (
          <Card key={item.label} className="glass-card hover:glow-border transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{item.value}</div>
                  <div className="text-xs text-muted-foreground">{item.label} · {item.sub}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 数据看板图表 */}
      {chartData && (
        <div className="mb-8 grid gap-4 lg:grid-cols-2">
          {/* 申请趋势 */}
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">近7天申请趋势</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData.dailyApplications}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="total" stroke="#06b6d4" name="总申请" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="approved" stroke="#10b981" name="已通过" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* 项目类型分布 */}
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center gap-2">
                <FolderOpen className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">项目类型分布</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={chartData.projectsByType}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    label={({ name, value }: { name?: string; value?: number }) => `${name}: ${value}`}
                    labelLine={false}
                    fontSize={11}
                  >
                    {chartData.projectsByType.map((_, i) => (
                      <Cell key={i} fill={['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#6366f1'][i % 8]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* 供应商状态分布 */}
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">供应商审核状态</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData.supplierByStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="value" fill="#06b6d4" radius={[4, 4, 0, 0]} name="数量" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* 申请状态分布 */}
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">申请审批状态</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={chartData.applicationsByStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    label={({ name, value }: { name?: string; value?: number }) => `${name}: ${value}`}
                    labelLine={false}
                    fontSize={11}
                  >
                    {chartData.applicationsByStatus.map((_, i) => (
                      <Cell key={i} fill={['#f59e0b', '#3b82f6', '#10b981', '#ef4444'][i % 4]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="projects" className="space-y-6">
        <TabsList>
          <TabsTrigger value="projects">项目管理</TabsTrigger>
          <TabsTrigger value="suppliers">供应商管理</TabsTrigger>
          <TabsTrigger value="applications">申请审批</TabsTrigger>
        </TabsList>

        {/* ===== Projects Tab ===== */}
        <TabsContent value="projects" className="space-y-4">
          <div className="flex justify-end">
            <Button className="bg-gradient-brand text-primary-foreground glow-primary" onClick={handleNewProject}>
              <Plus className="mr-1 h-4 w-4" />
              发布新项目
            </Button>
          </div>

          {projects.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">暂无项目数据</div>
          ) : (
            <div className="space-y-3">
              {projects.map((project) => {
                const typeLabel = PROJECT_TYPES.find((t) => t.value === project.type)?.label || project.type;
                return (
                  <Card key={project.id} className="glass-card hover:glow-border transition-all duration-300">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-lg font-semibold">{project.title}</span>
                            <Badge variant="outline" className="border-primary/20">{typeLabel}</Badge>
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[project.status] || ''}`}>
                              {STATUS_LABELS[project.status] || project.status}
                            </span>
                            <span className="text-xs text-muted-foreground">优先级: {project.priority}</span>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span>规模: {project.scale}</span>
                            <span>周期: {project.duration}</span>
                            <span>团队: {project.teamSize}</span>
                            <span>结算: {project.settlement}</span>
                            <span>截止: {project.deadline}</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <Button size="sm" variant="outline" className="border-primary/30 hover:bg-primary/10 hover:text-primary" onClick={() => handleEditProject(project)}>
                            <Pencil className="mr-1 h-3.5 w-3.5" />
                            编辑
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className={project.status === 'PAUSED' ? 'border-cyan-500/30 text-cyan-400' : 'border-orange-500/30 text-orange-400'}
                            onClick={() => handleToggleProjectStatus(project)}
                          >
                            <Power className="mr-1 h-3.5 w-3.5" />
                            {project.status === 'PAUSED' ? '上架' : '暂停'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ===== Suppliers Tab ===== */}
        <TabsContent value="suppliers" className="space-y-4">
          <Input
            placeholder="搜索供应商（企业名/联系人/手机号）"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-background/50 border-border/50"
          />

          {filteredSuppliers.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">暂无供应商数据</div>
          ) : (
            <div className="space-y-3">
              {filteredSuppliers.map((s) => {
                const sc = supplierStatusConfig[s.status as string] || supplierStatusConfig.PENDING;
                return (
                  <Card key={s.id as string} className="glass-card">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-semibold">{s.companyName as string}</span>
                            <Badge variant={sc.variant}>{sc.label}</Badge>
                          </div>
                          <div className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                            <div>联系人：{s.contactName as string}</div>
                            <div>手机号：{s.phone as string}</div>
                            <div>邮箱：{s.email as string}</div>
                            <div>信用代码：{s.creditCode as string}</div>
                            <div>全职人数：{s.fulltimeStaff as number}</div>
                            <div>兼职人数：{s.parttimeStaff as number}</div>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            项目经验：{String(s.projectExperience || '').substring(0, 80)}...
                          </div>
                          <div className="text-sm text-muted-foreground">
                            意向类型：{s.intendedTypes as string}
                          </div>
                        </div>
                        {s.status === 'PENDING' && (
                          <div className="flex gap-2">
                            <Button size="sm" className="bg-gradient-brand text-primary-foreground" onClick={() => handleReviewSupplier(s.id as string, 'APPROVED')}>
                              <CheckCircle2 className="mr-1 h-4 w-4" /> 通过
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleReviewSupplier(s.id as string, 'REJECTED', '资质不符合要求')}>
                              <XCircle className="mr-1 h-4 w-4" /> 拒绝
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ===== Applications Tab ===== */}
        <TabsContent value="applications" className="space-y-3">
          {applications.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">暂无申请数据</div>
          ) : (
            applications.map((app) => {
              const ac = appStatusConfig[app.status as string] || appStatusConfig.PENDING;
              return (
                <Card key={app.id as string} className="glass-card">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{(app.supplier as Record<string, string>)?.companyName}</span>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ac.color}`}>
                            {ac.label}
                          </span>
                        </div>
                        <div className="text-sm">
                          申请项目：<span className="font-medium">{(app.project as Record<string, string>)?.title}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          附言：{(app.message as string) || '无'}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(app.createdAt as string).toLocaleString()}
                        </div>
                      </div>
                      {app.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-gradient-brand text-primary-foreground" onClick={() => handleReviewApplication(app.id as string, 'APPROVED')}>
                            <CheckCircle2 className="mr-1 h-4 w-4" /> 通过
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleReviewApplication(app.id as string, 'REJECTED')}>
                            <XCircle className="mr-1 h-4 w-4" /> 拒绝
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>

      {/* ===== Project Create/Edit Dialog ===== */}
      <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
        <DialogContent className="glass-card glow-border max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-gradient">
              {editingProject ? '编辑项目' : '发布新项目'}
            </DialogTitle>
            <DialogDescription>
              {editingProject ? '修改项目信息' : '填写项目信息，发布后将展示在项目大厅'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>项目标题 *</Label>
              <Input
                value={form.title}
                onChange={(e) => updateForm('title', e.target.value)}
                placeholder="如：自动驾驶图像标注项目"
                className="bg-background/50 border-border/50"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>项目类型 *</Label>
                <Select value={form.type} onValueChange={(v) => updateForm('type', v)}>
                  <SelectTrigger className="bg-background/50 border-border/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>项目状态</Label>
                <Select value={form.status} onValueChange={(v) => updateForm('status', v)}>
                  <SelectTrigger className="bg-background/50 border-border/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>项目描述 *</Label>
              <Textarea
                value={form.description}
                onChange={(e) => updateForm('description', e.target.value)}
                placeholder="详细描述项目内容、目标和要求..."
                rows={3}
                className="bg-background/50 border-border/50"
              />
            </div>

            <div className="space-y-2">
              <Label>标注要求 *</Label>
              <Textarea
                value={form.requirements}
                onChange={(e) => updateForm('requirements', e.target.value)}
                placeholder="多项要求用逗号分隔，如：车辆框选标注,行人框选标注,车道线分割"
                rows={2}
                className="bg-background/50 border-border/50"
              />
              <p className="text-xs text-muted-foreground">多个要求用英文逗号分隔</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>数据规模 *</Label>
                <Input
                  value={form.scale}
                  onChange={(e) => updateForm('scale', e.target.value)}
                  placeholder="如：50万张图片"
                  className="bg-background/50 border-border/50"
                />
              </div>
              <div className="space-y-2">
                <Label>项目周期 *</Label>
                <Input
                  value={form.duration}
                  onChange={(e) => updateForm('duration', e.target.value)}
                  placeholder="如：3个月"
                  className="bg-background/50 border-border/50"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>团队规模要求</Label>
                <Input
                  value={form.teamSize}
                  onChange={(e) => updateForm('teamSize', e.target.value)}
                  placeholder="如：20-30人"
                  className="bg-background/50 border-border/50"
                />
              </div>
              <div className="space-y-2">
                <Label>结算方式</Label>
                <Input
                  value={form.settlement}
                  onChange={(e) => updateForm('settlement', e.target.value)}
                  placeholder="如：按量计价"
                  className="bg-background/50 border-border/50"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>报名截止日期</Label>
                <Input
                  value={form.deadline}
                  onChange={(e) => updateForm('deadline', e.target.value)}
                  placeholder="如：2026-08-30"
                  className="bg-background/50 border-border/50"
                />
              </div>
              <div className="space-y-2">
                <Label>优先级（数字越大越靠前）</Label>
                <Input
                  type="number"
                  value={form.priority}
                  onChange={(e) => updateForm('priority', e.target.value)}
                  placeholder="0"
                  className="bg-background/50 border-border/50"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" className="border-primary/30" onClick={() => setProjectDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleProjectSubmit} disabled={submitting} className="bg-gradient-brand text-primary-foreground glow-primary">
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              {submitting ? '提交中...' : editingProject ? '保存修改' : '发布项目'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
