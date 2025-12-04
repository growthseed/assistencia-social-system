import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  FileText, 
  Printer,
  Edit,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  Building2,
  User,
  Calendar,
  MapPin,
  Users,
  Heart,
  DollarSign
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ReportData {
  quantidade: number;
  pessoasAuxiliadas: number;
  valorEstimado: number;
}

interface StatisticalReportFull {
  id: string;
  church_id: string;
  month: number;
  year: number;
  status: string;
  created_at: string;
  submitted_at: string | null;
  approved_at: string | null;
  director_name: string;
  treasurer_name: string;
  observations: string | null;
  revision_notes: string | null;
  data: Record<string, ReportData>;
  church_name: string;
  church_city: string;
  church_state: string;
  association_name: string;
  union_name: string;
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const STATUS_CONFIG = {
  rascunho: { label: 'Rascunho', variant: 'secondary' as const, icon: Clock },
  enviado: { label: 'Enviado', variant: 'default' as const, icon: CheckCircle },
  aprovado: { label: 'Aprovado', variant: 'default' as const, icon: CheckCircle },
  revisao: { label: 'Em Revisão', variant: 'destructive' as const, icon: AlertCircle },
};

const REPORT_SECTIONS = [
  {
    title: 'ATIVIDADES ASSISTENCIAIS / DOAÇÕES',
    items: [
      { key: 'cestaBasica', label: 'Cesta Básica' },
      { key: 'sopa', label: 'Sopa' },
      { key: 'lanche', label: 'Lanche' },
      { key: 'roupas', label: 'Roupas' },
      { key: 'calcados', label: 'Calçados' },
      { key: 'cobertores', label: 'Cobertores' },
      { key: 'colchoes', label: 'Colchões' },
      { key: 'moveis', label: 'Móveis' },
      { key: 'materialConstrucao', label: 'Material de Construção' },
      { key: 'materialEscolar', label: 'Material Escolar' },
      { key: 'brinquedos', label: 'Brinquedos' },
      { key: 'instrumentosMusicais', label: 'Instrumentos Musicais' },
      { key: 'livros', label: 'Livros' },
      { key: 'outrasAtividades', label: 'Outras Atividades' },
    ],
  },
  {
    title: 'ORIENTAÇÃO E ATENDIMENTO À SAÚDE',
    items: [
      { key: 'atendimentosMedicos', label: 'Atendimentos Médicos' },
      { key: 'atendimentosOdontologicos', label: 'Atendimentos Odontológicos' },
      { key: 'atendimentosPsicologicos', label: 'Atendimentos Psicológicos' },
      { key: 'doacaoSangue', label: 'Doação de Sangue' },
      { key: 'palestrasOrientacaoSaude', label: 'Palestras de Orientação em Saúde' },
      { key: 'outrosAtendimentosSaude', label: 'Outros Atendimentos' },
    ],
  },
  {
    title: 'ORIENTAÇÃO E ATENDIMENTO SOCIAL',
    items: [
      { key: 'visitasDomiciliares', label: 'Visitas Domiciliares' },
      { key: 'visitasHospitais', label: 'Visitas a Hospitais' },
      { key: 'visitasAsilos', label: 'Visitas a Asilos' },
    ],
  },
  {
    title: 'EDUCAÇÃO / CAPACITAÇÃO',
    items: [
      { key: 'cursosCapacitacao', label: 'Cursos de Capacitação' },
      { key: 'oficinas', label: 'Oficinas' },
    ],
  },
  {
    title: 'ORIENTAÇÃO SOCIAL',
    items: [
      { key: 'palestrasEducativas', label: 'Palestras Educativas' },
      { key: 'campanhasPreventivas', label: 'Campanhas Preventivas' },
      { key: 'eventosComunitarios', label: 'Eventos Comunitários' },
    ],
  },
];

const StatisticalReportView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [report, setReport] = useState<StatisticalReportFull | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadReport();
    }
  }, [id]);

  const loadReport = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('statistical_reports')
        .select(`
          *,
          churches!inner (
            name,
            city,
            state,
            associations!inner (
              name,
              unions!inner (
                name
              )
            )
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      const formattedReport: StatisticalReportFull = {
        id: data.id,
        church_id: data.church_id,
        month: data.month,
        year: data.year,
        status: data.status || 'enviado',
        created_at: data.created_at,
        submitted_at: data.submitted_at,
        approved_at: data.approved_at,
        director_name: data.director_name,
        treasurer_name: data.treasurer_name,
        observations: data.observations,
        revision_notes: data.revision_notes,
        data: data.data || {},
        church_name: data.churches?.name || 'N/A',
        church_city: data.churches?.city || '',
        church_state: data.churches?.state || '',
        association_name: data.churches?.associations?.name || 'N/A',
        union_name: data.churches?.associations?.unions?.name || 'N/A',
      };

      setReport(formattedReport);
    } catch (error: any) {
      console.error('Erro ao carregar relatório:', error);
      toast({
        title: 'Erro ao carregar relatório',
        description: error.message,
        variant: 'destructive',
      });
      navigate('/relatorios');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const calculateSectionTotals = (sectionItems: { key: string; label: string }[]) => {
    if (!report?.data) return { quantidade: 0, pessoas: 0, valor: 0 };
    
    return sectionItems.reduce((acc, item) => {
      const itemData = report.data[item.key];
      if (itemData) {
        acc.quantidade += itemData.quantidade || 0;
        acc.pessoas += itemData.pessoasAuxiliadas || 0;
        acc.valor += itemData.valorEstimado || 0;
      }
      return acc;
    }, { quantidade: 0, pessoas: 0, valor: 0 });
  };

  const calculateGrandTotals = () => {
    return REPORT_SECTIONS.reduce((acc, section) => {
      const sectionTotals = calculateSectionTotals(section.items);
      acc.quantidade += sectionTotals.quantidade;
      acc.pessoas += sectionTotals.pessoas;
      acc.valor += sectionTotals.valor;
      return acc;
    }, { quantidade: 0, pessoas: 0, valor: 0 });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="py-8 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">Relatório não encontrado</p>
              <Button variant="link" onClick={() => navigate('/relatorios')}>
                Voltar para lista de relatórios
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[report.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.enviado;
  const StatusIcon = statusConfig.icon;
  const grandTotals = calculateGrandTotals();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 print:hidden">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/relatorios')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-heading font-bold">Relatório Estatístico</h1>
              <p className="text-muted-foreground">
                {MONTHS[report.month - 1]} de {report.year}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
            {report.status === 'rascunho' && (
              <Button onClick={() => navigate(`/relatorios/estatistico/${report.id}/editar`)}>
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Button>
            )}
          </div>
        </div>

        {/* Informações do Relatório */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Informações Gerais
              </CardTitle>
              <Badge variant={statusConfig.variant} className="gap-1">
                <StatusIcon className="h-3 w-3" />
                {statusConfig.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Igreja
                </p>
                <p className="font-medium">{report.church_name}</p>
                <p className="text-sm text-muted-foreground">
                  {report.church_city}, {report.church_state}
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Associação
                </p>
                <p className="font-medium">{report.association_name}</p>
                <p className="text-sm text-muted-foreground">{report.union_name}</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Período
                </p>
                <p className="font-medium">{MONTHS[report.month - 1]} / {report.year}</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Diretor
                </p>
                <p className="font-medium">{report.director_name}</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Tesoureiro
                </p>
                <p className="font-medium">{report.treasurer_name}</p>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Enviado em</p>
                <p className="font-medium">
                  {format(new Date(report.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                </p>
              </div>
            </div>

            {report.revision_notes && (
              <div className="mt-6 p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                <p className="text-sm font-medium text-destructive mb-1">Notas de Revisão:</p>
                <p className="text-sm">{report.revision_notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Resumo Geral */}
        <Card className="mb-6 bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-base">Resumo Geral</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Heart className="h-5 w-5 text-primary" />
                </div>
                <p className="text-3xl font-bold text-primary">{grandTotals.quantidade}</p>
                <p className="text-sm text-muted-foreground">Total Atividades</p>
              </div>
              <div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <p className="text-3xl font-bold text-primary">{grandTotals.pessoas}</p>
                <p className="text-sm text-muted-foreground">Pessoas Auxiliadas</p>
              </div>
              <div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                </div>
                <p className="text-3xl font-bold text-primary">{formatCurrency(grandTotals.valor)}</p>
                <p className="text-sm text-muted-foreground">Valor Estimado</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Seções do Relatório */}
        {REPORT_SECTIONS.map((section) => {
          const sectionTotals = calculateSectionTotals(section.items);
          const hasData = sectionTotals.quantidade > 0 || sectionTotals.pessoas > 0 || sectionTotals.valor > 0;
          
          if (!hasData) return null;
          
          return (
            <Card key={section.title} className="mb-6">
              <CardHeader>
                <CardTitle className="text-base font-semibold">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 font-medium">Item</th>
                        <th className="text-right py-2 font-medium w-24">Qtd.</th>
                        <th className="text-right py-2 font-medium w-24">Pessoas</th>
                        <th className="text-right py-2 font-medium w-32">Valor (R$)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {section.items.map((item) => {
                        const itemData = report.data?.[item.key];
                        if (!itemData || (itemData.quantidade === 0 && itemData.pessoasAuxiliadas === 0 && itemData.valorEstimado === 0)) {
                          return null;
                        }
                        return (
                          <tr key={item.key} className="border-b border-dashed">
                            <td className="py-2">{item.label}</td>
                            <td className="text-right py-2">{itemData.quantidade || 0}</td>
                            <td className="text-right py-2">{itemData.pessoasAuxiliadas || 0}</td>
                            <td className="text-right py-2">{formatCurrency(itemData.valorEstimado || 0)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="font-medium bg-muted/50">
                        <td className="py-2">Subtotal</td>
                        <td className="text-right py-2">{sectionTotals.quantidade}</td>
                        <td className="text-right py-2">{sectionTotals.pessoas}</td>
                        <td className="text-right py-2">{formatCurrency(sectionTotals.valor)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Observações */}
        {report.observations && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Observações</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{report.observations}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default StatisticalReportView;
