# Sprint 2 - Sistema de Permissões & Hierarquia

## Status: ✅ CONCLUÍDA

### Data: 04/12/2025

---

## Objetivos da Sprint

1. ✅ Implementar RLS (Row Level Security) com hierarquia completa
2. ✅ Criar funções auxiliares no Supabase
3. ✅ Criar hook usePermissions no React
4. ✅ Implementar RoleGuard e RoleContent para proteção de rotas
5. ✅ Criar página de gerenciamento de usuários
6. ✅ Atualizar Header com menu de administração
7. ✅ Atualizar Dashboard com visão administrativa

---

## Implementações Realizadas

### 1. Funções SQL no Supabase

| Função | Descrição |
|--------|-----------|
| `can_access_church(user_uuid, church_id)` | Verifica se usuário pode acessar uma igreja |
| `can_access_association(user_uuid, association_id)` | Verifica se usuário pode acessar uma associação |
| `get_accessible_church_ids(user_uuid)` | Retorna lista de IDs de igrejas acessíveis |
| `get_user_access_level(user_uuid)` | Retorna role e jurisdição do usuário |
| `get_current_user_data()` | Retorna dados completos do usuário logado |
| `handle_new_user()` | Trigger para criar profile automaticamente |

### 2. Políticas RLS Atualizadas

**statistical_reports:**
- SELECT: `can_access_church(auth.uid(), church_id)`
- UPDATE: próprio relatório OU admin
- DELETE: apenas admins

**financial_reports:**
- SELECT: `can_access_church(auth.uid(), church_id)`
- UPDATE: próprio relatório OU admin
- DELETE: apenas admins

**profiles:**
- SELECT: próprio profile OU admins
- UPDATE: próprio profile OU admin_master

**user_roles:**
- ALL: hierarquia de permissões (admin pode gerenciar roles inferiores)

### 3. Hierarquia de Roles

```
admin_master (acesso total ao sistema)
├── admin_uniao (acesso às associações da união)
│   ├── admin_associacao (acesso às igrejas da associação)
│   │   └── igreja (acesso apenas à própria igreja)
│   └── associacao
└── uniao
```

### 4. Arquivos Criados/Modificados

#### Novos Arquivos:
- `src/hooks/usePermissions.tsx` - Hook de permissões
- `src/components/RoleGuard.tsx` - Componentes de proteção
- `src/pages/admin/UserManagement.tsx` - Página de gerenciamento

#### Arquivos Modificados:
- `src/integrations/supabase/types.ts` - Tipos atualizados
- `src/App.tsx` - Novas rotas
- `src/components/Header.tsx` - Menu admin
- `src/pages/Dashboard.tsx` - Visão administrativa

---

## Hook usePermissions

```typescript
const {
  // Estado
  loading,
  error,
  
  // Dados do usuário
  userData,
  roles,
  primaryRole,
  
  // Informações de jurisdição
  churchId,
  churchName,
  associationId,
  associationName,
  unionId,
  unionName,
  
  // Verificações de role
  isAdminMaster,
  isAdminUniao,
  isAdminAssociacao,
  isAdmin,
  
  // Funções
  hasRole,
  hasAnyRole,
  canManageRole,
  canAccessChurch,
  canAccessAssociation,
  getAccessibleChurches,
  refreshPermissions,
  getRoleLabel,
  primaryRoleLabel,
} = usePermissions();
```

---

## Componentes de Proteção

### RoleGuard (para rotas)

```tsx
// Apenas admins
<RoleGuard requireAdmin>
  <AdminPage />
</RoleGuard>

// Roles específicas
<RoleGuard allowedRoles={['admin_master', 'admin_uniao']}>
  <UnionPage />
</RoleGuard>
```

### RoleContent (para conteúdo condicional)

```tsx
<RoleContent allowedRoles={['admin_master']}>
  <DeleteButton />
</RoleContent>
```

---

## Rotas Adicionadas

| Rota | Componente | Acesso |
|------|------------|--------|
| `/admin/usuarios` | UserManagement | Admins apenas |

---

## Trigger de Primeiro Usuário

O primeiro usuário cadastrado no sistema recebe automaticamente a role `admin_master`.

---

## Como Testar

1. Acesse `/auth` e crie uma nova conta
2. O primeiro usuário será admin_master automaticamente
3. Acesse `/dashboard` - verá menu "Admin"
4. Acesse `/admin/usuarios` para gerenciar usuários

---

## Próxima Sprint

### Sprint 3: CMS Completo (5-7 dias)

Tarefas:
1. Criar tabelas CMS no Supabase
2. Implementar editor de conteúdo
3. Gerenciamento de banners
4. Sistema de notícias/avisos
5. Galeria de mídia
6. Eventos/missões

---

## Observações Importantes

1. **Primeiro Usuário:** Recebe admin_master automaticamente
2. **Hierarquia:** Admin só pode criar roles inferiores à sua
3. **RLS:** Todas as tabelas têm Row Level Security ativo
4. **Jurisdição:** Cada admin tem acesso apenas à sua jurisdição
