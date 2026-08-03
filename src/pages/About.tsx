import { Link } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks/use-document-title';
import {
  ArrowRight,
  Target,
  Eye,
  Handshake,
  Award,
  TrendingUp,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const values = [
  {
    icon: Target,
    title: '我们的使命',
    description:
      '用技术和平台的力量，消除数据标注外包中的信息不对称，让优质项目找到合适的团队，让专业团队获得稳定的项目。',
  },
  {
    icon: Eye,
    title: '我们的愿景',
    description:
      '成为数据标注行业最受信任的外包协作平台，推动AI数据供应链的标准化和高效化发展。',
  },
  {
    icon: Handshake,
    title: '我们的价值观',
    description:
      '诚信透明、合作共赢。我们相信只有供应商和项目方都获得价值，平台才能持续健康发展。',
  },
];

const services = [
  {
    icon: TrendingUp,
    title: '项目发布与招募',
    description: '标准化项目发布流程，帮助项目方高效触达专业标注供应商团队。',
  },
  {
    icon: ShieldCheck,
    title: '供应商资质审核',
    description: '严格的企业资质认证体系，确保合作供应商的真实性和专业能力。',
  },
  {
    icon: Users,
    title: '精准供需匹配',
    description: '基于项目类型、团队规模、经验标签等多维度匹配，提升合作成功率。',
  },
  {
    icon: Award,
    title: '质量与结算保障',
    description: '规范化的质量管控流程和结算机制，保障项目方和供应商的双重权益。',
  },
];

export function About() {
  useDocumentTitle('关于我们');
  return (
    <div>
      {/* Hero */}
      <section className="relative border-b border-border/30 overflow-hidden">
        <div className="absolute inset-0 bg-grid-tech" />
        <div className="absolute top-1/2 left-1/3 h-[400px] w-[400px] rounded-full bg-primary/6 blur-[80px]" />
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center md:py-28">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            关于
            <span className="text-gradient">浔众标</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            浔众标是一个专业的数据标注外包协作平台，致力于连接数据标注需求方与专业标注供应商团队，通过标准化的流程和平台化运营，提升数据标注外包的效率与质量。
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((value) => (
            <Card key={value.title} className="h-full glass-card hover:glow-border transition-all duration-300 hover:border-primary/30">
              <CardContent className="pt-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <value.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-3 text-xl font-semibold">{value.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {value.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="border-y border-border/30">
        <div className="absolute inset-0 bg-grid-tech opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold">
              我们的
              <span className="text-gradient">服务</span>
            </h2>
            <p className="mt-2 text-muted-foreground">
              为数据标注需求方与供应商提供全链路协作服务
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {services.map((service) => (
              <Card key={service.title} className="h-full glass-card hover:glow-border transition-all duration-300 hover:border-primary/30">
                <CardContent className="flex gap-4 pt-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <service.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="mb-2 text-lg font-semibold">
                      {service.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {service.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-cta relative overflow-hidden">
        <div className="absolute top-1/2 left-1/4 h-[300px] w-[300px] rounded-full bg-white/5 blur-[60px]" />
        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center md:py-24">
          <h2 className="text-3xl font-bold text-white">与浔众标一起成长</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/80">
            无论您是数据标注需求方还是专业供应商团队，我们都期待与您合作
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button size="lg" asChild className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              <Link to="/register">
                供应商注册
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:text-white" asChild>
              <Link to="/projects">浏览项目</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
