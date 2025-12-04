import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  FileText, 
  DollarSign, 
  Building2,
  Church,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  BarChart3,
  TrendingUp,
  Users,
  Calendar,
  Download,
  Eye
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const MONTHS = [
  { value: '1', label: 'Janeiro' },
  { value: '2', label: 'Fevereiro' },
  { value: '3', label: 'Março' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Maio' },
  { value: '6', label: 'Junho' },
  { value: '7', label: 'Julho' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' },
];

const COLORS = ['#22c55e', '#3b82f6', '#eab308', '#ef4444'];

interface Association {
  id: string;
  name: string;
}

interface ReportSummary {
  total_churches: number;
  churches_with_statistical: number;
  churches_with_financial: number;
  statistical_by_status: Record<string, number>;
  financial_by_status: Record<string, number>;
}

interface MonthlyData {
  month: string;
  estatisticos: number;
  financeiros: number;
}

const ReportsDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { isAdmin, userRole } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState((new Date().getMonth() + 1).toString());
  const [selectedAssociation, setSelectedAssociation] = useState('all');
  
  const [associations, setAssociations] = useState<Association[]>([]);
  const [summary, setSummary] = useState<ReportSummary>({
    total_churches: 0,
    churches_with_statistical: 0,
    churches_with_financial: 0,
    statistical_by_status: {},
    financial_by_status: {},
  });
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [topChurches, setTopChurches] = useState<any[]>([]);

  useEffect(() => {
    loadAssociations();
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [selectedYear, selectedMonth, selectedAssociation]);

  const loadAssociations = async () => {
    try {
      const { data, error } = await supabase
        .from('associations')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setAssociations(data || []);
    } catch (error: any) {
      console.error('Erro ao carregar associações:', error);
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Carregar total de igrejas
      let churchQuery = supabase.from('churches').select('id', { count: 'exact' });
      if (selectedAssociation !== 'all') {
        churchQuery = churchQuery.eq('association_id', selectedAssociation);
      }
      const { count: totalChurches } = await churchQuery;

      // Carregar relatórios estatísticos do período
      let statQuery = supabase
        .from('statistical_reports')
        .select('id, church_id, status')
        .eq('year', parseInt(selectedYear))
        .eq('month', parseInt(selectedMonth));

      const { data: statReports } = await statQuery;

      // Carregar relatórios financeiros do período
      let finQuery = supabase
        .from('financial_reports')
        .select('id, church_id, status')
        .eq('year', parseInt(selectedYear))
        .eq('month', parseInt(selectedMonth));

      const { data: finReports } = await finQuery;

      // Calcular resumo
      const statByStatus: Record<string, number> = {};
      const finByStatus: Record<string, number> = {};
      const churchesWithStat = new Set<string>();
      const churchesWithFin = new Set<string>();

      (statReports || []).forEach(r => {
        statByStatus[r.status] = (statByStatus[r.status] || 0) + 1;
        churchesWithStat.add(r.church_id);
      });

      (finReports || []).forEach(r => {
        finByStatus[r.status] = (finByStatus[r.status] || 0) + 1;
        churchesWithFin.add(r.church_id);
      });

      setSummary({
        total_churches: totalChurches || 0,
        churches_with_statistical: churchesWithStat.size,
        churches_with_financial: churchesWithFin.size,
        statistical_by_status: statByStatus,
        financial_by_status: finByStatus,
      });

      // Carregar dados mensais do ano
      const monthlyStats: MonthlyData[] = [];
      for (let m = 1; m <= 12; m++) {
        const { count: statCount } = await supabase
          .from('statistical_reports')
          .select('id', { count: 'exact' })
          .eq('year', parseInt(selectedYear))
          .eq('month', m);

        const { count: finCount } = await supabase
          .from('financial_reports')
          .select('id', { count: 'exact' })
          .eq('year', parseInt(selectedYear))
          .eq('month', m);

        monthlyStats.push({
          month: MONTHS[m - 1].label.substring(0, 3),
          estatisticos: statCount || 0,
          financeiros: finCount || 0,
        });
      }
      setMonthlyData(monthlyStats);

      // Top igrejas com mais relatórios
      const { data: churchReportCounts } = await supabase
        .from('statistical_reports')
        .select('church_id, churches(name)')
        .eq('year', parseInt(selectedYear));

      const churchCounts: Record<string, { name: string; count: number }> = {};
      (churchReportCounts || []).forEach((r: any) => {
        if (!churchCounts[r.church_id]) {
          churchCounts[r.church_id] = { name: r.churches?.name || 'N/A', count: 0 };
        }
        churchCounts[r.church_id].count++;
      });

      const sortedChurches = Object.entries(churchCounts)
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 5)
        .map(([id, data]) => ({ id, ...data }));

      setTopChurches(sortedChurches);

    } catch (error: any) {
      console.error('Erro ao carregar dashboard:', error);
      toast({
        title: 'Erro ao carregar dados',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const currentYears = Array.from({ length: 5 }, (_, i) => 
    (new Date().getFullYear() - i).toString()
  );

  const statCompletionRate = summary.total_churches > 0 
    ? Math.round((summary.churches_with_statistical / summary.total_churches) * 100) 
    : 0;

  const finCompletionRate = summary.total_churches > 0 
    ? Math.round((summary.churches_with_financial / summary.total_churches) * 100) 
    : 0;

  const statusPieData = [
    { name: 'Aprovados', value: (summary.statistical_by_status.aprovado || 0), color: '#22c55e' },
    { name: 'Enviados', value: (summary.statistical_by_status.enviado || 0), color: '#3b82f6' },
    { name: 'Rascunhos', value: (summary.statistical_by_status.rascunho || 0), color: '#eab308' },
    { name: 'Em Revisão', value: (summary.statistical_by_status.revisao || 0), color: '#ef4444' },
  ].filter(d => d.value > 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-heading font-bold">Dashboard de Relatórios</h1>
            <p className="text-muted-foreground">Visão geral e consolidação dos relatórios</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-[100px]">
                <SelectValue placeholder="Ano" />
              </SelectTrigger>
              <SelectContent>
                {currentYears.map(year => (
                  <SelectItem key={year} value={year}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Mês" />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map(month => (
                  <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {(isAdmin || userRole === 'admin_uniao') && (
              <Select value={selectedAssociation} onValueChange={setSelectedAssociation}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Associação" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas Associações</SelectItem>
                  {associations.map(assoc => (
                    <SelectItem key={assoc.id} value={assoc.id}>{assoc.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Button variant="outline" onClick={() => navigate('/relatorios')}>
              <Eye className="h-4 w-4 mr-2" />
              Ver Relatórios
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Cards de Resumo */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <Church className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{summary.total_churches}</p>
                      <p className="text-sm text-muted-foreground">Total de Igrejas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-blue-500/10">
                      <FileText className="h-6 w-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{summary.churches_with_statistical}</p>
                      <p className="text-sm text-muted-foreground">Enviaram Estatístico</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-green-500/10">
                      <DollarSign className="h-6 w-6 text-green-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{summary.churches_with_financial}</p>
                      <p className="text-sm text-muted-foreground">Enviaram Financeiro</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-yellow-500/10">
                      <Clock className="h-6 w-6 text-yellow-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {summary.total_churches - summary.churches_with_statistical}
                      </p>
                      <p className="text-sm text-muted-foreground">Pendentes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Taxa de Conclusão */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Taxa de Envio - Estatísticos
                  </CardTitle>
                  <CardDescription>
                    {summary.churches_with_statistical} de {summary.total_churches} igrejas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progresso</span>
                      <span className="font-medium">{statCompletionRate}%</span>
                    </div>
                    <Progress value={statCompletionRate} className="h-3" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-500" />
                    Taxa de Envio - Financeiros
                  </CardTitle>
                  <CardDescription>
                    {summary.churches_with_financial} de {summary.total_churches} igrejas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progresso</span>
                      <span className="font-medium">{finCompletionRate}%</span>
                    </div>
                    <Progress value={finCompletionRate} className="h-3" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Gráfico de Barras - Relatórios por Mês */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Relatórios por Mês - {selectedYear}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="estatisticos" fill="#3b82f6" name="Estatísticos" />
                      <Bar dataKey="financeiros" fill="#22c55e" name="Financeiros" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Gráfico de Pizza - Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Status dos Relatórios Estatísticos
                  </CardTitle>
                  <CardDescription>
                    {MONTHS.find(m => m.value === selectedMonth)?.label} / {selectedYear}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {statusPieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={statusPieData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {statusPieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                      Nenhum relatório no período
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Top Igrejas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Igrejas com Mais Relatórios em {selectedYear}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topChurches.length > 0 ? (
                  <div className="space-y-4">
                    {topChurches.map((church, index) => (
                      <div key={church.id} className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{church.name}</p>
                        </div>
                        <Badge variant="secondary">{church.count} relatórios</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-4">
                    Nenhum relatório encontrado no período
                  </p>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default ReportsDashboard;
