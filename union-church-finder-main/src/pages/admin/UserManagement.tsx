import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { RoleGuard } from '@/components/RoleGuard';
import { usePermissions } from '@/hooks/usePermissions';
import { supabase } from '@/integrations/supabase/client';
import { 
  AppRole, 
  ROLE_LABELS, 
  ROLE_HIERARCHY 
} from '@/integrations/supabase/types';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  UserPlus, 
  Search, 
  Shield, 
  Church, 
  Loader2,
  Trash2,
  MoreHorizontal
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface UserWithRoles {
  id: string;
  email: string;
  full_name: string;
  church_id: string | null;
  church_name?: string;
  association_name?: string;
  created_at: string;
  roles: {
    id: string;
    role: AppRole;
    jurisdiction_type: string | null;
    jurisdiction_id: string | null;
  }[];
}

interface ChurchData {
  id: string;
  name: string;
  city: string;
  state: string;
  association_id: string | null;
}

interface AssociationData {
  id: string;
  name: string;
  state_code: string;
  union_id: string | null;
}

interface UnionData {
  id: string;
  name: string;
}

const UserManagement = () => {
  const { toast } = useToast();
  const { primaryRole, canManageRole } = usePermissions();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [churches, setChurches] = useState<ChurchData[]>([]);
  const [associations, setAssociations] = useState<AssociationData[]>([]);
  const [unions, setUnions] = useState<UnionData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    email: '',
    password: '',
    fullName: '',
    churchId: '',
    role: '' as AppRole | '',
  });
  const [isCreating, setIsCreating] = useState(false);

  const [isEditRoleDialogOpen, setIsEditRoleDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null);
  const [editRoleForm, setEditRoleForm] = useState({
    role: '' as AppRole | '',
    jurisdictionType: '' as 'church' | 'association' | 'union' | '',
    jurisdictionId: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          id,
          email,
          full_name,
          church_id,
          created_at,
          churches (
            name,
            associations (
              name
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');

      if (rolesError) throw rolesError;

      const usersWithRoles: UserWithRoles[] = (profilesData || []).map((profile: any) => ({
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        church_id: profile.church_id,
        church_name: profile.churches?.name,
        association_name: profile.churches?.associations?.name,
        created_at: profile.created_at,
        roles: (rolesData || []).filter((r: any) => r.user_id === profile.id),
      }));

      setUsers(usersWithRoles);

      const { data: churchesData } = await supabase.from('churches').select('*').order('name');
      setChurches(churchesData || []);

      const { data: associationsData } = await supabase.from('associations').select('*').order('name');
      setAssociations(associationsData || []);

      const { data: unionsData } = await supabase.from('unions').select('*').order('name');
      setUnions(unionsData || []);

    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao carregar dados',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.church_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAssignableRoles = (): AppRole[] => {
    if (!primaryRole) return [];
    return ROLE_HIERARCHY[primaryRole] || [];
  };

  const handleCreateUser = async () => {
    if (!newUserForm.email || !newUserForm.password || !newUserForm.fullName) {
      toast({
        title: 'Erro',
        description: 'Preencha todos os campos obrigatórios',
        variant: 'destructive',
      });
      return;
    }

    setIsCreating(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newUserForm.email,
        password: newUserForm.password,
        options: {
          data: {
            full_name: newUserForm.fullName,
          },
        },
      });

      if (authError) throw authError;

      if (authData.user) {
        if (newUserForm.churchId) {
          await supabase
            .from('profiles')
            .update({ church_id: newUserForm.churchId })
            .eq('id', authData.user.id);
        }

        if (newUserForm.role) {
          await supabase.from('user_roles').insert({
            user_id: authData.user.id,
            role: newUserForm.role,
            jurisdiction_type: null,
            jurisdiction_id: null,
          });
        }

        toast({
          title: 'Sucesso',
          description: 'Usuário criado! Um email de confirmação foi enviado.',
        });

        setIsCreateDialogOpen(false);
        setNewUserForm({ email: '', password: '', fullName: '', churchId: '', role: '' });
        loadData();
      }
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao criar usuário',
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleSaveRole = async () => {
    if (!selectedUser || !editRoleForm.role) return;

    try {
      const existingRole = selectedUser.roles.find(r => r.role === editRoleForm.role);

      if (existingRole) {
        await supabase
          .from('user_roles')
          .update({
            jurisdiction_type: editRoleForm.jurisdictionType || null,
            jurisdiction_id: editRoleForm.jurisdictionId || null,
          })
          .eq('id', existingRole.id);
      } else {
        await supabase.from('user_roles').insert({
          user_id: selectedUser.id,
          role: editRoleForm.role,
          jurisdiction_type: editRoleForm.jurisdictionType || null,
          jurisdiction_id: editRoleForm.jurisdictionId || null,
        });
      }

      toast({ title: 'Sucesso', description: 'Permissão atualizada!' });
      setIsEditRoleDialogOpen(false);
      setSelectedUser(null);
      loadData();
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao atualizar permissão',
        variant: 'destructive',
      });
    }
  };

  const handleRemoveRole = async (roleId: string) => {
    try {
      await supabase.from('user_roles').delete().eq('id', roleId);
      toast({ title: 'Sucesso', description: 'Permissão removida!' });
      loadData();
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Erro ao remover permissão',
        variant: 'destructive',
      });
    }
  };

  const renderRoleBadge = (role: AppRole) => {
    const variants: Record<AppRole, string> = {
      admin_master: 'bg-red-500/10 text-red-600 border-red-200',
      admin_uniao: 'bg-purple-500/10 text-purple-600 border-purple-200',
      admin_associacao: 'bg-blue-500/10 text-blue-600 border-blue-200',
      uniao: 'bg-purple-500/10 text-purple-600 border-purple-200',
      associacao: 'bg-blue-500/10 text-blue-600 border-blue-200',
      igreja: 'bg-green-500/10 text-green-600 border-green-200',
    };

    return (
      <Badge variant="outline" className={variants[role]}>
        {ROLE_LABELS[role]}
      </Badge>
    );
  };

  return (
    <RoleGuard requireAdmin>
      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" />
                Gerenciar Usuários
              </h1>
              <p className="text-muted-foreground mt-1">
                Gerencie os usuários e suas permissões no sistema
              </p>
            </div>

            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  Novo Usuário
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Criar Novo Usuário</DialogTitle>
                  <DialogDescription>
                    Preencha os dados para criar um novo usuário no sistema.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Nome Completo *</Label>
                    <Input
                      id="fullName"
                      value={newUserForm.fullName}
                      onChange={(e) => setNewUserForm({ ...newUserForm, fullName: e.target.value })}
                      placeholder="Nome do usuário"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newUserForm.email}
                      onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                      placeholder="email@exemplo.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Senha *</Label>
                    <Input
                      id="password"
                      type="password"
                      value={newUserForm.password}
                      onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                      placeholder="Mínimo 6 caracteres"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="church">Igreja</Label>
                    <Select
                      value={newUserForm.churchId}
                      onValueChange={(value) => setNewUserForm({ ...newUserForm, churchId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma igreja" />
                      </SelectTrigger>
                      <SelectContent>
                        {churches.map((church) => (
                          <SelectItem key={church.id} value={church.id}>
                            {church.name} - {church.city}/{church.state}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Permissão</Label>
                    <Select
                      value={newUserForm.role}
                      onValueChange={(value) => setNewUserForm({ ...newUserForm, role: value as AppRole })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma permissão" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAssignableRoles().map((role) => (
                          <SelectItem key={role} value={role}>
                            {ROLE_LABELS[role]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleCreateUser} disabled={isCreating}>
                    {isCreating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Criando...
                      </>
                    ) : (
                      'Criar Usuário'
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Barra de busca */}
          <Card className="mb-6">
            <CardContent className="py-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome, email ou igreja..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Tabela de usuários */}
          <Card>
            <CardHeader>
              <CardTitle>Usuários Cadastrados</CardTitle>
              <CardDescription>
                {filteredUsers.length} usuário(s) encontrado(s)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Igreja</TableHead>
                        <TableHead>Permissões</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            Nenhum usuário encontrado
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.full_name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                              {user.church_name ? (
                                <div className="flex items-center gap-2">
                                  <Church className="w-4 h-4 text-muted-foreground" />
                                  <div>
                                    <div className="text-sm">{user.church_name}</div>
                                    {user.association_name && (
                                      <div className="text-xs text-muted-foreground">
                                        {user.association_name}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {user.roles.length > 0 ? (
                                  user.roles.map((role) => (
                                    <div key={role.id}>
                                      {renderRoleBadge(role.role)}
                                    </div>
                                  ))
                                ) : (
                                  <span className="text-muted-foreground text-sm">Usuário comum</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Ações</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={() => {
                                      setSelectedUser(user);
                                      setEditRoleForm({
                                        role: user.roles[0]?.role || '',
                                        jurisdictionType: (user.roles[0]?.jurisdiction_type as any) || '',
                                        jurisdictionId: user.roles[0]?.jurisdiction_id || '',
                                      });
                                      setIsEditRoleDialogOpen(true);
                                    }}
                                  >
                                    <Shield className="w-4 h-4 mr-2" />
                                    Gerenciar Permissões
                                  </DropdownMenuItem>
                                  {user.roles.map((role) => (
                                    canManageRole(role.role) && (
                                      <DropdownMenuItem
                                        key={role.id}
                                        onClick={() => handleRemoveRole(role.id)}
                                        className="text-destructive"
                                      >
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Remover {ROLE_LABELS[role.role]}
                                      </DropdownMenuItem>
                                    )
                                  ))}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dialog de edição de role */}
          <Dialog open={isEditRoleDialogOpen} onOpenChange={setIsEditRoleDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Gerenciar Permissões</DialogTitle>
                <DialogDescription>
                  Definir permissões para {selectedUser?.full_name}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Permissão</Label>
                  <Select
                    value={editRoleForm.role}
                    onValueChange={(value) => setEditRoleForm({ ...editRoleForm, role: value as AppRole })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma permissão" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAssignableRoles().map((role) => (
                        <SelectItem key={role} value={role}>
                          {ROLE_LABELS[role]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {(editRoleForm.role === 'admin_associacao' || editRoleForm.role === 'associacao') && (
                  <div className="space-y-2">
                    <Label>Associação</Label>
                    <Select
                      value={editRoleForm.jurisdictionId}
                      onValueChange={(value) => setEditRoleForm({ 
                        ...editRoleForm, 
                        jurisdictionId: value,
                        jurisdictionType: 'association'
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma associação" />
                      </SelectTrigger>
                      <SelectContent>
                        {associations.map((assoc) => (
                          <SelectItem key={assoc.id} value={assoc.id}>
                            {assoc.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {(editRoleForm.role === 'admin_uniao' || editRoleForm.role === 'uniao') && (
                  <div className="space-y-2">
                    <Label>União</Label>
                    <Select
                      value={editRoleForm.jurisdictionId}
                      onValueChange={(value) => setEditRoleForm({ 
                        ...editRoleForm, 
                        jurisdictionId: value,
                        jurisdictionType: 'union'
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma união" />
                      </SelectTrigger>
                      <SelectContent>
                        {unions.map((union) => (
                          <SelectItem key={union.id} value={union.id}>
                            {union.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditRoleDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveRole}>
                  Salvar Permissão
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </RoleGuard>
  );
};

export default UserManagement;
