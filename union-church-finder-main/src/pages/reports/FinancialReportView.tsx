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
  DollarSign, 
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
  TrendingUp,
  TrendingDown,
  Wallet
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface FinancialReportFull {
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
  data: any;
  soma_entradas: number;
  total_receitas: number;
  total_despesas: number;
  saldo_atual: number;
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

const FinancialReportView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [report, setReport] = useState<FinancialReportFull | null>(null);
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
        .from('financial_reports')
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

      const formattedReport: FinancialReportFull = {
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
        soma_entradas: data.soma_entradas || 0,
        total_receitas: data.total_receitas || 0,
        total_despesas: data.total_despesas || 0,
        saldo_atual: data.saldo_atual || 0,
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
              <DollarSign className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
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
  const data = report.data || {};

  // Calcular receitas
  const receitas = [
    { label: 'Doações Recebidas', value: data.doacoesRecebidas || 0 },
    { label: 'Recoltas e Donativos', value: data.recoltasDonativos || 0 },
    { label: 'Auxílios Familiares', value: data.auxiliosFamiliares || 0 },
    { label: 'Bazar Beneficente', value: data.bazarBeneficente || 0 },
    { label: 'Oferta de Carnes', value: data.ofertaCarnes || 0 },
    { label: 'Oferta Igreja Local', value: data.ofertaIgrejaLocal || 0 },
  ];

  // Calcular despesas
  const despesas = [
    { label: 'Compra de Cestas Básicas', value: data.compraCestasBasicas || 0 },
    { label: 'Transporte', value: data.transporte || 0 },
    { label: 'Água, Luz, Telefone', value: data.aguaLuzTelefone || 0 },
    { label: 'Gás', value: data.gas || 0 },
    { label: 'Correio e Banco', value: data.correioBanco || 0 },
    { label: 'Material de Expediente', value: data.materialExpediente || 0 },
    { label: 'Medicamentos', value: data.medicamentos || 0 },
    { label: 'Escritório Regional', value: data.escritorioRegional || 0 },
  ];

  const outrasReceitas = data.outrasReceitas || [];
  const outrasDespesas = data.outrasDespesas || [];

  const totalReceitas = receitas.reduce((sum, r) => sum + r.value, 0) + 
    outrasReceitas.reduce((sum: number, r: any) => sum + (r.valor || 0), 0);
  
  const totalDespesas = despesas.reduce((sum, d) => sum + d.value, 0) +
    outrasDespesas.reduce((sum: number, d: any) => sum + (d.valor || 0), 0);
  
  const saldoAnterior = data.saldoMesAnterior || 0;
  const saldoAtual = saldoAnterior + totalReceitas - totalDespesas;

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
              <h1 className="text-2xl font-heading font-bold">Relatório Financeiro</h1>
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
              <Button onClick={() => navigate(`/relatorios/financeiro/${report.id}/editar`)}>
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
                <DollarSign className="h-5 w-5" />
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

        {/* Resumo Financeiro */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-blue-500/10 border-blue-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Wallet className="h-8 w-8 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Saldo Anterior</p>
                  <p className="text-xl font-bold">{formatCurrency(saldoAnterior)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-green-500/10 border-green-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-8 w-8 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Receitas</p>
                  <p className="text-xl font-bold text-green-600">{formatCurrency(totalReceitas)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-red-500/10 border-red-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <TrendingDown className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Despesas</p>
                  <p className="text-xl font-bold text-red-600">{formatCurrency(totalDespesas)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className={saldoAtual >= 0 ? "bg-primary/10 border-primary/20" : "bg-destructive/10 border-destructive/20"}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <DollarSign className={`h-8 w-8 ${saldoAtual >= 0 ? 'text-primary' : 'text-destructive'}`} />
                <div>
                  <p className="text-sm text-muted-foreground">Saldo Atual</p>
                  <p className={`text-xl font-bold ${saldoAtual >= 0 ? 'text-primary' : 'text-destructive'}`}>
                    {formatCurrency(saldoAtual)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Receitas */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-green-600 flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Receitas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-medium">Descrição</th>
                    <th className="text-right py-2 font-medium w-40">Valor (R$)</th>
                  </tr>
                </thead>
                <tbody>
                  {receitas.map((item, index) => (
                    item.value > 0 && (
                      <tr key={index} className="border-b border-dashed">
                        <td className="py-2">{item.label}</td>
                        <td className="text-right py-2 text-green-600">{formatCurrency(item.value)}</td>
                      </tr>
                    )
                  ))}
                  {outrasReceitas.map((item: any, index: number) => (
                    <tr key={`outras-${index}`} className="border-b border-dashed">
                      <td className="py-2">{item.descricao}</td>
                      <td className="text-right py-2 text-green-600">{formatCurrency(item.valor)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-medium bg-green-500/10">
                    <td className="py-2">Total de Receitas</td>
                    <td className="text-right py-2 text-green-600">{formatCurrency(totalReceitas)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Despesas */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-red-600 flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              Despesas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-medium">Descrição</th>
                    <th className="text-right py-2 font-medium w-40">Valor (R$)</th>
                  </tr>
                </thead>
                <tbody>
                  {despesas.map((item, index) => (
                    item.value > 0 && (
                      <tr key={index} className="border-b border-dashed">
                        <td className="py-2">{item.label}</td>
                        <td className="text-right py-2 text-red-600">{formatCurrency(item.value)}</td>
                      </tr>
                    )
                  ))}
                  {outrasDespesas.map((item: any, index: number) => (
                    <tr key={`outras-${index}`} className="border-b border-dashed">
                      <td className="py-2">{item.descricao}</td>
                      <td className="text-right py-2 text-red-600">{formatCurrency(item.valor)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-medium bg-red-500/10">
                    <td className="py-2">Total de Despesas</td>
                    <td className="text-right py-2 text-red-600">{formatCurrency(totalDespesas)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Resumo Final */}
        <Card className="mb-6 bg-muted/50">
          <CardHeader>
            <CardTitle className="text-base">Resumo do Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between py-2 border-b">
                <span>Saldo do Mês Anterior</span>
                <span className="font-medium">{formatCurrency(saldoAnterior)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-green-600">+ Total de Receitas</span>
                <span className="font-medium text-green-600">{formatCurrency(totalReceitas)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-red-600">- Total de Despesas</span>
                <span className="font-medium text-red-600">{formatCurrency(totalDespesas)}</span>
              </div>
              <div className="flex justify-between py-3 text-lg font-bold">
                <span>= Saldo Atual</span>
                <span className={saldoAtual >= 0 ? 'text-primary' : 'text-destructive'}>
                  {formatCurrency(saldoAtual)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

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

export default FinancialReportView;
