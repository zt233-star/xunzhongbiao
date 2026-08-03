import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks/use-document-title';
import {
  ArrowRight,
  FolderOpen,
  Building2,
  Layers,
  Percent,
  PackageCheck,
  FileCheck2,
  Wallet,
  Headphones,
  UserPlus,
  Search,
  Send,
  Rocket,
  Shield,
  Cpu,
  Target,
  TrendingUp,
  Database,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProjectCard } from '@/components/shared/ProjectCard';
import { projectsApi } from '@/lib/api';
import type { AnnotationProject } from '@/types';

const stats = [
  { icon: FolderOpen, label: '在招项目', value: '12+' },
  { icon: Building2, label: '合作供应商', value: '200+' },
  { icon: Layers, label: '累计标注量', value: '5000万+' },
  { icon: Percent, label: '项目完成率', value: '98.5%' },
];

const advantages = [
  {
    icon: PackageCheck,
    title: '项目充足稳定',
    description:
      '覆盖图像、文本、语音、视频、3D点云、大模型RLHF等多类型标注项目，常年有稳定的项目供给。',
  },
  {
    icon: FileCheck2,
    title: '流程规范透明',
    description:
      '从注册认证到项目申请、进度跟踪、结算交付，全流程线上化、标准化，每个环节清晰可见。',
  },
  {
    icon: Wallet,
    title: '结算及时可靠',
    description:
      '按约定周期准时结算，支持按量计价、按条计价等多种结算方式，资金安全有保障。',
  },
  {
    icon: Headphones,
    title: '专业团队支持',
    description:
      '专属项目经理对接，提供标注规范培训、工具使用指导、质量管控等全流程专业支持。',
  },
];

const ruxunAdvantages = [
  {
    icon: Database,
    title: '深厚行业积累',
    description:
      '深耕数据标注领域多年，服务头部AI企业，累计交付超5000万条标注数据，具备丰富的项目运营与管理经验。',
  },
  {
    icon: Cpu,
    title: '技术驱动标注',
    description:
      '自研标注工具与质检系统，AI辅助预标注提升效率，人机协同保障质量，持续迭代工具链降低标注成本。',
  },
  {
    icon: Target,
    title: '全品类标注能力',
    description:
      '覆盖图像分类/检测/分割、文本NER/情感分析、语音ASR/TTS、视频动作标注、3D点云、RLHF对齐等全品类标注需求。',
  },
  {
    icon: Shield,
    title: '严苛质量管控',
    description:
      '三级质检体系（标注员自检→质检员抽检→项目经理终检），平均标注准确率99%以上，不合格数据零容忍。',
  },
  {
    icon: TrendingUp,
    title: '大规模交付保障',
    description:
      '200+认证供应商、数万名标注人员储备，月产能超千万条，弹性扩缩容应对紧急项目，按时交付率98.5%。',
  },
  {
    icon: Globe,
    title: '完善生态体系',
    description:
      '浔众标平台连接需求方与供应商，全流程线上管理、数据安全加密、合规审计追踪，构建标注行业良性生态。',
  },
];

const steps = [
  {
    icon: UserPlus,
    title: '注册认证',
    description: '填写企业信息完成注册，提交后等待资质审核',
  },
  {
    icon: Search,
    title: '浏览项目',
    description: '在项目大厅查看所有在招项目，了解项目详情',
  },
  {
    icon: Send,
    title: '申请合作',
    description: '选择意向项目提交合作申请，附上团队优势说明',
  },
  {
    icon: Rocket,
    title: '开始标注',
    description: '审核通过后对接项目经理，正式开始标注工作',
  },
];

export function Home() {
  useDocumentTitle();
  const [recruitingProjects, setRecruitingProjects] = useState<AnnotationProject[]>([]);

  useEffect(() => {
    projectsApi
      .list({ status: 'recruiting' })
      .then((data) => setRecruitingProjects(data.slice(0, 4)))
      .catch(() => {
        // 静默失败，首页不阻塞用户
      });
  }, []);

  return (
    <div>
      {/* Hero - 科技感深空背景 */}
      <section className="relative overflow-hidden border-b border-border/30">
        <div className="absolute inset-0 bg-grid-tech" />
        {/* 渐变光晕 */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-primary/8 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-violet-500/6 blur-[80px]" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 text-center md:py-32">
          <Badge className="mb-6 px-4 py-1.5 text-sm bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 animate-shimmer">
            专业数据标注外包协作平台
          </Badge>
          <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">
            连接优质标注项目
            <br />
            <span className="text-gradient">与专业供应商团队</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            一站式数据标注外包管理平台，让供应商高效发现项目、线上申请合作，让标注项目高效落地。
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button size="lg" asChild className="bg-gradient-brand text-primary-foreground glow-primary">
              <Link to="/register">
                立即注册
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="border-primary/30 hover:bg-primary/10 hover:text-primary">
              <Link to="/projects">浏览项目大厅</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 若浔科技 × 浔众标 */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="mb-12 text-center">
          <Badge className="mb-4 px-4 py-1.5 text-sm bg-primary/10 text-primary border-primary/20">
            深耕行业 · 技术驱动 · 生态共建
          </Badge>
          <h2 className="text-3xl font-bold md:text-4xl">
            若浔科技旗下
            <span className="text-gradient">浔众标平台</span>
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-muted-foreground">
            浔众标是若浔科技倾力打造的数据标注外包协作平台。若浔科技作为行业领先的数据标注服务商，
            将自身多年积累的项目资源、管理经验与技术能力，通过浔众标平台开放给广大标注供应商，
            实现「需求方 → 平台 → 供应商」的高效协同，让优质项目找到专业团队，让专业团队获得稳定订单。
          </p>
        </div>

        {/* 关系说明 - 玻璃拟态 */}
        <div className="mb-14 flex flex-col items-center justify-center gap-4 md:flex-row md:gap-8">
          <Card className="w-full max-w-xs glass-card glow-border bg-primary/5 border-primary/20">
            <CardContent className="pt-6 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-brand text-primary-foreground">
                <Building2 className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-semibold">若浔科技</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                数据标注行业领先服务商<br />项目资源 · 管理经验 · 技术能力
              </p>
            </CardContent>
          </Card>
          <div className="flex flex-col items-center gap-1">
            <ArrowRight className="h-6 w-6 rotate-90 text-primary md:rotate-0" />
            <span className="text-xs font-medium text-primary">旗下运营</span>
          </div>
          <Card className="w-full max-w-xs glass-card glow-border bg-primary/5 border-primary/20">
            <CardContent className="pt-6 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-gradient-brand text-primary-foreground">
                <img src="/logo.png" alt="浔众标" className="h-full w-full object-cover" />
              </div>
              <h3 className="text-lg font-semibold">浔众标平台</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                数据标注外包协作平台<br />项目发布 · 供应商对接 · 全流程管理
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 若浔科技核心优势 - 玻璃拟态卡片 */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ruxunAdvantages.map((adv) => (
            <Card key={adv.title} className="h-full glass-card hover:glow-border transition-all duration-300 hover:border-primary/30">
              <CardContent className="pt-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <adv.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{adv.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {adv.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Stats - 渐变边框区 */}
      <section className="border-y border-border/30 bg-gradient-to-r from-primary/5 via-transparent to-violet-500/5">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl glass-card glow-border text-primary">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl font-bold text-gradient">{stat.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold">
              在招项目
              <span className="text-gradient">精选</span>
            </h2>
            <p className="mt-2 text-muted-foreground">
              最新发布的标注项目，正在招募合作供应商
            </p>
          </div>
          <Button variant="ghost" asChild className="hidden sm:flex text-primary hover:text-primary">
            <Link to="/projects">
              查看全部
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recruitingProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
        <div className="mt-8 text-center sm:hidden">
          <Button variant="outline" asChild className="border-primary/30">
            <Link to="/projects">查看全部项目</Link>
          </Button>
        </div>
      </section>

      {/* Advantages - 玻璃拟态背景 */}
      <section className="border-y border-border/30">
        <div className="absolute inset-0 bg-grid-tech opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold">
              为什么选择
              <span className="text-gradient">浔众标</span>
            </h2>
            <p className="mt-2 text-muted-foreground">
              四大核心优势，为供应商提供稳定可靠的合作体验
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map((adv) => (
              <Card key={adv.title} className="h-full glass-card hover:glow-border transition-all duration-300 hover:border-primary/30">
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <adv.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">{adv.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {adv.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold">
            合作
            <span className="text-gradient">流程</span>
          </h2>
          <p className="mt-2 text-muted-foreground">
            四步开启您的标注合作之旅
          </p>
        </div>
        <div className="relative grid gap-8 md:grid-cols-4">
          {/* 连线 - 渐变色 */}
          <div className="absolute left-0 right-0 top-8 hidden h-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 md:block" />
          {steps.map((step, index) => (
            <div key={step.title} className="relative text-center">
              <div className="relative z-10 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-4 border-background bg-gradient-brand text-primary-foreground glow-primary">
                <step.icon className="h-7 w-7" />
              </div>
              <div className="mb-1 text-sm font-medium text-gradient">
                步骤 {index + 1}
              </div>
              <h3 className="mb-2 text-lg font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA - 渐变背景 */}
      <section className="bg-gradient-cta relative overflow-hidden">
        {/* 光晕效果 */}
        <div className="absolute top-1/2 left-1/4 h-[300px] w-[300px] rounded-full bg-white/5 blur-[60px]" />
        <div className="absolute bottom-0 right-1/4 h-[200px] w-[200px] rounded-full bg-cyan-400/10 blur-[40px]" />
        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center md:py-24">
          <h2 className="text-3xl font-bold md:text-4xl text-white">
            准备好加入我们了吗？
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/80">
            立即注册成为认证供应商，开启您的标注合作之旅
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button size="lg" variant="secondary" asChild className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              <Link to="/register">
                立即注册
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10 hover:text-white"
              asChild
            >
              <Link to="/login">已有账号，去登录</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
