import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  LogOut,
  LayoutDashboard,
  UserRound,
  ClipboardCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
  { to: '/', label: '首页' },
  { to: '/projects', label: '项目大厅' },
  { to: '/about', label: '关于我们' },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 text-lg font-bold">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-brand text-primary-foreground glow-primary">
        <ClipboardCheck className="h-5 w-5" />
      </div>
      <span className="text-gradient">浔众标</span>
    </Link>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary/15 text-primary glow-border'
        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
    }`;

  return (
    <header className="sticky top-0 z-50 w-full glass-nav">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Logo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="bg-primary/15 text-primary text-xs">
                      {user.companyName.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm sm:inline">
                    {user.contactName}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass-card">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="truncate text-sm font-medium">
                      {user.companyName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {user.phone}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  工作台
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/dashboard/profile')}>
                  <UserRound className="mr-2 h-4 w-4" />
                  企业资料
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  退出登录
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                登录
              </Button>
              <Button size="sm" className="bg-gradient-brand text-primary-foreground" onClick={() => navigate('/register')}>
                供应商注册
              </Button>
            </div>
          )}

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] glass-card">
              <SheetTitle className="mb-6">导航菜单</SheetTitle>
              <nav className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={navLinkClass}
                  >
                    {link.label}
                  </NavLink>
                ))}
                {!user && (
                  <>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        navigate('/login');
                        setMobileOpen(false);
                      }}
                    >
                      登录
                    </Button>
                    <Button
                      className="mt-2 bg-gradient-brand text-primary-foreground"
                      onClick={() => {
                        navigate('/register');
                        setMobileOpen(false);
                      }}
                    >
                      供应商注册
                    </Button>
                  </>
                )}
                {user && (
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      navigate('/dashboard');
                      setMobileOpen(false);
                    }}
                  >
                    进入工作台
                  </Button>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
