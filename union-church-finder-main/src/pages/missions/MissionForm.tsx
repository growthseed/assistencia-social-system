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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Heart, 
  ArrowLeft, 
  Save,
  Loader2,
  MapPin,
  Calendar,
  Clock,
  Building2,
  Users
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Estados brasileiros
const ESTADOS = [
  { sigla: 'AC', nome: 'Acre' },
  { sigla: 'AL', nome: 'Alagoas' },
  { sigla: 'AP', nome: 'Amapá' },
  { sigla: 'AM', nome: 'Amazonas' },
  { sigla: 'BA', nome: 'Bahia' },
  { sigla: 'CE', nome: 'Ceará' },
  { sigla: 'DF', nome: 'Distrito Federal' },
  { sigla: 'ES', nome: 'Espírito Santo' },
  { sigla: 'GO', nome: 'Goiás' },
  { sigla: 'MA', nome: 'Maranhão' },
  { sigla: 'MT', nome: 'Mato Grosso' },
  { sigla: 'MS', nome: 'Mato Grosso do Sul' },
  { sigla: 'MG', nome: 'Minas Gerais' },
  { sigla: 'PA', nome: 'Pará' },
  { sigla: 'PB', nome: 'Paraíba' },
  { sigla: 'PR', nome: 'Paraná' },
  { sigla: 'PE', nome: 'Pernambuco' },
  { sigla: 'PI', nome: 'Piauí' },
  { sigla: 'RJ', nome: 'Rio de Janeiro' },
  { sigla: 'RN', nome: 'Rio Grande do Norte' },
  { sigla: 'RS', nome: 'Rio Grande do Sul' },
  { sigla: 'RO', nome: 'Rondônia' },
  { sigla: 'RR', nome: 'Roraima' },
  { sigla: 'SC', nome: 'Santa Catarina' },
  { sigla: 'SP', nome: 'São Paulo' },
  { sigla: 'SE', nome: 'Sergipe' },
  { sigla: 'TO', nome: 'Tocantins' },
];

const STATUS_OPTIONS = [
  { value: 'planejada', label: 'Planejada' },
  { value: 'em_andamento', label: 'Em Andamento' },
  { value: 'concluida', label: 'Concluída' },
  { value: 'cancelada', label: 'Cancelada' },
];

interface Church {
  id: string;
  name: string;
}

interface Association {
  id: string;
  name: string;
}

interface Union {
  id: string;
  name: string;
}

interface MissionFormData {
  name: string;
  location: string;
  city: string;
  state: string;
  mission_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  description: string;
  organized_by: 'church' | 'association' | 'union';
  church_id: string;
  association_id: string;
  union_id: string;
  status: string;
}

const MissionForm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { churchId, role } = usePermissions();
  
  const isEditing = Boolean(id);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [churches, setChurches] = useState<Church[]>([]);
  const [associations, setAssociations] = useState<Association[]>([]);
  const [unions, setUnions] = useState<Union[]>([]);
  const [formData, setFormData] = useState<MissionFormData>({
    name: '',
    location: '',
    city: '',
    state: '',
    mission_date: '',
    end_date: '',
    start_time: '',
    end_time: '',
    description: '',
    organized_by: 'church',
    church_id: '',
    association_id: '',
    union_id: '',
    status: 'planejada'
  });

  // Verificar se pode criar missões em nível de associação/união
  const canCreateAssociationMission = ['admin_associacao', 'admin_uniao', 'admin_master'].includes(role || '');
  const canCreateUnionMission = ['admin_uniao', 'admin_master'].includes(role || '');

  // Carregar dados
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Carregar igrejas
        const { data: churchesData, error: churchesError } = await supabase
          .from('churches')
          .select('id, name')
          .order('name');

        if (churchesError) throw churchesError;
        setChurches(churchesData || []);

        // Carregar associações (se tiver permissão)
        if (canCreateAssociationMission) {
          const { data: associationsData } = await supabase
            .from('associations')
            .select('id, name')
            .order('name');
          setAssociations(associationsData || []);
        }

        // Carregar uniões (se tiver permissão)
        if (canCreateUnionMission) {
          const { data: unionsData } = await supabase
            .from('unions')
            .select('id, name')
            .order('name');
          setUnions(unionsData || []);
        }

        // Se estiver editando, carregar dados da missão
        if (isEditing && id) {
          const { data: missionData, error: missionError } = await supabase
            .from('missions')
            .select('*')
            .eq('id', id)
            .single();

          if (missionError) throw missionError;

          if (missionData) {
            setFormData({
              name: missionData.name || '',
              location: missionData.location || '',
              city: missionData.city || '',
              state: missionData.state || '',
              mission_date: missionData.mission_date || '',
              end_date: missionData.end_date || '',
              start_time: missionData.start_time || '',
              end_time: missionData.end_time || '',
              description: missionData.description || '',
              organized_by: missionData.organized_by || 'church',
              church_id: missionData.church_id || '',
              association_id: missionData.association_id || '',
              union_id: missionData.union_id || '',
              status: missionData.status || 'planejada'
            });
          }
        } else {
          // Se é nova missão e usuário tem uma igreja vinculada
          if (churchId && churchesData?.some(c => c.id === churchId)) {
            setFormData(prev => ({ ...prev, church_id: churchId }));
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
  }, [id, isEditing, churchId, canCreateAssociationMission, canCreateUnionMission]);

  // Atualizar campo
  const handleChange = (field: keyof MissionFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Mudar tipo de organizador
  const handleOrganizedByChange = (value: 'church' | 'association' | 'union') => {
    setFormData(prev => ({
      ...prev,
      organized_by: value,
      church_id: value === 'church' ? prev.church_id : '',
      association_id: value === 'association' ? prev.association_id : '',
      union_id: value === 'union' ? prev.union_id : ''
    }));
  };

  // Salvar missão
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validações
    if (!formData.name.trim()) {
      toast.error('Informe o nome da missão');
      return;
    }
    if (!formData.location.trim()) {
      toast.error('Informe o local da missão');
      return;
    }
    if (!formData.mission_date) {
      toast.error('Informe a data da missão');
      return;
    }

    // Validar organizador
    if (formData.organized_by === 'church' && !formData.church_id) {
      toast.error('Selecione a igreja responsável');
      return;
    }
    if (formData.organized_by === 'association' && !formData.association_id) {
      toast.error('Selecione a associação responsável');
      return;
    }
    if (formData.organized_by === 'union' && !formData.union_id) {
      toast.error('Selecione a união responsável');
      return;
    }

    setSaving(true);
    try {
      const missionData: any = {
        name: formData.name,
        location: formData.location,
        city: formData.city || null,
        state: formData.state || null,
        mission_date: formData.mission_date,
        end_date: formData.end_date || null,
        start_time: formData.start_time || null,
        end_time: formData.end_time || null,
        description: formData.description || null,
        organized_by: formData.organized_by,
        status: formData.status,
        church_id: formData.organized_by === 'church' ? formData.church_id : null,
        association_id: formData.organized_by === 'association' ? formData.association_id : null,
        union_id: formData.organized_by === 'union' ? formData.union_id : null
      };

      if (isEditing && id) {
        // Atualizar missão existente
        const { error } = await supabase
          .from('missions')
          .update(missionData)
          .eq('id', id);

        if (error) throw error;
        toast.success('Missão atualizada com sucesso!');
        navigate(`/missoes/${id}`);
      } else {
        // Criar nova missão
        const { data, error } = await supabase
          .from('missions')
          .insert(missionData)
          .select()
          .single();

        if (error) throw error;
        toast.success('Missão criada com sucesso!');
        navigate('/missoes');
      }
    } catch (error) {
      console.error('Erro ao salvar missão:', error);
      toast.error('Erro ao salvar missão');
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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => isEditing ? navigate(`/missoes/${id}`) : navigate('/missoes')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground flex items-center gap-3">
            <Heart className="w-8 h-8 text-primary" />
            {isEditing ? 'Editar Missão' : 'Nova Missão'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEditing ? 'Atualize os dados da missão' : 'Cadastre uma nova missão ou projeto social'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle>Informações da Missão</CardTitle>
              <CardDescription>
                Dados básicos sobre a missão
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Nome */}
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Missão *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Ex: Mutirão de Saúde no Bairro X"
                />
              </div>

              {/* Status (apenas em edição) */}
              {isEditing && (
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleChange('status', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Organizador */}
              <div className="space-y-4">
                <Label>Organizado por *</Label>
                <RadioGroup
                  value={formData.organized_by}
                  onValueChange={(value: any) => handleOrganizedByChange(value)}
                  className="flex flex-wrap gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="church" id="org-church" />
                    <Label htmlFor="org-church" className="flex items-center gap-2 cursor-pointer">
                      <Building2 className="w-4 h-4" />
                      Igreja
                    </Label>
                  </div>
                  {canCreateAssociationMission && (
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="association" id="org-association" />
                      <Label htmlFor="org-association" className="flex items-center gap-2 cursor-pointer">
                        <Users className="w-4 h-4" />
                        Associação
                      </Label>
                    </div>
                  )}
                  {canCreateUnionMission && (
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="union" id="org-union" />
                      <Label htmlFor="org-union" className="flex items-center gap-2 cursor-pointer">
                        <Users className="w-4 h-4" />
                        União
                      </Label>
                    </div>
                  )}
                </RadioGroup>

                {/* Seleção baseada no tipo */}
                {formData.organized_by === 'church' && (
                  <div className="space-y-2">
                    <Label htmlFor="church_id">Igreja Responsável *</Label>
                    <Select
                      value={formData.church_id}
                      onValueChange={(value) => handleChange('church_id', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a igreja" />
                      </SelectTrigger>
                      <SelectContent>
                        {churches.map(church => (
                          <SelectItem key={church.id} value={church.id}>
                            {church.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {formData.organized_by === 'association' && (
                  <div className="space-y-2">
                    <Label htmlFor="association_id">Associação Responsável *</Label>
                    <Select
                      value={formData.association_id}
                      onValueChange={(value) => handleChange('association_id', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a associação" />
                      </SelectTrigger>
                      <SelectContent>
                        {associations.map(assoc => (
                          <SelectItem key={assoc.id} value={assoc.id}>
                            {assoc.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {formData.organized_by === 'union' && (
                  <div className="space-y-2">
                    <Label htmlFor="union_id">União Responsável *</Label>
                    <Select
                      value={formData.union_id}
                      onValueChange={(value) => handleChange('union_id', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a união" />
                      </SelectTrigger>
                      <SelectContent>
                        {unions.map(union => (
                          <SelectItem key={union.id} value={union.id}>
                            {union.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {/* Descrição */}
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Descreva o objetivo e atividades da missão..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Local
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Endereço/Local */}
              <div className="space-y-2">
                <Label htmlFor="location">Endereço/Local *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="Ex: Praça Central, Rua X, nº 123"
                />
              </div>

              {/* Cidade e Estado */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">Cidade</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    placeholder="Cidade"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">Estado</Label>
                  <Select
                    value={formData.state}
                    onValueChange={(value) => handleChange('state', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {ESTADOS.map(estado => (
                        <SelectItem key={estado.sigla} value={estado.sigla}>
                          {estado.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Data e Horário
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Datas */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mission_date">Data de Início *</Label>
                  <Input
                    id="mission_date"
                    type="date"
                    value={formData.mission_date}
                    onChange={(e) => handleChange('mission_date', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_date">Data de Término</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => handleChange('end_date', e.target.value)}
                  />
                </div>
              </div>

              {/* Horários */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_time" className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Horário de Início
                  </Label>
                  <Input
                    id="start_time"
                    type="time"
                    value={formData.start_time}
                    onChange={(e) => handleChange('start_time', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_time" className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Horário de Término
                  </Label>
                  <Input
                    id="end_time"
                    type="time"
                    value={formData.end_time}
                    onChange={(e) => handleChange('end_time', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => isEditing ? navigate(`/missoes/${id}`) : navigate('/missoes')}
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
                  {isEditing ? 'Salvar Alterações' : 'Criar Missão'}
                </>
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default MissionForm;
