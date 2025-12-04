import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Heart, 
  ArrowLeft,
  MapPin, 
  Calendar,
  Users,
  Edit,
  Loader2,
  FileText,
  Building2,
  Clock,
  CheckCircle,
  XCircle,
  UserPlus,
  Stethoscope,
  Phone,
  Mail,
  Star
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Mission {
  id: string;
  name: string;
  description: string;
  location: string;
  city: string;
  state: string;
  mission_date: string;
  end_date: string | null;
  status: string;
  organized_by: string;
  created_at: string;
  churches?: { id: string; name: string } | null;
  associations?: { id: string; name: string } | null;
  unions?: { id: string; name: string } | null;
}

interface MissionVolunteer {
  id: string;
  role: string;
  status: string;
  notes: string | null;
  attended: boolean | null;
  performance_rating: number | null;
  feedback: string | null;
  invited_at: string;
  confirmed_at: string | null;
  volunteer: {
    id: string;
    name: string;
    email: string;
    cellphone: string;
    city: string;
    state: string;
    profession_name: string | null;
  };
}

interface AvailableVolunteer {
  id: string;
  name: string;
  email: string;
  cellphone: string;
  city: string;
  state: string;
  profession_name: string | null;
  profession_category: string | null;
  previous_mission_experience: boolean;
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: any }> = {
  planejada: { label: 'Planejada', color: 'bg-blue-100 text-blue-800', icon: Clock },
  em_andamento: { label: 'Em Andamento', color: 'bg-amber-100 text-amber-800', icon: Heart },
  concluida: { label: 'Concluída', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  cancelada: { label: 'Cancelada', color: 'bg-red-100 text-red-800', icon: XCircle },
};

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  voluntario: { label: 'Voluntário', color: 'bg-gray-100 text-gray-800' },
  coordenador: { label: 'Coordenador', color: 'bg-purple-100 text-purple-800' },
  lider_equipe: { label: 'Líder de Equipe', color: 'bg-blue-100 text-blue-800' },
  apoio: { label: 'Apoio', color: 'bg-green-100 text-green-800' },
};

const VOLUNTEER_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  convidado: { label: 'Convidado', color: 'bg-yellow-100 text-yellow-800' },
  confirmado: { label: 'Confirmado', color: 'bg-green-100 text-green-800' },
  cancelado: { label: 'Cancelado', color: 'bg-red-100 text-red-800' },
  presente: { label: 'Presente', color: 'bg-blue-100 text-blue-800' },
  ausente: { label: 'Ausente', color: 'bg-gray-100 text-gray-800' },
};

const MissionView = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { isAdmin } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [mission, setMission] = useState<Mission | null>(null);
  const [volunteers, setVolunteers] = useState<MissionVolunteer[]>([]);
  const [availableVolunteers, setAvailableVolunteers] = useState<AvailableVolunteer[]>([]);
  
  // Modal de adicionar voluntário
  const [showAddVolunteer, setShowAddVolunteer] = useState(false);
  const [selectedVolunteer, setSelectedVolunteer] = useState<string>('');
  const [volunteerRole, setVolunteerRole] = useState<string>('voluntario');
  const [volunteerNotes, setVolunteerNotes] = useState<string>('');
  const [addingVolunteer, setAddingVolunteer] = useState(false);

  // Carregar missão
  useEffect(() => {
    const loadMission = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        // Carregar dados da missão
        const { data: missionData, error: missionError } = await supabase
          .from('missions')
          .select(`
            *,
            churches (id, name),
            associations (id, name),
            unions (id, name)
          `)
          .eq('id', id)
          .single();

        if (missionError) throw missionError;
        setMission(missionData);

        // Carregar voluntários vinculados
        const { data: volunteersData, error: volunteersError } = await supabase
          .from('mission_volunteers')
          .select(`
            *,
            volunteer:volunteers (
              id, name, email, cellphone, city, state,
              profession:professions (name)
            )
          `)
          .eq('mission_id', id)
          .order('created_at', { ascending: false });

        if (volunteersError) throw volunteersError;
        
        // Mapear dados
        const mappedVolunteers = (volunteersData || []).map(v => ({
          ...v,
          volunteer: {
            ...v.volunteer,
            profession_name: v.volunteer?.profession?.name || null
          }
        }));
        setVolunteers(mappedVolunteers);

      } catch (error) {
        console.error('Erro ao carregar missão:', error);
        toast.error('Erro ao carregar dados da missão');
      } finally {
        setLoading(false);
      }
    };

    loadMission();
  }, [id]);

  // Carregar voluntários disponíveis
  const loadAvailableVolunteers = async () => {
    try {
      // IDs dos voluntários já vinculados
      const linkedIds = volunteers.map(v => v.volunteer.id);
      
      let query = supabase
        .from('v_volunteers_full')
        .select('id, name, email, cellphone, city, state, profession_name, profession_category, previous_mission_experience')
        .eq('status', 'aprovado')
        .order('name');

      if (linkedIds.length > 0) {
        query = query.not('id', 'in', `(${linkedIds.join(',')})`);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      setAvailableVolunteers(data || []);
    } catch (error) {
      console.error('Erro ao carregar voluntários:', error);
      toast.error('Erro ao carregar voluntários disponíveis');
    }
  };

  // Adicionar voluntário à missão
  const handleAddVolunteer = async () => {
    if (!selectedVolunteer || !id) return;
    
    setAddingVolunteer(true);
    try {
      const { error } = await supabase
        .from('mission_volunteers')
        .insert({
          mission_id: id,
          volunteer_id: selectedVolunteer,
          role: volunteerRole,
          status: 'convidado',
          notes: volunteerNotes || null,
          invited_at: new Date().toISOString()
        });

      if (error) throw error;

      toast.success('Voluntário adicionado à missão!');
      setShowAddVolunteer(false);
      setSelectedVolunteer('');
      setVolunteerRole('voluntario');
      setVolunteerNotes('');
      
      // Recarregar voluntários
      const { data: volunteersData } = await supabase
        .from('mission_volunteers')
        .select(`
          *,
          volunteer:volunteers (
            id, name, email, cellphone, city, state,
            profession:professions (name)
          )
        `)
        .eq('mission_id', id)
        .order('created_at', { ascending: false });

      const mappedVolunteers = (volunteersData || []).map(v => ({
        ...v,
        volunteer: {
          ...v.volunteer,
          profession_name: v.volunteer?.profession?.name || null
        }
      }));
      setVolunteers(mappedVolunteers);

    } catch (error: any) {
      console.error('Erro ao adicionar voluntário:', error);
      toast.error(error.message || 'Erro ao adicionar voluntário');
    } finally {
      setAddingVolunteer(false);
    }
  };

  // Atualizar status do voluntário
  const handleUpdateVolunteerStatus = async (missionVolunteerId: string, newStatus: string) => {
    try {
      const updates: any = { status: newStatus };
      if (newStatus === 'confirmado') {
        updates.confirmed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('mission_volunteers')
        .update(updates)
        .eq('id', missionVolunteerId);

      if (error) throw error;

      setVolunteers(prev => prev.map(v => 
        v.id === missionVolunteerId 
          ? { ...v, status: newStatus, confirmed_at: updates.confirmed_at || v.confirmed_at }
          : v
      ));
      
      toast.success('Status atualizado!');
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      toast.error('Erro ao atualizar status');
    }
  };

  // Remover voluntário da missão
  const handleRemoveVolunteer = async (missionVolunteerId: string) => {
    if (!confirm('Deseja remover este voluntário da missão?')) return;

    try {
      const { error } = await supabase
        .from('mission_volunteers')
        .delete()
        .eq('id', missionVolunteerId);

      if (error) throw error;

      setVolunteers(prev => prev.filter(v => v.id !== missionVolunteerId));
      toast.success('Voluntário removido da missão');
    } catch (error) {
      console.error('Erro ao remover voluntário:', error);
      toast.error('Erro ao remover voluntário');
    }
  };

  // Formatar data
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!mission) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">Missão não encontrada</p>
            <Button onClick={() => navigate('/missoes')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar para Missões
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const StatusIcon = STATUS_LABELS[mission.status]?.icon || Clock;
  const organizer = mission.organized_by === 'church' 
    ? mission.churches?.name 
    : mission.organized_by === 'association'
      ? mission.associations?.name
      : mission.unions?.name;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/missoes')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground flex items-center gap-3">
                <Heart className="w-8 h-8 text-primary" />
                {mission.name}
              </h1>
              <p className="text-muted-foreground mt-1 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {mission.city}, {mission.state}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => navigate(`/missoes/${id}/editar`)}
            >
              <Edit className="w-4 h-4 mr-2" />
              Editar
            </Button>
            {mission.status === 'concluida' && (
              <Button onClick={() => navigate(`/missoes/${id}/relatorio`)}>
                <FileText className="w-4 h-4 mr-2" />
                Relatório
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Coluna Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informações da Missão */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-primary" />
                  Informações da Missão
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge className={`${STATUS_LABELS[mission.status]?.color} mt-1`}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {STATUS_LABELS[mission.status]?.label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Data</p>
                    <p className="font-medium flex items-center gap-2 mt-1">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      {formatDate(mission.mission_date)}
                      {mission.end_date && ` - ${formatDate(mission.end_date)}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Local</p>
                    <p className="font-medium flex items-center gap-2 mt-1">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      {mission.location}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Organizado por</p>
                    <p className="font-medium flex items-center gap-2 mt-1">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      {organizer || 'Não definido'}
                    </p>
                  </div>
                </div>
                
                {mission.description && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Descrição</p>
                      <p className="text-sm whitespace-pre-wrap">{mission.description}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Voluntários da Missão */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Voluntários
                  </CardTitle>
                  <CardDescription>
                    {volunteers.length} voluntário(s) vinculado(s)
                  </CardDescription>
                </div>
                <Dialog open={showAddVolunteer} onOpenChange={(open) => {
                  setShowAddVolunteer(open);
                  if (open) loadAvailableVolunteers();
                }}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <UserPlus className="w-4 h-4 mr-2" />
                      Adicionar
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Adicionar Voluntário à Missão</DialogTitle>
                      <DialogDescription>
                        Selecione um voluntário aprovado para participar desta missão.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Voluntário</Label>
                        <Select value={selectedVolunteer} onValueChange={setSelectedVolunteer}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um voluntário..." />
                          </SelectTrigger>
                          <SelectContent>
                            {availableVolunteers.map(vol => (
                              <SelectItem key={vol.id} value={vol.id}>
                                <div className="flex flex-col">
                                  <span>{vol.name}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {vol.profession_name || 'Sem profissão'} • {vol.city}/{vol.state}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Função</Label>
                        <Select value={volunteerRole} onValueChange={setVolunteerRole}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="voluntario">Voluntário</SelectItem>
                            <SelectItem value="coordenador">Coordenador</SelectItem>
                            <SelectItem value="lider_equipe">Líder de Equipe</SelectItem>
                            <SelectItem value="apoio">Apoio</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Observações (opcional)</Label>
                        <Textarea 
                          value={volunteerNotes}
                          onChange={(e) => setVolunteerNotes(e.target.value)}
                          placeholder="Observações sobre a participação..."
                          rows={3}
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-4">
                        <Button variant="outline" onClick={() => setShowAddVolunteer(false)}>
                          Cancelar
                        </Button>
                        <Button 
                          onClick={handleAddVolunteer}
                          disabled={!selectedVolunteer || addingVolunteer}
                        >
                          {addingVolunteer && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                          Adicionar
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {volunteers.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-3">Nenhum voluntário vinculado</p>
                    <Button size="sm" variant="outline" onClick={() => {
                      loadAvailableVolunteers();
                      setShowAddVolunteer(true);
                    }}>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Adicionar Voluntário
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Voluntário</TableHead>
                        <TableHead>Função</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {volunteers.map((mv) => (
                        <TableRow key={mv.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{mv.volunteer.name}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                {mv.volunteer.profession_name && (
                                  <span className="flex items-center gap-1">
                                    <Stethoscope className="w-3 h-3" />
                                    {mv.volunteer.profession_name}
                                  </span>
                                )}
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {mv.volunteer.city}/{mv.volunteer.state}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={ROLE_LABELS[mv.role]?.color}>
                              {ROLE_LABELS[mv.role]?.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Select 
                              value={mv.status} 
                              onValueChange={(value) => handleUpdateVolunteerStatus(mv.id, value)}
                            >
                              <SelectTrigger className="w-[130px] h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="convidado">Convidado</SelectItem>
                                <SelectItem value="confirmado">Confirmado</SelectItem>
                                <SelectItem value="cancelado">Cancelado</SelectItem>
                                <SelectItem value="presente">Presente</SelectItem>
                                <SelectItem value="ausente">Ausente</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(`mailto:${mv.volunteer.email}`)}
                              >
                                <Mail className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(`tel:${mv.volunteer.cellphone}`)}
                              >
                                <Phone className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                                onClick={() => handleRemoveVolunteer(mv.id)}
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Coluna Lateral */}
          <div className="space-y-6">
            {/* Resumo */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Resumo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Voluntários</span>
                  <span className="font-medium">{volunteers.length}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Confirmados</span>
                  <span className="font-medium text-green-600">
                    {volunteers.filter(v => v.status === 'confirmado').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Aguardando</span>
                  <span className="font-medium text-yellow-600">
                    {volunteers.filter(v => v.status === 'convidado').length}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Coordenadores</span>
                  <span className="font-medium">
                    {volunteers.filter(v => v.role === 'coordenador').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Líderes</span>
                  <span className="font-medium">
                    {volunteers.filter(v => v.role === 'lider_equipe').length}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Profissões dos Voluntários */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Stethoscope className="w-4 h-4" />
                  Profissões
                </CardTitle>
              </CardHeader>
              <CardContent>
                {volunteers.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhum voluntário vinculado
                  </p>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(
                      volunteers.reduce((acc, v) => {
                        const prof = v.volunteer.profession_name || 'Não informado';
                        acc[prof] = (acc[prof] || 0) + 1;
                        return acc;
                      }, {} as Record<string, number>)
                    ).map(([profession, count]) => (
                      <div key={profession} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{profession}</span>
                        <Badge variant="secondary">{count}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Ações Rápidas */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Ações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => navigate(`/missoes/${id}/editar`)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Editar Missão
                </Button>
                {mission.status === 'concluida' && (
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => navigate(`/missoes/${id}/relatorio`)}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Criar Relatório
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => {
                    loadAvailableVolunteers();
                    setShowAddVolunteer(true);
                  }}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Adicionar Voluntário
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MissionView;
