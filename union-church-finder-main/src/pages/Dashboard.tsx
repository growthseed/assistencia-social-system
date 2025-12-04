import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Header } from '@/components/Header';
import { RoleContent } from '@/components/RoleGuard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  DollarSign, 
  TrendingUp, 
  Users, 
  Heart, 
  ArrowRight, 
  Clock,
  Shield,
  Building2,
  Church,
  MapPin,
  Loader2,
  BarChart3,
  List,
  Target,
  Calendar,
  CheckCircle,
  AlertCircle,
  UserPlus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface MissionStats {
  total: number;
  planejadas: number;
  em_andamento: number;
  concluidas: number;
  canceladas: number;
}

interface VolunteerStats {
  total: number;
  aprovados: number;
  pendentes: number;
}

interface UpcomingMission {
  id: string;
  name: string;
  location: string;
  mission_date: string;
  status: string;
  volunteers_count: number;
}

const Dashboard = () => {
  const { profile } = useAuth();
  const { 
    loading: permissionsLoading,
    isAdmin,
    isAdminMaster,
    isAdminUniao,
    isAdminAssociacao,
    primaryRoleLabel,
    churchName,
    associationName,
    unionName,
  } = usePermissions();
  const navigate = useNavigate();

  // Estados para dados reais
  const [missionStats, setMissionStats] = useState<MissionStats>({ total: 0, planejadas: 0, em_andamento: 0, concluidas: 0, canceladas: 0 });
  const [volunteerStats, setVolunteerStats] = useState<VolunteerStats>({ total: 0, aprovados: 0, pendentes: 0 });
  const [upcomingMissions, setUpcomingMissions] = useState<UpcomingMission[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);

  // Carregar estatísticas de missões e voluntários
  useEffect(() => {
    const loadStats = async () => {
      try {
        // Carregar missões
        const { data: missions } = await supabase
          .from('missions')
          .select('id, status');

        if (missions) {
          const stats: MissionStats = {
            total: missions.length,
            planejadas: missions.filter(m => m.status === 'planejada').length,
            em_andamento: missions.filter(m => m.status === 'em_andamento').length,
            concluidas: missions.filter(m => m.status === 'concluida').length,
            canceladas: missions.filter(m => m.status === 'cancelada').length,
          };
          setMissionStats(stats);
        }

        // Carregar voluntários
        const { data: volunteers } = await supabase
          .from('volunteers')
          .select('id, status');

        if (volunteers) {
          setVolunteerStats({
            total: volunteers.length,
            aprovados: volunteers.filter(v => v.status === 'aprovado').length,
            pendentes: volunteers.filter(v => v.status === 'pendente').length,
          });
        }

        // Carregar próximas missões
        const { data: upcoming } = await supabase
          .from('missions')
          .select(`
            id, name, location, mission_date, status,
            mission_volunteers (id)
          `)
          .in('status', ['planejada', 'em_andamento'])
          .gte('mission_date', new Date().toISOString().split('T')[0])
          .order('mission_date', { ascending: true })
          .limit(3);

        if (upcoming) {
          setUpcomingMissions(upcoming.map(m => ({
            ...m,
            volunteers_count: m.mission_volunteers?.length || 0
          })));
        }

      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
      } finally {
        setStatsLoading(false);
      }
    };

    loadStats();
  }, []);

  // Obter saudação baseada na hora
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bom dia";
    if (hour < 18) return "Boa tarde";
    return "Boa noite";
  };

  // Dados mockados para relatórios (futuramente virão do banco)
  const stats = [
    { 
      title: "Relatórios Enviados", 
      value: "0", 
      subtitle: "Este mês",
      icon: FileText,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10"
    },
    { 
      title: "Famílias Atendidas", 
      value: "0", 
      subtitle: "Total acumulado",
      icon: Users,
      color: "text-green-500",
      bgColor: "bg-green-500/10"
    },
    { 
      title: "Valor Movimentado", 
      value: "R$ 0,00", 
      subtitle: "Este mês",
      icon: DollarSign,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10"
    },
    { 
      title: "Última Atualização", 
      value: "-", 
      subtitle: "Nenhum relatório",
      icon: Clock,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10"
    },
  ];

  // Stats para admin
  const adminStats = [
    { 
      title: "Igrejas", 
      value: isAdminMaster ? "103" : isAdminUniao ? "103" : "~20", 
      subtitle: "Na sua jurisdição",
      icon: Church,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10"
    },
    { 
      title: "Usuários", 
      value: "0", 
      subtitle: "Cadastrados",
      icon: Users,
      color: "text-green-500",
      bgColor: "bg-green-500/10"
    },
    { 
      title: "Relatórios Pendentes", 
      value: "0", 
      subtitle: "Para revisão",
      icon: FileText,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10"
    },
    { 
      title: "Associações", 
      value: isAdminMaster ? "5" : isAdminUniao ? "5" : "1", 
      subtitle: "Ativas",
      icon: Building2,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10"
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planejada': return 'bg-blue-100 text-blue-700';
      case 'em_andamento': return 'bg-amber-100 text-amber-700';
      case 'concluida': return 'bg-green-100 text-green-700';
      case 'cancelada': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'planejada': return 'Planejada';
      case 'em_andamento': return 'Em Andamento';
      case 'concluida': return 'Concluída';
      case 'cancelada': return 'Cancelada';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <img 
              src="/images/icon-iasdmr.png" 
              alt="IASDMR" 
              className="w-12 h-12 object-contain opacity-80"
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
                  {getGreeting()}, {profile?.full_name?.split(' ')[0]}!
                </h1>
                {!permissionsLoading && primaryRoleLabel && (
                  <Badge variant="secondary" className="font-normal">
                    <Shield className="w-3 h-3 mr-1" />
                    {primaryRoleLabel}
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                {isAdmin 
                  ? "Painel administrativo do Bom Samaritano" 
                  : "Bem-vindo ao sistema de relatórios do Bom Samaritano"
                }
              </p>
            </div>
          </div>
        </div>

        {permissionsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Admin Stats */}
            <RoleContent requireAdmin>
              <div className="mb-8">
                <h2 className="text-lg font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  Visão Geral da Administração
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {adminStats.map((stat, index) => (
                    <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                            <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
                          </div>
                          <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                            <stat.icon className={`w-5 h-5 ${stat.color}`} />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Admin Quick Actions */}
              <div className="mb-8">
                <h2 className="text-lg font-heading font-semibold text-foreground mb-4">
                  Ações de Administração
                </h2>
                <div className="grid md:grid-cols-3 gap-4">
                  <Card 
                    className="group cursor-pointer border-0 shadow-sm hover:shadow-lg transition-all"
                    onClick={() => navigate('/admin/usuarios')}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
                        <Users className="w-6 h-6 text-blue-500" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium group-hover:text-blue-600 transition-colors">Gerenciar Usuários</p>
                        <p className="text-sm text-muted-foreground">Criar e editar usuários</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                    </CardContent>
                  </Card>

                  <Card 
                    className="group cursor-pointer border-0 shadow-sm hover:shadow-lg transition-all"
                    onClick={() => navigate('/relatorios/dashboard')}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-colors">
                        <BarChart3 className="w-6 h-6 text-purple-500" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium group-hover:text-purple-600 transition-colors">Dashboard Relatórios</p>
                        <p className="text-sm text-muted-foreground">Visão consolidada</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
                    </CardContent>
                  </Card>

                  <Card 
                    className="group cursor-pointer border-0 shadow-sm hover:shadow-lg transition-all"
                    onClick={() => navigate('/relatorios')}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="p-3 bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-colors">
                        <List className="w-6 h-6 text-green-500" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium group-hover:text-green-600 transition-colors">Ver Relatórios</p>
                        <p className="text-sm text-muted-foreground">Lista de relatórios</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-green-500 group-hover:translate-x-1 transition-all" />
                    </CardContent>
                  </Card>
                </div>
              </div>
            </RoleContent>

            {/* Missões e Voluntários - Cards de Estatísticas */}
            <div className="mb-8">
              <h2 className="text-lg font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Missões e Voluntários
              </h2>
              
              {statsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/missoes')}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Total Missões</p>
                          <p className="text-2xl font-bold text-foreground">{missionStats.total}</p>
                          <p className="text-xs text-muted-foreground mt-1">Cadastradas</p>
                        </div>
                        <div className="p-2 rounded-lg bg-blue-500/10">
                          <Target className="w-5 h-5 text-blue-500" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Planejadas</p>
                          <p className="text-2xl font-bold text-blue-600">{missionStats.planejadas}</p>
                          <p className="text-xs text-muted-foreground mt-1">Aguardando</p>
                        </div>
                        <div className="p-2 rounded-lg bg-blue-100">
                          <Clock className="w-5 h-5 text-blue-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Em Andamento</p>
                          <p className="text-2xl font-bold text-amber-600">{missionStats.em_andamento}</p>
                          <p className="text-xs text-muted-foreground mt-1">Ativas agora</p>
                        </div>
                        <div className="p-2 rounded-lg bg-amber-100">
                          <AlertCircle className="w-5 h-5 text-amber-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Concluídas</p>
                          <p className="text-2xl font-bold text-green-600">{missionStats.concluidas}</p>
                          <p className="text-xs text-muted-foreground mt-1">Finalizadas</p>
                        </div>
                        <div className="p-2 rounded-lg bg-green-100">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/voluntarios')}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Voluntários</p>
                          <p className="text-2xl font-bold text-foreground">{volunteerStats.total}</p>
                          <p className="text-xs text-green-600 mt-1">{volunteerStats.aprovados} aprovados</p>
                        </div>
                        <div className="p-2 rounded-lg bg-purple-500/10">
                          <UserPlus className="w-5 h-5 text-purple-500" />
                        </div>
                      </div>
                      {volunteerStats.pendentes > 0 && (
                        <Badge variant="secondary" className="mt-2 bg-amber-100 text-amber-700">
                          {volunteerStats.pendentes} pendente{volunteerStats.pendentes > 1 ? 's' : ''}
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>

            {/* Próximas Missões */}
            {upcomingMissions.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-heading font-semibold text-foreground flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Próximas Missões
                  </h2>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/missoes')}>
                    Ver todas <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  {upcomingMissions.map((mission) => (
                    <Card 
                      key={mission.id} 
                      className="border-0 shadow-sm hover:shadow-lg transition-all cursor-pointer"
                      onClick={() => navigate(`/missoes/${mission.id}`)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <Badge className={getStatusColor(mission.status)}>
                            {getStatusLabel(mission.status)}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {format(new Date(mission.mission_date), "dd MMM", { locale: ptBR })}
                          </span>
                        </div>
                        <h3 className="font-semibold text-foreground mb-1 line-clamp-1">{mission.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                          <MapPin className="w-3 h-3" />
                          {mission.location}
                        </p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {mission.volunteers_count} voluntário{mission.volunteers_count !== 1 ? 's' : ''}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* User Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map((stat, index) => (
                <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                        <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                        <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
                      </div>
                      <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="mb-8">
              <h2 className="text-lg font-heading font-semibold text-foreground mb-4">
                Ações Rápidas
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card 
                  className="group cursor-pointer border-0 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
                  onClick={() => navigate('/relatorio-estatistico')}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <CardHeader className="relative">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors">
                        <FileText className="w-8 h-8 text-primary" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="group-hover:text-primary transition-colors">
                          Novo Relatório Estatístico
                        </CardTitle>
                        <CardDescription>
                          Registrar atividades e atendimentos
                        </CardDescription>
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardHeader>
                </Card>

                <Card 
                  className="group cursor-pointer border-0 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
                  onClick={() => navigate('/relatorio-financeiro')}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <CardHeader className="relative">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-amber-500/10 rounded-xl group-hover:bg-amber-500/20 transition-colors">
                        <DollarSign className="w-8 h-8 text-amber-500" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="group-hover:text-amber-600 transition-colors">
                          Novo Relatório Financeiro
                        </CardTitle>
                        <CardDescription>
                          Registrar receitas e despesas
                        </CardDescription>
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardHeader>
                </Card>

                <Card 
                  className="group cursor-pointer border-0 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
                  onClick={() => navigate('/missoes/nova')}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <CardHeader className="relative">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-colors">
                        <Target className="w-8 h-8 text-green-500" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="group-hover:text-green-600 transition-colors">
                          Nova Missão
                        </CardTitle>
                        <CardDescription>
                          Criar nova ação social
                        </CardDescription>
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-green-500 group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardHeader>
                </Card>
              </div>
            </div>

            {/* Recent Activity & Info */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Relatórios Recentes */}
              <Card className="lg:col-span-2 border-0 shadow-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        Relatórios Recentes
                      </CardTitle>
                      <CardDescription>
                        {isAdmin ? "Últimos relatórios da sua jurisdição" : "Seus últimos relatórios enviados"}
                      </CardDescription>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate('/relatorios')}
                    >
                      Ver todos
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                      <FileText className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground mb-4">
                      Nenhum relatório enviado ainda
                    </p>
                    <Button variant="outline" onClick={() => navigate('/relatorio-estatistico')}>
                      Criar Primeiro Relatório
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Info Card */}
              <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/5 to-secondary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-primary" />
                    {isAdmin ? "Sua Jurisdição" : "Sua Igreja"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isAdmin ? (
                    <>
                      {unionName && (
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Building2 className="w-3 h-3" />
                            União
                          </p>
                          <p className="font-medium text-foreground">{unionName}</p>
                        </div>
                      )}
                      {associationName && (
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <MapPin className="w-3 h-3" />
                            Associação
                          </p>
                          <p className="font-medium text-foreground">{associationName}</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Church className="w-3 h-3" />
                        Igreja vinculada
                      </p>
                      <p className="font-medium text-foreground">
                        {churchName || "Não vinculada"}
                      </p>
                      {associationName && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {associationName}
                        </p>
                      )}
                    </div>
                  )}
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Status do Sistema</p>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-sm font-medium text-green-600">Ativo</span>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <p className="text-xs text-muted-foreground">
                      {isAdmin 
                        ? "Você tem permissões administrativas no sistema."
                        : "Precisa de ajuda? Entre em contato com o administrador da sua associação."
                      }
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
