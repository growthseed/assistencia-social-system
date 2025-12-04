import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { CMSStatistic } from '@/integrations/supabase/types';
import { RoleGuard } from '@/components/RoleGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  Plus, 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  BarChart3,
  Eye,
  EyeOff,
  Loader2,
  ArrowUp,
  ArrowDown,
  Users,
  Heart,
  MapPin,
  Calendar,
  Church,
  Home,
  TrendingUp
} from 'lucide-react';

const ICON_OPTIONS = [
  { value: 'Users', label: 'Usuários', icon: Users },
  { value: 'Heart', label: 'Coração', icon: Heart },
  { value: 'MapPin', label: 'Localização', icon: MapPin },
  { value: 'Calendar', label: 'Calendário', icon: Calendar },
  { value: 'Church', label: 'Igreja', icon: Church },
  { value: 'Home', label: 'Casa', icon: Home },
  { value: 'TrendingUp', label: 'Crescimento', icon: TrendingUp },
  { value: 'BarChart3', label: 'Gráfico', icon: BarChart3 },
];

const getIconComponent = (iconName: string | null) => {
  const found = ICON_OPTIONS.find(opt => opt.value === iconName);
  return found?.icon || BarChart3;
};

const StatisticsManagement = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [statistics, setStatistics] = useState<CMSStatistic[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingStat, setEditingStat] = useState<CMSStatistic | null>(null);
  const [deletingStat, setDeletingStat] = useState<CMSStatistic | null>(null);
  
  const [form, setForm] = useState({
    key: '',
    label: '',
    value: '',
    icon: 'Users',
    is_active: true,
  });

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cms_statistics')
        .select('*')
        .order('display_order', { ascending: true });
      
      if (error) throw error;
      setStatistics(data || []);
    } catch (error: any) {
      toast({
        title: 'Erro ao carregar estatísticas',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const generateKey = (label: string) => {
    return label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '_')
      .trim();
  };

  const openCreateDialog = () => {
    setEditingStat(null);
    setForm({
      key: '',
      label: '',
      value: '',
      icon: 'Users',
      is_active: true,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: CMSStatistic) => {
    setEditingStat(item);
    setForm({
      key: item.key,
      label: item.label,
      value: item.value.toString(),
      icon: item.icon || 'Users',
      is_active: item.is_active,
    });
    setIsDialogOpen(true);
  };

  const handleLabelChange = (label: string) => {
    setForm(prev => ({
      ...prev,
      label,
      key: editingStat ? prev.key : generateKey(label),
    }));
  };

  const handleSave = async () => {
    if (!form.label.trim() || !form.value) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Label e valor são obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      const key = form.key || generateKey(form.label);
      
      if (editingStat) {
        const { error } = await supabase
          .from('cms_statistics')
          .update({
            key,
            label: form.label,
            value: parseInt(form.value),
            icon: form.icon,
            is_active: form.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingStat.id);
        
        if (error) throw error;
        
        toast({
          title: 'Estatística atualizada',
          description: 'A estatística foi atualizada com sucesso.',
        });
      } else {
        const maxOrder = Math.max(...statistics.map(s => s.display_order), 0);
        
        const { error } = await supabase
          .from('cms_statistics')
          .insert({
            key,
            label: form.label,
            value: parseInt(form.value),
            icon: form.icon,
            is_active: form.is_active,
            display_order: maxOrder + 1,
          });
        
        if (error) throw error;
        
        toast({
          title: 'Estatística criada',
          description: 'A nova estatística foi criada com sucesso.',
        });
      }
      
      setIsDialogOpen(false);
      loadStatistics();
    } catch (error: any) {
      toast({
        title: 'Erro ao salvar',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingStat) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('cms_statistics')
        .delete()
        .eq('id', deletingStat.id);
      
      if (error) throw error;
      
      toast({
        title: 'Estatística excluída',
        description: 'A estatística foi excluída com sucesso.',
      });
      
      setIsDeleteDialogOpen(false);
      setDeletingStat(null);
      loadStatistics();
    } catch (error: any) {
      toast({
        title: 'Erro ao excluir',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item: CMSStatistic) => {
    try {
      const { error } = await supabase
        .from('cms_statistics')
        .update({ is_active: !item.is_active })
        .eq('id', item.id);
      
      if (error) throw error;
      loadStatistics();
    } catch (error: any) {
      toast({
        title: 'Erro ao atualizar',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const moveOrder = async (item: CMSStatistic, direction: 'up' | 'down') => {
    const currentIndex = statistics.findIndex(s => s.id === item.id);
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    if (targetIndex < 0 || targetIndex >= statistics.length) return;
    
    const targetItem = statistics[targetIndex];
    
    try {
      await Promise.all([
        supabase.from('cms_statistics').update({ display_order: targetItem.display_order }).eq('id', item.id),
        supabase.from('cms_statistics').update({ display_order: item.display_order }).eq('id', targetItem.id),
      ]);
      
      loadStatistics();
    } catch (error: any) {
      toast({
        title: 'Erro ao reordenar',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace('.0', '') + 'k+';
    }
    return num.toString() + '+';
  };

  return (
    <RoleGuard requireAdmin>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin/cms')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-heading font-bold">Gerenciar Estatísticas</h1>
              <p className="text-muted-foreground">Configure os números exibidos na página inicial</p>
            </div>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Estatística
            </Button>
          </div>

          {/* Preview */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Visualização</CardTitle>
              <CardDescription>Como as estatísticas aparecem na página inicial</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {statistics.filter(s => s.is_active).map((stat) => {
                  const IconComponent = getIconComponent(stat.icon);
                  return (
                    <div 
                      key={stat.id}
                      className="text-center p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border"
                    >
                      <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary mb-2">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div className="text-2xl font-bold text-primary">
                        {formatNumber(stat.value)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {stat.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Lista */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Estatísticas Cadastradas
              </CardTitle>
              <CardDescription>
                {statistics.length} estatística(s) cadastrada(s)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : statistics.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhuma estatística cadastrada</p>
                  <Button variant="link" onClick={openCreateDialog}>
                    Criar primeira estatística
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Ordem</TableHead>
                      <TableHead>Label</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Ícone</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-24">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {statistics.map((item, index) => {
                      const IconComponent = getIconComponent(item.icon);
                      return (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="flex flex-col">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                disabled={index === 0}
                                onClick={() => moveOrder(item, 'up')}
                              >
                                <ArrowUp className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                disabled={index === statistics.length - 1}
                                onClick={() => moveOrder(item, 'down')}
                              >
                                <ArrowDown className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{item.label}</TableCell>
                          <TableCell>{item.value.toLocaleString('pt-BR')}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <IconComponent className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">{item.icon}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleActive(item)}
                              className={item.is_active ? 'text-green-600' : 'text-muted-foreground'}
                            >
                              {item.is_active ? (
                                <>
                                  <Eye className="h-4 w-4 mr-1" />
                                  Ativo
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-4 w-4 mr-1" />
                                  Inativo
                                </>
                              )}
                            </Button>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openEditDialog(item)}>
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setDeletingStat(item);
                                    setIsDeleteDialogOpen(true);
                                  }}
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Excluir
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Dialog de Criar/Editar */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>
                {editingStat ? 'Editar Estatística' : 'Nova Estatística'}
              </DialogTitle>
              <DialogDescription>
                {editingStat 
                  ? 'Atualize as informações da estatística'
                  : 'Preencha as informações da nova estatística'}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="label">Label *</Label>
                <Input
                  id="label"
                  value={form.label}
                  onChange={(e) => handleLabelChange(e.target.value)}
                  placeholder="Ex: Famílias Atendidas"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="value">Valor *</Label>
                <Input
                  id="value"
                  type="number"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder="Ex: 1200"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="icon">Ícone</Label>
                <Select 
                  value={form.icon} 
                  onValueChange={(value) => setForm({ ...form, icon: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ICON_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                          <opt.icon className="h-4 w-4" />
                          {opt.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center gap-2">
                <Switch
                  id="is_active"
                  checked={form.is_active}
                  onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                />
                <Label htmlFor="is_active">Estatística ativa</Label>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingStat ? 'Salvar' : 'Criar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog de Exclusão */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirmar Exclusão</DialogTitle>
              <DialogDescription>
                Tem certeza que deseja excluir "{deletingStat?.label}"?
                Esta ação não pode ser desfeita.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                Cancelar
              </Button>
              <Button variant="destructive" onClick={handleDelete} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Excluir
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </RoleGuard>
  );
};

export default StatisticsManagement;
