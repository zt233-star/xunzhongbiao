import { Link } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { FileText, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import {
  APPLICATION_STATUS_LABELS,
  PROJECT_TYPE_LABELS,
  type Application,
} from '@/types';

const statusStyles: Record<Application['status'], string> = {
  pending:
    'bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-400',
  reviewing:
    'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400',
  accepted:
    'bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-400',
  rejected:
    'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400',
};

export function Applications() {
  useDocumentTitle('我的申请');
  const { user, applications } = useAuth();

  if (!user) return null;

  const myApps = applications
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">我的申请</h1>
        <p className="mt-1 text-muted-foreground">
          查看您提交的所有项目合作申请
        </p>
      </div>

      {myApps.length > 0 ? (
        <div className="space-y-3">
          {myApps.map((app) => {
            const project = app.project;
            if (!project) return null;
            return (
              <Card key={app.id} className="glass-card hover:glow-border transition-all duration-300">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="border-primary/20">
                          {PROJECT_TYPE_LABELS[project.type as keyof typeof PROJECT_TYPE_LABELS] || project.type}
                        </Badge>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[app.status as keyof typeof statusStyles]}`}
                        >
                          {APPLICATION_STATUS_LABELS[app.status as keyof typeof APPLICATION_STATUS_LABELS]}
                        </span>
                      </div>
                      <Link
                        to={`/projects/${project.id}`}
                        className="font-semibold hover:text-primary"
                      >
                        {project.title}
                      </Link>
                      <p className="mt-1 text-sm text-muted-foreground">
                        申请时间：{app.createdAt}
                      </p>
                      {app.message && (
                        <p className="mt-2 rounded-md glass-card p-2 text-sm text-muted-foreground">
                          {app.message}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      asChild
                      className="shrink-0 border-primary/30 hover:bg-primary/10 hover:text-primary"
                    >
                      <Link to={`/projects/${project.id}`}>
                        查看
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-primary/20 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <FileText className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold">暂无申请记录</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            浏览项目大厅，找到适合的项目并申请合作
          </p>
          <Button className="mt-4 bg-gradient-brand text-primary-foreground" asChild>
            <Link to="/projects">浏览项目大厅</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
