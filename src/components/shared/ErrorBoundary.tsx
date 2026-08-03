import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 生产环境可接入 Sentry / 日志服务
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
          <div className="absolute inset-0 bg-grid-tech" />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[400px] w-[500px] rounded-full bg-destructive/8 blur-[100px]" />

          <div className="relative text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-10 w-10 text-destructive" />
            </div>
            <h1 className="mb-3 text-2xl font-bold">
              页面出错了
            </h1>
            <p className="mx-auto mb-2 max-w-md text-muted-foreground">
              抱歉，页面发生了未知错误，请尝试刷新页面
            </p>
            {this.state.error && (
              <p className="mx-auto mb-6 max-w-md text-xs text-muted-foreground/60 font-mono">
                {this.state.error.message}
              </p>
            )}
            <Button size="lg" className="bg-gradient-brand text-primary-foreground glow-primary" onClick={this.handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              刷新页面
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
