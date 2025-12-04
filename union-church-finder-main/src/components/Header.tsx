import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LogOut, Menu, X, FileText, DollarSign, LayoutDashboard, Home, 
  Users, Shield, ChevronDown, Settings, BarChart3, List,
  Heart, User, Stethoscope
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export const Header = () => {
  const { profile, signOut } = useAuth();
  const { isAdmin, primaryRoleLabel, loading: permissionsLoading } = usePermissions();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  const isActive = (path: string) => location.pathname === path;
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isReportsRoute = location.pathname.startsWith('/relatorios') || 
                         location.pathname === '/relatorio-estatistico' || 
                         location.pathname === '/relatorio-financeiro';
  const isMissionsRoute = location.pathname.startsWith('/missoes') || location.pathname.startsWith('/voluntarios');

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ];

  const reportItems = [
    { path: '/relatorios', label: 'Ver Relatórios', icon: List },
    { path: '/relatorios/dashboard', label: 'Dashboard', icon: BarChart3 },
    { path: '/relatorio-estatistico', label: 'Novo Estatístico', icon: FileText },
    { path: '/relatorio-financeiro', label: 'Novo Financeiro', icon: DollarSign },
  ];

  const missionItems = [
    { path: '/missoes', label: 'Ver Missões', icon: List },
    { path: '/missoes/nova', label: 'Nova Missão', icon: Heart },
    { path: '/missoes/profissionais', label: 'Profissionais', icon: Stethoscope },
    { path: '/voluntarios', label: 'Voluntários', icon: Users },
  ];

  const adminItems = [
    { path: '/admin/usuarios', label: 'Gerenciar Usuários', icon: Users },
    { path: '/admin/cms', label: 'Gerenciar Conteúdo', icon: Settings },
  ];

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => navigate('/dashboard')}
          >
            <img 
              src="/images/icon-iasdmr.png" 
              alt="IASDMR" 
              className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
            />
            <div>
              <h1 className="text-lg font-heading font-bold text-foreground">Bom Samaritano</h1>
              <p className="text-xs text-muted-foreground">Sistema de Relatórios</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Button
                key={item.path}
                variant={isActive(item.path) ? "secondary" : "ghost"}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex items-center space-x-2 transition-colors",
                  isActive(item.path) && "bg-primary/10 text-primary"
                )}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Button>
            ))}

            {/* Menu Relatórios */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant={isReportsRoute ? "secondary" : "ghost"}
                  className={cn(
                    "flex items-center space-x-2 transition-colors",
                    isReportsRoute && "bg-primary/10 text-primary"
                  )}
                >
                  <FileText className="w-4 h-4" />
                  <span>Relatórios</span>
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Relatórios</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {reportItems.map((item) => (
                  <DropdownMenuItem
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "cursor-pointer",
                      isActive(item.path) && "bg-primary/10"
                    )}
                  >
                    <item.icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Menu Missões */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant={isMissionsRoute ? "secondary" : "ghost"}
                  className={cn(
                    "flex items-center space-x-2 transition-colors",
                    isMissionsRoute && "bg-primary/10 text-primary"
                  )}
                >
                  <Heart className="w-4 h-4" />
                  <span>Missões</span>
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Missões</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {missionItems.map((item) => (
                  <DropdownMenuItem
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "cursor-pointer",
                      isActive(item.path) && "bg-primary/10"
                    )}
                  >
                    <item.icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Menu Admin - Apenas para admins */}
            {isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant={isAdminRoute ? "secondary" : "ghost"}
                    className={cn(
                      "flex items-center space-x-2 transition-colors",
                      isAdminRoute && "bg-primary/10 text-primary"
                    )}
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin</span>
                    <ChevronDown className="w-3 h-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Administração</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {adminItems.map((item) => (
                    <DropdownMenuItem
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className={cn(
                        "cursor-pointer",
                        location.pathname.startsWith(item.path) && "bg-primary/10"
                      )}
                    >
                      <item.icon className="w-4 h-4 mr-2" />
                      {item.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>

          {/* User Info & Logout - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            <div 
              className="text-right cursor-pointer hover:opacity-80 transition-opacity p-2 rounded-lg hover:bg-muted/50"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate('/perfil');
              }}
              role="button"
              tabIndex={0}
            >
              <div className="flex items-center gap-2 justify-end">
                <p className="text-sm font-medium text-foreground">{profile?.full_name}</p>
                {!permissionsLoading && primaryRoleLabel && (
                  <Badge variant="outline" className="text-xs pointer-events-none">
                    {primaryRoleLabel}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{profile?.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/perfil')}
                title="Meu Perfil"
                className={cn(
                  "text-muted-foreground hover:text-foreground",
                  isActive('/perfil') && "bg-primary/10 text-primary"
                )}
              >
                <User className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/')}
                title="Página Inicial"
                className="text-muted-foreground hover:text-foreground"
              >
                <Home className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleLogout}
                title="Sair"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2 animate-in slide-in-from-top-2 duration-200">
            {/* User Info Card */}
            <div 
              className="bg-muted/50 p-4 rounded-lg mb-3 flex items-center gap-3 cursor-pointer hover:bg-muted/70 transition-colors"
              onClick={() => {
                navigate('/perfil');
                setMobileMenuOpen(false);
              }}
            >
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground">{profile?.full_name}</p>
                  {!permissionsLoading && primaryRoleLabel && (
                    <Badge variant="outline" className="text-xs">
                      {primaryRoleLabel}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{profile?.email}</p>
              </div>
            </div>
            
            {/* Navigation Items */}
            {navItems.map((item) => (
              <Button
                key={item.path}
                variant={isActive(item.path) ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  isActive(item.path) && "bg-primary/10 text-primary"
                )}
                onClick={() => {
                  navigate(item.path);
                  setMobileMenuOpen(false);
                }}
              >
                <item.icon className="w-4 h-4 mr-2" />
                {item.label}
              </Button>
            ))}

            {/* Report Items - Mobile */}
            <div className="border-t border-border pt-2 mt-2">
              <p className="text-xs text-muted-foreground px-4 py-2 flex items-center gap-2">
                <FileText className="w-3 h-3" />
                Relatórios
              </p>
              {reportItems.map((item) => (
                <Button
                  key={item.path}
                  variant={isActive(item.path) ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start",
                    isActive(item.path) && "bg-primary/10 text-primary"
                  )}
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                >
                  <item.icon className="w-4 h-4 mr-2" />
                  {item.label}
                </Button>
              ))}
            </div>

            {/* Mission Items - Mobile */}
            <div className="border-t border-border pt-2 mt-2">
              <p className="text-xs text-muted-foreground px-4 py-2 flex items-center gap-2">
                <Heart className="w-3 h-3" />
                Missões
              </p>
              {missionItems.map((item) => (
                <Button
                  key={item.path}
                  variant={isActive(item.path) ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start",
                    isActive(item.path) && "bg-primary/10 text-primary"
                  )}
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                >
                  <item.icon className="w-4 h-4 mr-2" />
                  {item.label}
                </Button>
              ))}
            </div>

            {/* Admin Items - Mobile */}
            {isAdmin && (
              <>
                <div className="border-t border-border pt-2 mt-2">
                  <p className="text-xs text-muted-foreground px-4 py-2 flex items-center gap-2">
                    <Shield className="w-3 h-3" />
                    Administração
                  </p>
                  {adminItems.map((item) => (
                    <Button
                      key={item.path}
                      variant={location.pathname.startsWith(item.path) ? "secondary" : "ghost"}
                      className={cn(
                        "w-full justify-start",
                        location.pathname.startsWith(item.path) && "bg-primary/10 text-primary"
                      )}
                      onClick={() => {
                        navigate(item.path);
                        setMobileMenuOpen(false);
                      }}
                    >
                      <item.icon className="w-4 h-4 mr-2" />
                      {item.label}
                    </Button>
                  ))}
                </div>
              </>
            )}
            
            <div className="border-t border-border pt-2 mt-2 flex gap-2">
              <Button
                variant="ghost"
                className="flex-1 justify-start"
                onClick={() => {
                  navigate('/');
                  setMobileMenuOpen(false);
                }}
              >
                <Home className="w-4 h-4 mr-2" />
                Página Inicial
              </Button>
              
              <Button
                variant="outline"
                className="flex-1 justify-start text-destructive hover:text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
