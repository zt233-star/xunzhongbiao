import { Link } from 'react-router-dom';
import { Users, Clock, Calendar, ArrowRight } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AnnotationProject } from '@/types';
import { PROJECT_TYPE_LABELS, PROJECT_STATUS_LABELS } from '@/types';

const statusStyles: Record<string, string> = {
  recruiting:
    'bg-cyan-500/15 text-cyan-400 dark:bg-cyan-500/15 dark:text-cyan-400',
  ongoing:
    'bg-blue-500/15 text-blue-400 dark:bg-blue-500/15 dark:text-blue-400',
  closed:
    'bg-muted text-muted-foreground',
};

export function ProjectCard({ project }: { project: AnnotationProject }) {
  return (
    <Card className="group flex h-full flex-col glass-card transition-all duration-300 hover:glow-border hover:border-primary/30">
      <CardHeader>
        <div className="mb-2 flex items-start justify-between gap-2">
          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
            {PROJECT_TYPE_LABELS[project.type]}
          </Badge>
          <span
            className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyles[project.status]}`}
          >
            {PROJECT_STATUS_LABELS[project.status]}
          </span>
        </div>
        <CardTitle className="text-lg leading-snug">{project.title}</CardTitle>
        <CardDescription className="line-clamp-2">
          {project.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Users className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">{project.teamSize}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">{project.duration}</span>
          </div>
          <div className="col-span-2 flex items-center gap-1.5 text-muted-foreground">
            <Calendar className="h-4 w-4 shrink-0 text-primary" />
            <span>报名截止：{project.deadline}</span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs border-primary/20">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild variant="ghost" className="w-full justify-between text-primary hover:text-primary">
          <Link to={`/projects/${project.id}`}>
            查看详情
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
