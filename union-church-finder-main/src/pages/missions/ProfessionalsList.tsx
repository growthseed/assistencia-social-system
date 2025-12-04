import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Stethoscope, Plus, Search, Phone, Mail, Edit, Trash2,
  Loader2, Filter, ArrowLeft, UserPlus, Award
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Profession {
  id: string;
  name: string;
  category: string;
}

interface Professional {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  registration_number: string;
  is_active: boolean;
  profession_id: string;
  professions: { name: string; category: string };
  churches: { name: string };
}

interface Church {
  id: string;
  name: string;
}

const CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  saude: { label: 'Saúde', color: 'bg-green-100 text-green-800' },
  juridico: { label: 'Jurídico', color: 'bg-blue-100 text-blue-800' },
  social: { label: 'Social', color: 'bg-purple-100 text-purple-800' },
  educacao: { label: 'Educação', color: 'bg-amber-100 text-amber-800' },
  estetica: { label: 'Estética', color: 'bg-pink-100 text-pink-800' },
  outros: { label: 'Outros', color: 'bg-gray-100 text-gray-800' },
};

const ProfessionalsList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { churchId } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [professions, setProfessions] = useState<Profession[]>([]);
  const [churches, setChurches] = useState<Church[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', whatsapp: '',
    registration_number: '', profession_id: '', church_id: ''
  });
  const [showProfessionModal, setShowProfessionModal] = useState(false);
  const [newProfession, setNewProfession] = useState({ name: '', category: 'outros' });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [profRes, churchRes, profsRes] = await Promise.all([
          supabase.from('professions').select('*').order('name'),
          supabase.from('churches').select('id, name').order('name'),
          supabase.from('mission_professionals').select(`
            *, professions (name, category), churches (name)
          `).order('name')
        ]);
        
        setProfessions(profRes.data || []);
        setChurches(churchRes.data || []);
        setProfessionals(profsRes.data as Professional[] || []);
      } catch (error) {
        console.error('Erro:', error);
        toast.error('Erro ao carregar dados');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const formatPhone = (value: string) => {
    const n = value.replace(/\D/g, '');
    if (n.length <= 2) return n;
    if (n.length <= 7) return `(${n.slice(0,2)}) ${n.slice(2)}`;
    return `(${n.slice(0,2)}) ${n.slice(2,7)}-${n.slice(7,11)}`;
  };

  const handleEdit = (prof: Professional) => {
    setFormData({
      name: prof.name, email: prof.email || '', phone: prof.phone || '',
      whatsapp: prof.whatsapp || '', registration_number: prof.registration_number || '',
      profession_id: prof.profession_id, church_id: ''
    });
    setEditingId(prof.id);
    setShowModal(true);
  };

  const handleNew = () => {
    setFormData({ name: '', email: '', phone: '', whatsapp: '',
      registration_number: '', profession_id: '', church_id: churchId || '' });
    setEditingId(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.profession_id) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }
    if (!formData.church_id && !editingId) {
      toast.error('Selecione a igreja');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await supabase.from('mission_professionals').update({
          name: formData.name, email: formData.email || null,
          phone: formData.phone || null, whatsapp: formData.whatsapp || null,
          registration_number: formData.registration_number || null,
          profession_id: formData.profession_id
        }).eq('id', editingId);
        toast.success('Profissional atualizado!');
      } else {
        await supabase.from('mission_professionals').insert({
          name: formData.name, email: formData.email || null,
          phone: formData.phone || null, whatsapp: formData.whatsapp || null,
          registration_number: formData.registration_number || null,
          profession_id: formData.profession_id, church_id: formData.church_id,
          created_by: user?.id
        });
        toast.success('Profissional cadastrado!');
      }
      setShowModal(false);
      const { data } = await supabase.from('mission_professionals')
        .select(`*, professions (name, category), churches (name)`).order('name');
      setProfessionals(data as Professional[] || []);
    } catch (error) {
      console.error('Erro:', error);
      toast.error('Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este profissional?')) return;
    try {
      await supabase.from('mission_professionals').delete().eq('id', id);
      setProfessionals(prev => prev.filter(p => p.id !== id));
      toast.success('Excluído!');
    } catch (error) {
      toast.error('Erro ao excluir');
    }
  };

  const handleAddProfession = async () => {
    if (!newProfession.name.trim()) return;
    try {
      const { data } = await supabase.from('professions').insert({
        name: newProfession.name, category: newProfession.category, is_custom: true
      }).select().single();
      setProfessions(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
      setNewProfession({ name: '', category: 'outros' });
      setShowProfessionModal(false);
      toast.success('Profissão adicionada!');
    } catch (error) {
      toast.error('Erro ao adicionar');
    }
  };

  const filtered = professionals.filter(p => {
    const matchSearch = !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.professions?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = categoryFilter === 'all' || p.professions?.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const statsByCategory = professions.reduce((acc, p) => {
    const cat = p.category || 'outros';
    acc[cat] = professionals.filter(pr => pr.professions?.category === cat).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => navigate('/missoes')} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />Voltar
          </Button>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-3">
                <Stethoscope className="w-8 h-8 text-primary" />Profissionais Voluntários
              </h1>
              <p className="text-muted-foreground">Cadastre profissionais para as missões</p>
            </div>
            <div className="flex gap-2">
              <Dialog open={showProfessionModal} onOpenChange={setShowProfessionModal}>
                <DialogTrigger asChild>
                  <Button variant="outline"><Plus className="w-4 h-4 mr-2" />Nova Profissão</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Adicionar Profissão</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Nome</Label>
                      <Input value={newProfession.name} onChange={(e) => setNewProfession(p => ({ ...p, name: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Categoria</Label>
                      <Select value={newProfession.category} onValueChange={(v) => setNewProfession(p => ({ ...p, category: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                            <SelectItem key={k} value={k}>{v.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowProfessionModal(false)}>Cancelar</Button>
                    <Button onClick={handleAddProfession}>Adicionar</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button onClick={handleNew}><UserPlus className="w-4 h-4 mr-2" />Novo Profissional</Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <Card className="border-0 shadow-sm"><CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{professionals.length}</p>
            <p className="text-sm text-muted-foreground">Total</p>
          </CardContent></Card>
          {Object.entries(CATEGORY_LABELS).slice(0, 5).map(([k, v]) => (
            <Card key={k} className="border-0 shadow-sm"><CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">{statsByCategory[k] || 0}</p>
              <p className="text-sm text-muted-foreground">{v.label}</p>
            </CardContent></Card>
          ))}
        </div>

        <Card className="border-0 shadow-sm mb-6"><CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent></Card>

        <Card className="border-0 shadow-sm"><CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <Stethoscope className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">Nenhum profissional</p>
              <Button onClick={handleNew}><Plus className="w-4 h-4 mr-2" />Cadastrar</Button>
            </div>
          ) : (
            <Table>
              <TableHeader><TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Profissão</TableHead>
                <TableHead>Registro</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Igreja</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell><Badge className={CATEGORY_LABELS[p.professions?.category]?.color}>{p.professions?.name}</Badge></TableCell>
                    <TableCell>{p.registration_number || '-'}</TableCell>
                    <TableCell>
                      {p.phone && <div className="flex items-center gap-1 text-sm"><Phone className="w-3 h-3" />{p.phone}</div>}
                      {p.email && <div className="flex items-center gap-1 text-sm"><Mail className="w-3 h-3" />{p.email}</div>}
                    </TableCell>
                    <TableCell>{p.churches?.name}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(p)}><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)} className="text-red-600"><Trash2 className="w-4 h-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent></Card>

        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Editar' : 'Novo'} Profissional</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2"><Label>Nome *</Label>
                <Input value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="space-y-2"><Label>Profissão *</Label>
                <Select value={formData.profession_id} onValueChange={(v) => setFormData(p => ({ ...p, profession_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{professions.map(pr => (
                    <SelectItem key={pr.id} value={pr.id}>{pr.name}</SelectItem>
                  ))}</SelectContent>
                </Select>
              </div>
              {!editingId && (
                <div className="space-y-2"><Label>Igreja *</Label>
                  <Select value={formData.church_id} onValueChange={(v) => setFormData(p => ({ ...p, church_id: v }))}>
                    <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>{churches.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}</SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-2"><Label>Registro (CRM, OAB...)</Label>
                <Input value={formData.registration_number} onChange={(e) => setFormData(p => ({ ...p, registration_number: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Telefone</Label>
                  <Input value={formData.phone} onChange={(e) => setFormData(p => ({ ...p, phone: formatPhone(e.target.value) }))} maxLength={15} />
                </div>
                <div className="space-y-2"><Label>WhatsApp</Label>
                  <Input value={formData.whatsapp} onChange={(e) => setFormData(p => ({ ...p, whatsapp: formatPhone(e.target.value) }))} maxLength={15} />
                </div>
              </div>
              <div className="space-y-2"><Label>E-mail</Label>
                <Input type="email" value={formData.email} onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowModal(false)}>Cancelar</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Salvando...</> : 'Salvar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default ProfessionalsList;
