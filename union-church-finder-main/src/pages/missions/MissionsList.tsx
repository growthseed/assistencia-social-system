import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
  Heart, 
  Plus, 
  Search, 
  MapPin, 
  Calendar,
  Users,
  Eye,
  Edit,
  Loader2,
  Filter,
  FileText,
  Stethoscope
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
  status: string;
  created_at: string;
  churches: {
    name: string;
    associations: {
      name: string;
    };
  };
  mission_reports?: {
    id: string;
    status: string;
    total_attendances: number;
    people_served: number;
  }[];
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  planejada: { label: 'Planejada', color: 'bg-blue-100 text-blue-800' },
  em_andamento: { label: 'Em Andamento', color: 'bg-amber-100 text-amber-800' },
  concluida: { label: 'Concluída', color: 'bg-green-100 text-green-800' },
  cancelada: { label: 'Cancelada', color: 'bg-red-100 text-red-800' },
};

const MissionsList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isAdmin, churchId } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<number>(new Date().getFullYear());

  // Anos disponíveis
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  // Carregar missões
  useEffect(() => {
    const loadMissions = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('missions')
          .select(`
            id, name, location, city, state, mission_date, status, created_at,
            churches!inner (
              name,
              associations!inner (name)
            ),
            mission_reports (
              id, status, total_attendances, people_served
            )
          `)
          .order('mission_date', { ascending: false });

        // Filtrar por ano
        const startDate = `${yearFilter}-01-01`;
        const endDate = `${yearFilter}-12-31`;
        query = query.gte('mission_date', startDate).lte('mission_date', endDate);

        // Filtrar por status
        if (statusFilter !== 'all') {
          query = query.eq('status', statusFilter);
        }

        const { data, error } = await query;

        if (error) throw error;

        setMissions(data as Mission[] || []);
      } catch (error) {
        console.error('Erro ao carregar missões:', error);
        toast.error('Erro ao carregar missões');
      } finally {
        setLoading(false);
      }
    };

    loadMissions();
  }, [yearFilter, statusFilter]);

  // Filtrar por busca
  const filteredMissions = missions.filter(mission => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      mission.name.toLowerCase().includes(term) ||
      mission.location.toLowerCase().includes(term) ||
      mission.city?.toLowerCase().includes(term) ||
      mission.churches?.name.toLowerCase().includes(term)
    );
  });

  // Formatar data
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground flex items-center gap-3">
              <Heart className="w-8 h-8 text-primary" />
              Missões
            </h1>
            <p className="text-muted-foreground mt-1">
              Gerencie as missões e projetos sociais
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => navigate('/missoes/profissionais')}
            >
              <Stethoscope className="w-4 h-4 mr-2" />
              Profissionais
            </Button>
            <Button onClick={() => navigate('/missoes/nova')}>
              <Plus className="w-4 h-4 mr-2" />
              Nova Missão
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Planejadas</p>
                  <p className="text-xl font-bold">
                    {missions.filter(m => m.status === 'planejada').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Heart className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Em Andamento</p>
                  <p className="text-xl font-bold">
                    {missions.filter(m => m.status === 'em_andamento').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FileText className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Concluídas</p>
                  <p className="text-xl font-bold">
                    {missions.filter(m => m.status === 'concluida').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pessoas Atendidas</p>
                  <p className="text-xl font-bold">
                    {missions.reduce((acc, m) => 
                      acc + (m.mission_reports?.[0]?.people_served || 0), 0
                    )}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-sm mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome, local, igreja..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={yearFilter.toString()} onValueChange={(v) => setYearFilter(Number(v))}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map(year => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[150px]">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="planejada">Planejadas</SelectItem>
                    <SelectItem value="em_andamento">Em Andamento</SelectItem>
                    <SelectItem value="concluida">Concluídas</SelectItem>
                    <SelectItem value="cancelada">Canceladas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-0">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : filteredMissions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Heart className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">
                  Nenhuma missão encontrada
                </p>
                <Button onClick={() => navigate('/missoes/nova')}>
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeira Missão
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Missão</TableHead>
                    <TableHead>Local</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Igreja</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Atendimentos</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMissions.map((mission) => (
                    <TableRow key={mission.id}>
                      <TableCell className="font-medium">
                        {mission.name}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <MapPin className="w-3 h-3 text-muted-foreground" />
                          {mission.city && mission.state 
                            ? `${mission.city}/${mission.state}`
                            : mission.location
                          }
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatDate(mission.mission_date)}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{mission.churches?.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {mission.churches?.associations?.name}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={STATUS_LABELS[mission.status]?.color}>
                          {STATUS_LABELS[mission.status]?.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {mission.mission_reports?.[0] ? (
                          <div className="text-sm">
                            <span className="font-medium">
                              {mission.mission_reports[0].total_attendances}
                            </span>
                            <span className="text-muted-foreground"> atend.</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/missoes/${mission.id}`)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/missoes/${mission.id}/editar`)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          {mission.status === 'concluida' && !mission.mission_reports?.[0] && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/missoes/${mission.id}/relatorio`)}
                            >
                              <FileText className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default MissionsList;
