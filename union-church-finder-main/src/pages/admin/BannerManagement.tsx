import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { CMSBanner } from '@/integrations/supabase/types';
import { RoleGuard } from '@/components/RoleGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  Plus, 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  GripVertical,
  Image,
  Eye,
  EyeOff,
  Loader2,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

const BannerManagement = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [banners, setBanners] = useState<CMSBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<CMSBanner | null>(null);
  const [deletingBanner, setDeletingBanner] = useState<CMSBanner | null>(null);
  
  // Form state
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    image_url: '',
    button_text: '',
    button_url: '',
    is_active: true,
  });

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cms_banners')
        .select('*')
        .order('display_order', { ascending: true });
      
      if (error) throw error;
      setBanners(data || []);
    } catch (error: any) {
      toast({
        title: 'Erro ao carregar banners',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const openCreateDialog = () => {
    setEditingBanner(null);
    setForm({
      title: '',
      subtitle: '',
      image_url: '',
      button_text: '',
      button_url: '',
      is_active: true,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (banner: CMSBanner) => {
    setEditingBanner(banner);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle || '',
      image_url: banner.image_url || '',
      button_text: banner.button_text || '',
      button_url: banner.button_url || '',
      is_active: banner.is_active,
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast({
        title: 'Título obrigatório',
        description: 'Por favor, informe o título do banner.',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      if (editingBanner) {
        // Atualizar
        const { error } = await supabase
          .from('cms_banners')
          .update({
            title: form.title,
            subtitle: form.subtitle || null,
            image_url: form.image_url || null,
            button_text: form.button_text || null,
            button_url: form.button_url || null,
            is_active: form.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingBanner.id);
        
        if (error) throw error;
        
        toast({
          title: 'Banner atualizado',
          description: 'O banner foi atualizado com sucesso.',
        });
      } else {
        // Criar novo
        const maxOrder = Math.max(...banners.map(b => b.display_order), 0);
        
        const { error } = await supabase
          .from('cms_banners')
          .insert({
            title: form.title,
            subtitle: form.subtitle || null,
            image_url: form.image_url || null,
            button_text: form.button_text || null,
            button_url: form.button_url || null,
            is_active: form.is_active,
            display_order: maxOrder + 1,
          });
        
        if (error) throw error;
        
        toast({
          title: 'Banner criado',
          description: 'O novo banner foi criado com sucesso.',
        });
      }
      
      setIsDialogOpen(false);
      loadBanners();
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
    if (!deletingBanner) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('cms_banners')
        .delete()
        .eq('id', deletingBanner.id);
      
      if (error) throw error;
      
      toast({
        title: 'Banner excluído',
        description: 'O banner foi excluído com sucesso.',
      });
      
      setIsDeleteDialogOpen(false);
      setDeletingBanner(null);
      loadBanners();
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

  const toggleActive = async (banner: CMSBanner) => {
    try {
      const { error } = await supabase
        .from('cms_banners')
        .update({ is_active: !banner.is_active })
        .eq('id', banner.id);
      
      if (error) throw error;
      loadBanners();
    } catch (error: any) {
      toast({
        title: 'Erro ao atualizar',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const moveOrder = async (banner: CMSBanner, direction: 'up' | 'down') => {
    const currentIndex = banners.findIndex(b => b.id === banner.id);
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    if (targetIndex < 0 || targetIndex >= banners.length) return;
    
    const targetBanner = banners[targetIndex];
    
    try {
      await Promise.all([
        supabase.from('cms_banners').update({ display_order: targetBanner.display_order }).eq('id', banner.id),
        supabase.from('cms_banners').update({ display_order: banner.display_order }).eq('id', targetBanner.id),
      ]);
      
      loadBanners();
    } catch (error: any) {
      toast({
        title: 'Erro ao reordenar',
        description: error.message,
        variant: 'destructive',
      });
    }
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
              <h1 className="text-2xl font-heading font-bold">Gerenciar Banners</h1>
              <p className="text-muted-foreground">Gerencie os slides do carrossel da página inicial</p>
            </div>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Banner
            </Button>
          </div>

          {/* Lista de Banners */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="h-5 w-5" />
                Banners Cadastrados
              </CardTitle>
              <CardDescription>
                Arraste para reordenar ou use as setas para alterar a posição
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : banners.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Image className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhum banner cadastrado</p>
                  <Button variant="link" onClick={openCreateDialog}>
                    Criar primeiro banner
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">Ordem</TableHead>
                      <TableHead>Título</TableHead>
                      <TableHead>Subtítulo</TableHead>
                      <TableHead className="w-24">Status</TableHead>
                      <TableHead className="w-32">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {banners.map((banner, index) => (
                      <TableRow key={banner.id}>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                            <div className="flex flex-col">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                disabled={index === 0}
                                onClick={() => moveOrder(banner, 'up')}
                              >
                                <ArrowUp className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                disabled={index === banners.length - 1}
                                onClick={() => moveOrder(banner, 'down')}
                              >
                                <ArrowDown className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{banner.title}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {banner.subtitle || '-'}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleActive(banner)}
                            className={banner.is_active ? 'text-green-600' : 'text-muted-foreground'}
                          >
                            {banner.is_active ? (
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
                              <DropdownMenuItem onClick={() => openEditDialog(banner)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => {
                                  setDeletingBanner(banner);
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
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Dialog de Criar/Editar */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingBanner ? 'Editar Banner' : 'Novo Banner'}
              </DialogTitle>
              <DialogDescription>
                {editingBanner 
                  ? 'Atualize as informações do banner'
                  : 'Preencha as informações do novo banner'}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Ex: Bem-vindo ao Bom Samaritano"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="subtitle">Subtítulo</Label>
                <Textarea
                  id="subtitle"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="Descrição breve do banner"
                  rows={2}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="image_url">URL da Imagem</Label>
                <Input
                  id="image_url"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://exemplo.com/imagem.jpg"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="button_text">Texto do Botão</Label>
                  <Input
                    id="button_text"
                    value={form.button_text}
                    onChange={(e) => setForm({ ...form, button_text: e.target.value })}
                    placeholder="Saiba Mais"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="button_url">Link do Botão</Label>
                  <Input
                    id="button_url"
                    value={form.button_url}
                    onChange={(e) => setForm({ ...form, button_url: e.target.value })}
                    placeholder="#sobre"
                  />
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Switch
                  id="is_active"
                  checked={form.is_active}
                  onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                />
                <Label htmlFor="is_active">Banner ativo</Label>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingBanner ? 'Salvar' : 'Criar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog de Confirmação de Exclusão */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirmar Exclusão</DialogTitle>
              <DialogDescription>
                Tem certeza que deseja excluir o banner "{deletingBanner?.title}"?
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

export default BannerManagement;
