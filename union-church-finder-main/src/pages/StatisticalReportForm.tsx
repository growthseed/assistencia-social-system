import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Header } from "@/components/Header";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const itemSchema = z.object({
  quantidade: z.number().min(0),
  pessoasAuxiliadas: z.number().min(0),
  valorEstimado: z.number().min(0),
});

const statisticalReportSchema = z.object({
  reportDate: z.string().min(1, "Data do relatório é obrigatória"),
  directorName: z.string().min(1, "Nome do Diretor é obrigatório"),
  treasurerName: z.string().min(1, "Nome do Tesoureiro é obrigatório"),
  
  // Seção 1: ATIVIDADES ASSISTENCIAIS / DOAÇÕES
  familiasCadastradas: itemSchema,
  familiasAuxiliadas: itemSchema,
  cestasBasicas: itemSchema,
  generoAlimenticio: itemSchema,
  refeicoesServidas: itemSchema,
  alimentacaoCasaRepouso: itemSchema,
  roupasAgasalhos: itemSchema,
  calcados: itemSchema,
  moveisUtensilios: itemSchema,
  gasCozinha: itemSchema,
  materiaisConstrucao: itemSchema,
  frutasLegumes: itemSchema,
  brinquedos: itemSchema,
  auxilioFinanceiro: itemSchema,
  
  // Seção 2: ORIENTAÇÃO E ATENDIMENTO À SAÚDE
  orientacoesNaturalistas: itemSchema,
  tratamentosNaturais: itemSchema,
  atendimentosOdonto: itemSchema,
  acompanhamentosSaude: itemSchema,
  remediosDoados: itemSchema,
  cursosCulinaria: itemSchema,
  
  // Seção 3: ORIENTAÇÃO E ATENDIMENTO SOCIAL
  documentacaoAuxilio: itemSchema,
  encaminhamentos: itemSchema,
  valeTransportes: itemSchema,
  
  // Seção 4: EDUCAÇÃO / CAPACITAÇÃO
  cursosGratuitos: itemSchema,
  palestras: itemSchema,
  
  // Seção 5: ORIENTAÇÃO SOCIAL
  visitasDomiciliares: itemSchema,
  entrevistasContatos: itemSchema,
  reunioesUsuarios: itemSchema,
  
  observations: z.string().optional(),
});

const StatisticalReportForm = () => {
  const { toast } = useToast();
  const { user, profile } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof statisticalReportSchema>>({
    resolver: zodResolver(statisticalReportSchema),
    defaultValues: {
      reportDate: new Date().toISOString().split('T')[0],
      directorName: "",
      treasurerName: "",
      familiasCadastradas: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      familiasAuxiliadas: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      cestasBasicas: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      generoAlimenticio: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      refeicoesServidas: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      alimentacaoCasaRepouso: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      roupasAgasalhos: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      calcados: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      moveisUtensilios: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      gasCozinha: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      materiaisConstrucao: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      frutasLegumes: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      brinquedos: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      auxilioFinanceiro: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      orientacoesNaturalistas: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      tratamentosNaturais: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      atendimentosOdonto: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      acompanhamentosSaude: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      remediosDoados: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      cursosCulinaria: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      documentacaoAuxilio: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      encaminhamentos: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      valeTransportes: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      cursosGratuitos: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      palestras: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      visitasDomiciliares: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      entrevistasContatos: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      reunioesUsuarios: { quantidade: 0, pessoasAuxiliadas: 0, valorEstimado: 0 },
      observations: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof statisticalReportSchema>) => {
    if (!user || !profile?.church_id) {
      toast({
        title: "Erro",
        description: "Você precisa estar vinculado a uma igreja para enviar relatórios.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const [year, month] = values.reportDate.split('-').map(Number);

      const { error } = await supabase.from('statistical_reports').insert({
        church_id: profile.church_id,
        created_by: user.id,
        month,
        year,
        report_date: values.reportDate,
        director_name: values.directorName,
        treasurer_name: values.treasurerName,
        data: values,
        observations: values.observations || null,
      });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Relatório estatístico enviado com sucesso!",
      });

      form.reset();
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao enviar relatório. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const ItemFields = ({ name, label }: { name: any; label: string }) => (
    <div className="grid grid-cols-3 gap-3 items-end p-4 bg-card/50 rounded-lg border">
      <div className="col-span-3 mb-2">
        <span className="font-medium text-sm">{label}</span>
      </div>
      <FormField
        control={form.control}
        name={`${name}.quantidade` as any}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs">Quantidade</FormLabel>
            <FormControl>
              <Input type="number" min="0" value={field.value} onChange={e => field.onChange(parseInt(e.target.value) || 0)} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${name}.pessoasAuxiliadas` as any}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs">Pessoas Auxiliadas</FormLabel>
            <FormControl>
              <Input type="number" min="0" value={field.value} onChange={e => field.onChange(parseInt(e.target.value) || 0)} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${name}.valorEstimado` as any}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs">Valor Estimado (R$)</FormLabel>
            <FormControl>
              <Input type="number" min="0" step="0.01" value={field.value} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <Header />
      <div className="container mx-auto py-8 px-4 max-w-7xl">
        <Card>
          <CardHeader>
            <CardTitle>Relatório Estatístico</CardTitle>
            <CardDescription>
              Preencha os dados do relatório estatístico mensal
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="reportDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data do Relatório *</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="directorName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome do Diretor *</FormLabel>
                        <FormControl>
                          <Input placeholder="Digite o nome do diretor" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="treasurerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome do Tesoureiro *</FormLabel>
                        <FormControl>
                          <Input placeholder="Digite o nome do tesoureiro" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-primary">1. ATIVIDADES ASSISTENCIAIS / DOAÇÕES</h3>
                  <div className="space-y-4">
                    <ItemFields name="familiasCadastradas" label="Famílias Cadastradas" />
                    <ItemFields name="familiasAuxiliadas" label="Famílias Auxiliadas (Avulsas)" />
                    <ItemFields name="cestasBasicas" label="Cestas Básicas Distribuídas" />
                    <ItemFields name="generoAlimenticio" label="Gênero Alimentício Avulso (Kg)" />
                    <ItemFields name="refeicoesServidas" label="Refeições Servidas (Avulsas)" />
                    <ItemFields name="alimentacaoCasaRepouso" label="Alimentações / Refeições – Casa de Repouso" />
                    <ItemFields name="roupasAgasalhos" label="Roupas e Agasalhos" />
                    <ItemFields name="calcados" label="Calçados (Pares)" />
                    <ItemFields name="moveisUtensilios" label="Móveis e Utensílios" />
                    <ItemFields name="gasCozinha" label="Gás de Cozinha 13 Kg / Doados" />
                    <ItemFields name="materiaisConstrucao" label="Materiais de Construção Doados" />
                    <ItemFields name="frutasLegumes" label="Frutas e Legumes" />
                    <ItemFields name="brinquedos" label="Brinquedos Doados" />
                    <ItemFields name="auxilioFinanceiro" label="Auxílio em R$ (pgto. contas)" />
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-primary">2. ORIENTAÇÃO E ATENDIMENTO À SAÚDE</h3>
                  <div className="space-y-4">
                    <ItemFields name="orientacoesNaturalistas" label="Orientações Naturalistas Gratuitas" />
                    <ItemFields name="tratamentosNaturais" label="Tratamentos Naturais em Enfermos" />
                    <ItemFields name="atendimentosOdonto" label="Atendimentos Odontológicos Gratuitos" />
                    <ItemFields name="acompanhamentosSaude" label="Acompanhamentos à Serviço de Saúde" />
                    <ItemFields name="remediosDoados" label="Remédios Naturais e Alopatas Doados" />
                    <ItemFields name="cursosCulinaria" label="Cursos de Culinária Natural" />
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-primary">3. ORIENTAÇÃO E ATENDIMENTO SOCIAL</h3>
                  <div className="space-y-4">
                    <ItemFields name="documentacaoAuxilio" label="Documentação / Auxílio para Providenciar" />
                    <ItemFields name="encaminhamentos" label="Encaminhamentos (Trabalho, Creche, Hospitalar)" />
                    <ItemFields name="valeTransportes" label="Vale transportes / Auxílio Condução à Usuários" />
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-primary">4. EDUCAÇÃO / CAPACITAÇÃO</h3>
                  <div className="space-y-4">
                    <ItemFields name="cursosGratuitos" label="Cursos Gratuitos / Bolsas" />
                    <ItemFields name="palestras" label="Palestras / Capacitação (com detalhamento no verso)" />
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-primary">5. ORIENTAÇÃO SOCIAL</h3>
                  <div className="space-y-4">
                    <ItemFields name="visitasDomiciliares" label="Visitas Domiciliares" />
                    <ItemFields name="entrevistasContatos" label="Entrevistas / Contatos Pessoais" />
                    <ItemFields name="reunioesUsuarios" label="Reuniões com Usuários" />
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="observations"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Observações</FormLabel>
                      <FormControl>
                        <Textarea rows={4} placeholder="Informações adicionais sobre o relatório..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Enviando..." : "Enviar Relatório Estatístico"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StatisticalReportForm;
