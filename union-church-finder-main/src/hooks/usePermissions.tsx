import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { 
  AppRole, 
  CurrentUserData, 
  UserRole, 
  APP_ROLES, 
  ROLE_LABELS,
  ROLE_HIERARCHY 
} from '@/integrations/supabase/types';

interface UsePermissionsReturn {
  // Estado
  loading: boolean;
  error: string | null;
  
  // Dados do usuário
  userData: CurrentUserData | null;
  roles: UserRole[];
  primaryRole: AppRole | null;
  
  // Informações de jurisdição
  churchId: string | null;
  churchName: string | null;
  associationId: string | null;
  associationName: string | null;
  unionId: string | null;
  unionName: string | null;
  
  // Verificações de role
  isAdminMaster: boolean;
  isAdminUniao: boolean;
  isAdminAssociacao: boolean;
  isAdmin: boolean; // Qualquer tipo de admin
  
  // Funções de verificação
  hasRole: (role: AppRole) => boolean;
  hasAnyRole: (roles: AppRole[]) => boolean;
  canManageRole: (targetRole: AppRole) => boolean;
  canAccessChurch: (churchId: string) => Promise<boolean>;
  canAccessAssociation: (associationId: string) => Promise<boolean>;
  
  // Funções de dados
  getAccessibleChurches: () => Promise<string[]>;
  refreshPermissions: () => Promise<void>;
  
  // Labels
  getRoleLabel: (role: AppRole) => string;
  primaryRoleLabel: string | null;
}

export const usePermissions = (): UsePermissionsReturn => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userData, setUserData] = useState<CurrentUserData | null>(null);
  const [roles, setRoles] = useState<UserRole[]>([]);

  // Carregar dados do usuário
  const loadUserData = useCallback(async () => {
    if (!user) {
      setUserData(null);
      setRoles([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: rpcError } = await supabase
        .rpc('get_current_user_data');

      if (rpcError) throw rpcError;

      if (data && data.length > 0) {
        const rawData = data[0];
        
        // Parse roles do JSON
        const parsedRoles: UserRole[] = Array.isArray(rawData.roles) 
          ? rawData.roles.map((r: any) => ({
              role: r.role as AppRole,
              jurisdiction_type: r.jurisdiction_type,
              jurisdiction_id: r.jurisdiction_id,
            }))
          : [];

        const currentUserData: CurrentUserData = {
          user_id: rawData.user_id,
          email: rawData.email,
          full_name: rawData.full_name,
          church_id: rawData.church_id,
          church_name: rawData.church_name,
          association_id: rawData.association_id,
          association_name: rawData.association_name,
          union_id: rawData.union_id,
          union_name: rawData.union_name,
          roles: parsedRoles,
        };

        setUserData(currentUserData);
        setRoles(parsedRoles);
      }
    } catch (err: any) {
      console.error('Erro ao carregar permissões:', err);
      setError(err.message || 'Erro ao carregar permissões');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  // Verificar se tem uma role específica
  const hasRole = useCallback((role: AppRole): boolean => {
    return roles.some(r => r.role === role);
  }, [roles]);

  // Verificar se tem alguma das roles
  const hasAnyRole = useCallback((targetRoles: AppRole[]): boolean => {
    return roles.some(r => targetRoles.includes(r.role));
  }, [roles]);

  // Verificar se pode gerenciar uma role específica
  const canManageRole = useCallback((targetRole: AppRole): boolean => {
    for (const userRole of roles) {
      const manageable = ROLE_HIERARCHY[userRole.role] || [];
      if (manageable.includes(targetRole)) {
        return true;
      }
    }
    return false;
  }, [roles]);

  // Verificar acesso a uma igreja específica (via RPC)
  const canAccessChurch = useCallback(async (churchId: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data, error } = await supabase
        .rpc('can_access_church', {
          user_uuid: user.id,
          target_church_id: churchId,
        });
      
      if (error) throw error;
      return data || false;
    } catch (err) {
      console.error('Erro ao verificar acesso à igreja:', err);
      return false;
    }
  }, [user]);

  // Verificar acesso a uma associação específica (via RPC)
  const canAccessAssociation = useCallback(async (associationId: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const { data, error } = await supabase
        .rpc('can_access_association', {
          user_uuid: user.id,
          target_association_id: associationId,
        });
      
      if (error) throw error;
      return data || false;
    } catch (err) {
      console.error('Erro ao verificar acesso à associação:', err);
      return false;
    }
  }, [user]);

  // Obter IDs das igrejas acessíveis
  const getAccessibleChurches = useCallback(async (): Promise<string[]> => {
    if (!user) return [];
    
    try {
      const { data, error } = await supabase
        .rpc('get_accessible_church_ids', {
          user_uuid: user.id,
        });
      
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Erro ao obter igrejas acessíveis:', err);
      return [];
    }
  }, [user]);

  // Obter label de uma role
  const getRoleLabel = useCallback((role: AppRole): string => {
    return ROLE_LABELS[role] || role;
  }, []);

  // Calcular valores derivados
  const isAdminMaster = hasRole(APP_ROLES.ADMIN_MASTER);
  const isAdminUniao = hasRole(APP_ROLES.ADMIN_UNIAO);
  const isAdminAssociacao = hasRole(APP_ROLES.ADMIN_ASSOCIACAO);
  const isAdmin = isAdminMaster || isAdminUniao || isAdminAssociacao;

  // Role primária (a mais alta na hierarquia)
  const getPrimaryRole = (): AppRole | null => {
    if (isAdminMaster) return APP_ROLES.ADMIN_MASTER;
    if (isAdminUniao) return APP_ROLES.ADMIN_UNIAO;
    if (isAdminAssociacao) return APP_ROLES.ADMIN_ASSOCIACAO;
    if (hasRole(APP_ROLES.UNIAO)) return APP_ROLES.UNIAO;
    if (hasRole(APP_ROLES.ASSOCIACAO)) return APP_ROLES.ASSOCIACAO;
    if (hasRole(APP_ROLES.IGREJA)) return APP_ROLES.IGREJA;
    return null;
  };

  const primaryRole = getPrimaryRole();
  const primaryRoleLabel = primaryRole ? getRoleLabel(primaryRole) : null;

  return {
    // Estado
    loading,
    error,
    
    // Dados do usuário
    userData,
    roles,
    primaryRole,
    
    // Informações de jurisdição
    churchId: userData?.church_id || null,
    churchName: userData?.church_name || null,
    associationId: userData?.association_id || null,
    associationName: userData?.association_name || null,
    unionId: userData?.union_id || null,
    unionName: userData?.union_name || null,
    
    // Verificações de role
    isAdminMaster,
    isAdminUniao,
    isAdminAssociacao,
    isAdmin,
    
    // Funções de verificação
    hasRole,
    hasAnyRole,
    canManageRole,
    canAccessChurch,
    canAccessAssociation,
    
    // Funções de dados
    getAccessibleChurches,
    refreshPermissions: loadUserData,
    
    // Labels
    getRoleLabel,
    primaryRoleLabel,
  };
};

export default usePermissions;
