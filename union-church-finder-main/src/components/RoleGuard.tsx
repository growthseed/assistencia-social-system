import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { AppRole } from '@/integrations/supabase/types';
import { Loader2 } from 'lucide-react';

interface RoleGuardProps {
  children: ReactNode;
  allowedRoles?: AppRole[];
  requireAdmin?: boolean;
  fallback?: ReactNode;
  redirectTo?: string;
}

/**
 * Componente para proteger rotas baseado em roles
 * 
 * Exemplos de uso:
 * 
 * // Apenas admins
 * <RoleGuard requireAdmin>
 *   <AdminPage />
 * </RoleGuard>
 * 
 * // Roles específicas
 * <RoleGuard allowedRoles={['admin_master', 'admin_uniao']}>
 *   <UnionAdminPage />
 * </RoleGuard>
 * 
 * // Com fallback customizado
 * <RoleGuard allowedRoles={['admin_master']} fallback={<AccessDenied />}>
 *   <SuperAdminPage />
 * </RoleGuard>
 */
export const RoleGuard = ({
  children,
  allowedRoles,
  requireAdmin = false,
  fallback,
  redirectTo = '/dashboard',
}: RoleGuardProps) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { loading: permLoading, isAdmin, hasAnyRole } = usePermissions();

  // Loading
  if (authLoading || permLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Verificando permissões...</p>
        </div>
      </div>
    );
  }

  // Não autenticado
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  // Verificar se requer admin
  if (requireAdmin && !isAdmin) {
    if (fallback) return <>{fallback}</>;
    return <Navigate to={redirectTo} replace />;
  }

  // Verificar roles específicas
  if (allowedRoles && allowedRoles.length > 0) {
    if (!hasAnyRole(allowedRoles)) {
      if (fallback) return <>{fallback}</>;
      return <Navigate to={redirectTo} replace />;
    }
  }

  return <>{children}</>;
};

/**
 * Componente para mostrar conteúdo baseado em role
 * 
 * Exemplo:
 * <RoleContent allowedRoles={['admin_master']}>
 *   <DeleteButton /> {/* Só aparece para admin_master *\/}
 * </RoleContent>
 */
interface RoleContentProps {
  children: ReactNode;
  allowedRoles?: AppRole[];
  requireAdmin?: boolean;
  fallback?: ReactNode;
}

export const RoleContent = ({
  children,
  allowedRoles,
  requireAdmin = false,
  fallback = null,
}: RoleContentProps) => {
  const { loading, isAdmin, hasAnyRole } = usePermissions();

  if (loading) return null;

  if (requireAdmin && !isAdmin) {
    return <>{fallback}</>;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    if (!hasAnyRole(allowedRoles)) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
};

export default RoleGuard;
