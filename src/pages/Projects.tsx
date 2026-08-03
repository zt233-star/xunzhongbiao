import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { Search, FilterX, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ProjectCard } from '@/components/shared/ProjectCard';
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from '@/components/ui/empty';
import { projectsApi } from '@/lib/api';
import type { AnnotationProject } from '@/types';
import {
  PROJECT_TYPE_OPTIONS,
  type ProjectType,
  type ProjectStatus,
} from '@/types';

const statusFilters: { value: ProjectStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'recruiting', label: '招募中' },
  { value: 'ongoing', label: '进行中' },
  { value: 'closed', label: '已结束' },
];

// 骨架屏卡片
function ProjectCardSkeleton() {
  return (
    <Card className="glass-card">
      <CardContent className="pt-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="h-5 w-20 animate-pulse rounded bg-muted" />
            <div className="h-5 w-16 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-6 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-4 w-full animate-pulse rounded bg-muted/70" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted/70" />
          <div className="flex gap-2 pt-2">
            <div className="h-5 w-14 animate-pulse rounded-full bg-muted" />
            <div className="h-5 w-14 animate-pulse rounded-full bg-muted" />
          </div>
          <div className="flex items-center justify-between pt-2">
            <div className="h-4 w-24 animate-pulse rounded bg-muted/70" />
            <div className="h-8 w-16 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function Projects() {
  useDocumentTitle('项目大厅');
  const [searchParams] = useSearchParams();
  const initialType = (searchParams.get('type') as ProjectType) || 'all';

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<ProjectType | 'all'>(
    initialType
  );
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>(
    'all'
  );

  const [projects, setProjects] = useState<AnnotationProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 搜索防抖 300ms
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [search]);

  // 从 API 加载全部项目
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    projectsApi
      .list()
      .then((data) => {
        if (!cancelled) {
          setProjects(data);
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
  }, []);

  // 前端筛选（使用防抖后的搜索词）
  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchSearch =
        p.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        p.tags.some((t) => t.includes(debouncedSearch));
      const matchType = typeFilter === 'all' || p.type === typeFilter;
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    });
  }, [projects, debouncedSearch, typeFilter, statusFilter]);

  const hasFilters = search || typeFilter !== 'all' || statusFilter !== 'all';

  const handleReset = () => {
    setSearch('');
    setTypeFilter('all');
    setStatusFilter('all');
  };

  // Loading 状态 - 骨架屏
  if (loading) {
    return (
      <div className="relative mx-auto max-w-7xl px-4 py-12">
        <div className="absolute inset-0 -z-10 bg-grid-tech" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[400px] w-[500px] rounded-full bg-primary/5 blur-[80px]" />

        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            项目
            <span className="text-gradient">大厅</span>
          </h1>
          <p className="mt-2 text-muted-foreground">
            浏览所有标注项目，找到适合您团队的合作机会
          </p>
        </div>

        {/* 筛选栏骨架 */}
        <div className="mb-8 space-y-4 rounded-lg glass-card glow-border p-4">
          <div className="h-10 w-full animate-pulse rounded bg-muted/50" />
          <div className="flex gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-8 w-20 animate-pulse rounded bg-muted/50" />
            ))}
          </div>
        </div>

        {/* 卡片骨架 */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Error 状态
  if (error) {
    return (
      <div className="relative mx-auto max-w-7xl px-4 py-12">
        <div className="absolute inset-0 -z-10 bg-grid-tech" />
        <div className="flex flex-col items-center justify-center py-20">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <p className="mt-4 text-destructive font-medium">{error}</p>
          <Button
            variant="outline"
            className="mt-4 border-primary/30"
            onClick={() => window.location.reload()}
          >
            重新加载
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-12">
      {/* 背景 */}
      <div className="absolute inset-0 -z-10 bg-grid-tech" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[400px] w-[500px] rounded-full bg-primary/5 blur-[80px]" />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          项目
          <span className="text-gradient">大厅</span>
        </h1>
        <p className="mt-2 text-muted-foreground">
          浏览所有标注项目，找到适合您团队的合作机会
        </p>
      </div>

      {/* Filters - 玻璃拟态 */}
      <div className="mb-8 space-y-4 rounded-lg glass-card glow-border p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
          <Input
            placeholder="搜索项目名称或标签..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background/50 border-border/50 focus:border-primary"
          />
          {search !== debouncedSearch && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 self-center text-sm text-primary">
            类型：
          </span>
          <Button
            size="sm"
            variant={typeFilter === 'all' ? 'default' : 'outline'}
            onClick={() => setTypeFilter('all')}
            className={typeFilter === 'all' ? 'bg-gradient-brand text-primary-foreground' : ''}
          >
            全部
          </Button>
          {PROJECT_TYPE_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              size="sm"
              variant={typeFilter === opt.value ? 'default' : 'outline'}
              onClick={() => setTypeFilter(opt.value)}
              className={typeFilter === opt.value ? 'bg-gradient-brand text-primary-foreground' : 'border-primary/20'}
            >
              {opt.label}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 self-center text-sm text-primary">
            状态：
          </span>
          {statusFilters.map((f) => (
            <Button
              key={f.value}
              size="sm"
              variant={statusFilter === f.value ? 'default' : 'outline'}
              onClick={() => setStatusFilter(f.value)}
              className={statusFilter === f.value ? 'bg-gradient-brand text-primary-foreground' : 'border-primary/20'}
            >
              {f.label}
            </Button>
          ))}
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-primary"
          >
            <FilterX className="mr-1 h-4 w-4" /> 清除筛选
          </Button>
        )}
      </div>

      {/* Results count */}
      <div className="mb-4 text-sm text-muted-foreground">
        共找到 <span className="text-gradient font-semibold">{filtered.length}</span> 个项目
      </div>

      {/* Project grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Search />
            </EmptyMedia>
            <EmptyTitle>未找到匹配的项目</EmptyTitle>
            <EmptyDescription>
              {projects.length === 0
                ? '当前暂无项目，请稍后再来查看'
                : '尝试调整筛选条件或清除筛选'}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {projects.length > 0 && (
              <Button variant="outline" className="border-primary/30" onClick={handleReset}>
                清除筛选
              </Button>
            )}
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
