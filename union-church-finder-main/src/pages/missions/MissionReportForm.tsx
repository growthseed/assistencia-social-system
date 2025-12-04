import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  FileText, 
  ArrowLeft, 
  Save,
  Loader2,
  Plus,
  Trash2,
  Users,
  Stethoscope,
  MapPin,
  Calendar,
  CheckCircle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Mission {
  id: string;
  name: string;
  location: string;
  city: string;
  state: string;
  mission_date: string;
  church_id: string | null;
  churches?: { id: string; name: string } | null;
}

interface Profession {
  id: string;
  name: string;
  category: string | null;
}

interface AttendanceEntry {
  id?: string;
  profession_id: string;
  profession_name?: string;
  professional_name: string;
  attendances_count: number;
  people_served: number;
  notes: string;
}

interface MissionVolunteer {
  id: string;
  volunteer: {
    id: string;
    name: string;
    profession_name: string | null;
  };
  role: string;
  status: string;
}

const MissionReportForm = () => {
  const navigate = useNavigate();
  const { id: missionId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { churchId } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mission, setMission] = useState<Mission | null>(null);
  const [professions, setProfessions] = useState<Profession[]>([]);
  const [volunteers, setVolunteers] = useState<MissionVolunteer[]>([]);
  const [existingReportId, setExistingReportId] = useState<string | null>(null);
  
  // Form data
  const [coordinatorName, setCoordinatorName] = useState('');
  const [totalVolunteers, setTotalVolunteers] = useState(0);
  const [observations, setObservations] = useState('');
  const [attendances, setAttendances] = useState<AttendanceEntry[]>([]);

  // Carregar dados
  useEffect(() => {
    const loadData = async () => {
      if (!missionId) return;
      
      setLoading(true);
      try {
        // Carregar missão
        const { data: missionData, error: missionError } = await supabase
          .from('missions')
          .select(`
            *,
            churches (id, name)
          `)
          .eq('id', missionId)
          .single();

        if (missionError) throw missionError;
        setMission(missionData);

        // Carregar profissões
        const { data: professionsData } = await supabase
          .from('professions')
          .select('*')
          .order('name');
        setProfessions(professionsData || []);

        // Carregar voluntários da missão
        const { data: volunteersData } = await supabase
          .from('mission_volunteers')
          .select(`
            id,
            role,
            status,
            volunteer:volunteers (
              id, name,
              profession:professions (name)
            )
          `)
          .eq('mission_id', missionId)
          .in('status', ['confirmado', 'presente']);

        const mappedVolunteers = (volunteersData || []).map(v => ({
          ...v,
          volunteer: {
            ...v.volunteer,
            profession_name: v.volunteer?.profession?.name || null
          }
        }));
        setVolunteers(mappedVolunteers);
        setTotalVolunteers(mappedVolunteers.length);

        // Verificar se já existe relatório
        const { data: reportData } = await supabase
          .from('mission_reports')
          .select(`
            *,
            mission_attendances (*)
          `)
          .eq('mission_id', missionId)
          .maybeSingle();

        if (reportData) {
          setExistingReportId(reportData.id);
          setCoordinatorName(reportData.coordinator_name || '');
          setTotalVolunteers(reportData.total_volunteers || mappedVolunteers.length);
          setObservations(reportData.observations || '');
          
          // Carregar atendimentos existentes
          if (reportData.mission_attendances) {
            const existingAttendances = reportData.mission_attendances.map((att: any) => ({
              id: att.id,
              profession_id: att.profession_id,
              professional_name: att.professional_name || '',
              attendances_count: att.attendances_count || 0,
              people_served: att.people_served || 0,
              notes: att.notes || ''
            }));
            setAttendances(existingAttendances);
          }
        }

      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        toast.error('Erro ao carregar dados');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [missionId]);

  // Adicionar nova linha de atendimento
  const addAttendanceRow = () => {
    setAttendances(prev => [
      ...prev,
      {
        profession_id: '',
        professional_name: '',
        attendances_count: 0,
        people_served: 0,
        notes: ''
      }
    ]);
  };

  // Remover linha de atendimento
  const removeAttendanceRow = (index: number) => {
    setAttendances(prev => prev.filter((_, i) => i !== index));
  };

  // Atualizar linha de atendimento
  const updateAttendance = (index: number, field: keyof AttendanceEntry, value: any) => {
    setAttendances(prev => prev.map((att, i) => {
      if (i === index) {
        const updated = { ...att, [field]: value };
        // Se mudou a profissão, atualizar o nome também
        if (field === 'profession_id') {
          const prof = professions.find(p => p.id === value);
          updated.profession_name = prof?.name || '';
        }
        return updated;
      }
      return att;
    }));
  };

  // Calcular totais
  const totalAttendances = attendances.reduce((sum, att) => sum + (att.attendances_count || 0), 0);
  const totalPeopleServed = attendances.reduce((sum, att) => sum + (att.people_served || 0), 0);
  const totalProfessionals = attendances.filter(att => att.profession_id && att.professional_name).length;

  // Salvar relatório
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!missionId || !mission) {
      toast.error('Missão não encontrada');
      return;
    }

    if (attendances.length === 0) {
      toast.error('Adicione pelo menos um atendimento');
      return;
    }

    setSaving(true);
    try {
      const reportData = {
        mission_id: missionId,
        church_id: mission.church_id,
        city: mission.city,
        state: mission.state,
        report_date: new Date().toISOString().split('T')[0],
        coordinator_name: coordinatorName,
        total_attendances: totalAttendances,
        total_professionals: totalProfessionals,
        total_volunteers: totalVolunteers,
        people_served: totalPeopleServed,
        observations: observations || null,
        status: 'rascunho',
        created_by: user?.id
      };

      let reportId = existingReportId;

      if (existingReportId) {
        // Atualizar relatório existente
        const { error } = await supabase
          .from('mission_reports')
          .update(reportData)
          .eq('id', existingReportId);

        if (error) throw error;

        // Deletar atendimentos antigos
        await supabase
          .from('mission_attendances')
          .delete()
          .eq('mission_report_id', existingReportId);
      } else {
        // Criar novo relatório
        const { data, error } = await supabase
          .from('mission_reports')
          .insert(reportData)
          .select()
          .single();

        if (error) throw error;
        reportId = data.id;
      }

      // Inserir atendimentos
      if (reportId && attendances.length > 0) {
        const attendancesData = attendances
          .filter(att => att.profession_id)
          .map(att => ({
            mission_report_id: reportId,
            profession_id: att.profession_id,
            professional_name: att.professional_name || null,
            attendances_count: att.attendances_count || 0,
            people_served: att.people_served || 0,
            notes: att.notes || null
          }));

        const { error: attError } = await supabase
          .from('mission_attendances')
          .insert(attendancesData);

        if (attError) throw attError;
      }

      toast.success('Relatório salvo com sucesso!');
      navigate(`/missoes/${missionId}`);
    } catch (error: any) {
      console.error('Erro ao salvar relatório:', error);
      toast.error(error.message || 'Erro ao salvar relatório');
    } finally {
      setSaving(false);
    }
  };

  // Submeter relatório
  const handleSubmitReport = async () => {
    if (!existingReportId) {
      toast.error('Salve o relatório primeiro');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('mission_reports')
        .update({
          status: 'enviado',
          submitted_at: new Date().toISOString()
        })
        .eq('id', existingReportId);

      if (error) throw error;

      toast.success('Relatório enviado para aprovação!');
      navigate(`/missoes/${missionId}`);
    } catch (error) {
      console.error('Erro ao enviar relatório:', error);
      toast.error('Erro ao enviar relatório');
    } finally {
      setSaving(false);
    }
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
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate(`/missoes/${missionId}`)}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary" />
            Relatório da Missão
          </h1>
          <p className="text-muted-foreground mt-1">
            {mission.name}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Informações da Missão */}
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle>Informações da Missão</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{mission.city}, {mission.state}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span>{new Date(mission.mission_date).toLocaleDateString('pt-BR')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span>{volunteers.length} voluntários confirmados</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dados do Relatório */}
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle>Dados do Relatório</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="coordinator">Coordenador da Missão</Label>
                  <Input
                    id="coordinator"
                    value={coordinatorName}
                    onChange={(e) => setCoordinatorName(e.target.value)}
                    placeholder="Nome do coordenador"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="volunteers">Total de Voluntários</Label>
                  <Input
                    id="volunteers"
                    type="number"
                    min="0"
                    value={totalVolunteers}
                    onChange={(e) => setTotalVolunteers(parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Atendimentos por Profissão */}
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-primary" />
                  Atendimentos por Profissão
                </CardTitle>
                <CardDescription>
                  Registre os atendimentos realizados por cada profissional
                </CardDescription>
              </div>
              <Button type="button" size="sm" onClick={addAttendanceRow}>
                <Plus className="w-4 h-4 mr-2" />
                Adicionar
              </Button>
            </CardHeader>
            <CardContent>
              {attendances.length === 0 ? (
                <div className="text-center py-8">
                  <Stethoscope className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground mb-3">
                    Nenhum atendimento registrado
                  </p>
                  <Button type="button" size="sm" variant="outline" onClick={addAttendanceRow}>
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Atendimento
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[200px]">Profissão</TableHead>
                        <TableHead>Profissional</TableHead>
                        <TableHead className="w-[100px]">Atendimentos</TableHead>
                        <TableHead className="w-[100px]">Pessoas</TableHead>
                        <TableHead>Observações</TableHead>
                        <TableHead className="w-[60px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attendances.map((att, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Select
                              value={att.profession_id}
                              onValueChange={(value) => updateAttendance(index, 'profession_id', value)}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Selecione..." />
                              </SelectTrigger>
                              <SelectContent>
                                {professions.map(prof => (
                                  <SelectItem key={prof.id} value={prof.id}>
                                    {prof.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              value={att.professional_name}
                              onChange={(e) => updateAttendance(index, 'professional_name', e.target.value)}
                              placeholder="Nome do profissional"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              value={att.attendances_count}
                              onChange={(e) => updateAttendance(index, 'attendances_count', parseInt(e.target.value) || 0)}
                              className="w-full"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              value={att.people_served}
                              onChange={(e) => updateAttendance(index, 'people_served', parseInt(e.target.value) || 0)}
                              className="w-full"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={att.notes}
                              onChange={(e) => updateAttendance(index, 'notes', e.target.value)}
                              placeholder="Obs..."
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => removeAttendanceRow(index)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Totais */}
              {attendances.length > 0 && (
                <>
                  <Separator className="my-4" />
                  <div className="grid grid-cols-3 gap-4 bg-muted/50 p-4 rounded-lg">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Total de Atendimentos</p>
                      <p className="text-2xl font-bold text-primary">{totalAttendances}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Pessoas Atendidas</p>
                      <p className="text-2xl font-bold text-primary">{totalPeopleServed}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Profissionais</p>
                      <p className="text-2xl font-bold text-primary">{totalProfessionals}</p>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Observações */}
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle>Observações</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="Observações gerais sobre a missão, dificuldades encontradas, sugestões..."
                rows={4}
              />
            </CardContent>
          </Card>

          {/* Ações */}
          <div className="flex flex-col sm:flex-row justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/missoes/${missionId}`)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Salvar Rascunho
                </>
              )}
            </Button>
            {existingReportId && (
              <Button 
                type="button" 
                variant="default"
                className="bg-green-600 hover:bg-green-700"
                onClick={handleSubmitReport}
                disabled={saving}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Enviar para Aprovação
              </Button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
};

export default MissionReportForm;
