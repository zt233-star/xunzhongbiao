import { Link } from 'react-router-dom';
import { ClipboardCheck, Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background/80">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <div className="mb-3 flex items-center gap-2 text-lg font-bold">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-brand text-primary-foreground">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <span className="text-gradient">浔众标</span>
            </div>
            <p className="text-sm text-muted-foreground">
              专业数据标注外包协作平台，连接优质标注项目与专业供应商团队，助力AI数据高效流转。
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-primary">快速链接</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/" className="transition-colors hover:text-primary">
                  首页
                </Link>
              </li>
              <li>
                <Link to="/projects" className="transition-colors hover:text-primary">
                  项目大厅
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-primary">
                  关于我们
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-primary">
                  供应商注册
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-primary">项目类型</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>图像标注</li>
              <li>文本标注</li>
              <li>语音标注</li>
              <li>大模型RLHF</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-primary">联系我们</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" /> 15312020073
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-primary" /> 18852074591@163.com
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-primary" /> 江苏省淮安市盱眙县宁淮智能制造产业园
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-border/30 pt-6 text-center text-sm text-muted-foreground">
          © 2026 浔众标 - 数据标注外包协作平台. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
