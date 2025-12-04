import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  FileText, 
  DollarSign, 
  Search, 
  Eye,
  Edit,
  Loader2,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Report {
  id: string;
  church_id: string;
  church_name: string;
  association_name: string;
  month: number;
  year: number;
  status: string;
  created_at: string;
  submitted_at: string | null;
  director_name: string;
}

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

const STATUS_CONFIG = {
  rascunho: { label: 'Rascunho', variant: 'secondary' as const, icon: Clock },
  enviado: { label: 'Enviado', variant: 'default' as const, icon: CheckCircle },
  aprovado: { label: 'Aprovado', variant: 'default' as const, icon: CheckCircle },
  revisao: { label: 'Em Revisão', variant: 'destructive' as const, icon: AlertCircle },
};

const ReportsList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { isAdmin } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('statistical');
  const [reports, setReports] = useState<Report[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    rascunho: 0,
    enviado: 0,
    aprovado: 0,
  });

  useEffect(() => {
    loadReports();
  }, [activeTab, selectedYear, selectedMonth, selectedStatus]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const tableName = activeTab === 'statistical' ? 'statistical_reports' : 'financial_reports';
      
      let query = supabase
        .from(tableName)
        .select(`
          id,
          church_id,
          month,
          year,
          status,
          created_at,
          submitted_at,
          director_name,
          churches!inner (
            name,
            associations!inner (
              name
            )
          )
        `)
        .eq('year', parseInt(selectedYear))
        .order('created_at', { ascending: false });

      if (selectedMonth !== 'all') {
        query = query.eq('month', parseInt(selectedMonth));
      }

      if (selectedStatus !== 'all') {
        query = query.eq('status', selectedStatus);
      }

      const { data, error } = await query;

      if (error) throw error;

      const formattedReports: Report[] = (data || []).map((report: any) => ({
        id: report.id,
        church_id: report.church_id,
        church_name: report.churches?.name || 'N/A',
        association_name: report.churches?.associations?.name || 'N/A',
        month: report.month,
        year: report.year,
        status: report.status || 'enviado',
        created_at: report.created_at,
        submitted_at: report.submitted_at,
        director_name: report.director_name || 'N/A',
      }));

      setReports(formattedReports);

      // Calcular estatísticas
      const statsData = {
        total: formattedReports.length,
        rascunho: formattedReports.filter(r => r.status === 'rascunho').length,
        enviado: formattedReports.filter(r => r.status === 'enviado').length,
        aprovado: formattedReports.filter(r => r.status === 'aprovado').length,
      };
      setStats(statsData);

    } catch (error: any) {
      console.error('Erro ao carregar relatórios:', error);
      toast({
        title: 'Erro ao carregar relatórios',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = reports.filter(report =>
    report.church_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.association_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentYears = Array.from({ length: 5 }, (_, i) => 
    (new Date().getFullYear() - i).toString()
  );

  const getMonthName = (month: number) => {
    return MONTHS.find(m => m.value === month.toString())?.label || '';
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold">Relatórios</h1>
            <p className="text-muted-foreground">Gerencie os relatórios estatísticos e financeiros</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => navigate('/relatorio-estatistico')}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Estatístico
            </Button>
            <Button variant="outline" onClick={() => navigate('/relatorio-financeiro')}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Financeiro
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="statistical" className="gap-2">
              <FileText className="h-4 w-4" />
              Estatísticos
            </TabsTrigger>
            <TabsTrigger value="financial" className="gap-2">
              <DollarSign className="h-4 w-4" />
              Financeiros
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-6">
            {/* Cards de Estatísticas */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.total}</p>
                      <p className="text-sm text-muted-foreground">Total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-yellow-500/10">
                      <Clock className="h-5 w-5 text-yellow-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.rascunho}</p>
                      <p className="text-sm text-muted-foreground">Rascunhos</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-blue-500/10">
                      <CheckCircle className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.enviado}</p>
                      <p className="text-sm text-muted-foreground">Enviados</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-green-500/10">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.aprovado}</p>
                      <p className="text-sm text-muted-foreground">Aprovados</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filtros */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar por igreja..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Ano" />
                    </SelectTrigger>
                    <SelectContent>
                      {currentYears.map(year => (
                        <SelectItem key={year} value={year}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Mês" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os meses</SelectItem>
                      {MONTHS.map(month => (
                        <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os status</SelectItem>
                      <SelectItem value="rascunho">Rascunho</SelectItem>
                      <SelectItem value="enviado">Enviado</SelectItem>
                      <SelectItem value="aprovado">Aprovado</SelectItem>
                      <SelectItem value="revisao">Em Revisão</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Tabela */}
            <Card>
              <CardContent className="pt-6">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : filteredReports.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground mb-4">
                      Nenhum relatório encontrado
                    </p>
                    <Button 
                      variant="outline" 
                      onClick={() => navigate(activeTab === 'statistical' ? '/relatorio-estatistico' : '/relatorio-financeiro')}
                    >
                      Criar primeiro relatório
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Igreja</TableHead>
                          <TableHead>Associação</TableHead>
                          <TableHead>Período</TableHead>
                          <TableHead>Diretor</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Data Envio</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredReports.map((report) => {
                          const statusConfig = STATUS_CONFIG[report.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.enviado;
                          const StatusIcon = statusConfig.icon;
                          
                          return (
                            <TableRow key={report.id}>
                              <TableCell className="font-medium">{report.church_name}</TableCell>
                              <TableCell>{report.association_name}</TableCell>
                              <TableCell>{getMonthName(report.month)} / {report.year}</TableCell>
                              <TableCell>{report.director_name}</TableCell>
                              <TableCell>
                                <Badge variant={statusConfig.variant} className="gap-1">
                                  <StatusIcon className="h-3 w-3" />
                                  {statusConfig.label}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {report.submitted_at 
                                  ? format(new Date(report.submitted_at), 'dd/MM/yyyy', { locale: ptBR })
                                  : format(new Date(report.created_at), 'dd/MM/yyyy', { locale: ptBR })
                                }
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => navigate(`/relatorios/${activeTab === 'statistical' ? 'estatistico' : 'financeiro'}/${report.id}`)}
                                    title="Visualizar"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  {report.status === 'rascunho' && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => navigate(`/relatorios/${activeTab === 'statistical' ? 'estatistico' : 'financeiro'}/${report.id}/editar`)}
                                      title="Editar"
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ReportsList;
