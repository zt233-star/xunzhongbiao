import { Link } from 'react-router-dom';
import { Home, Search, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function NotFound() {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      {/* 科技感背景 */}
      <div className="absolute inset-0 bg-grid-tech" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[500px] w-[600px] rounded-full bg-primary/8 blur-[120px]" />

      <div className="relative text-center">
        {/* 大号 404 */}
        <div className="mb-6 flex items-center justify-center">
          <div className="relative">
            <span className="text-8xl font-bold text-gradient md:text-9xl">404</span>
            <div className="absolute inset-0 flex items-center justify-center">
              <Compass className="h-16 w-16 text-primary/20 animate-spin-slow md:h-20 md:w-20" />
            </div>
          </div>
        </div>

        <h1 className="mb-3 text-2xl font-bold md:text-3xl">
          页面
          <span className="text-gradient">走丢了</span>
        </h1>
        <p className="mx-auto mb-8 max-w-md text-muted-foreground">
          您访问的页面不存在或已被移除，请检查网址是否正确，或返回首页继续浏览
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Button size="lg" asChild className="bg-gradient-brand text-primary-foreground glow-primary">
            <Link to="/">
              <Home className="mr-2 h-4 w-4" />
              返回首页
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="border-primary/30 hover:bg-primary/10 hover:text-primary">
            <Link to="/projects">
              <Search className="mr-2 h-4 w-4" />
              浏览项目大厅
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
