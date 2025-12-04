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
import { useState, useEffect } from "react";
import { Trash2, Plus } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CurrencyInput } from "@/components/CurrencyInput";

const financialReportSchema = z.object({
  reportDate: z.string().min(1, "Data do relatório é obrigatória"),
  directorName: z.string().min(1, "Nome do Diretor é obrigatório"),
  treasurerName: z.string().min(1, "Nome do Tesoureiro é obrigatório"),
  
  // Receitas
  doacoesRecebidas: z.number().min(0),
  recoltasDonativos: z.number().min(0),
  auxiliosFamiliares: z.number().min(0),
  bazarBeneficente: z.number().min(0),
  ofertaCarnes: z.number().min(0),
  ofertaIgrejaLocal: z.number().min(0),
  outrasReceitas: z.array(z.object({
    descricao: z.string().min(1, "Descrição é obrigatória"),
    valor: z.number().min(0),
  })),
  saldoMesAnterior: z.number().min(0),
  
  // Despesas
  compraCestasBasicas: z.number().min(0),
  transporte: z.number().min(0),
  aguaLuzTelefone: z.number().min(0),
  gas: z.number().min(0),
  correioBanco: z.number().min(0),
  materialExpediente: z.number().min(0),
  medicamentos: z.number().min(0),
  escritorioRegional: z.number().min(0),
  outrasDespesas: z.array(z.object({
    descricao: z.string().min(1, "Descrição é obrigatória"),
    valor: z.number().min(0),
  })),
  
  observations: z.string().optional(),
});

const FinancialReportForm = () => {
  const { toast } = useToast();
  const { user, profile } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof financialReportSchema>>({
    resolver: zodResolver(financialReportSchema),
    defaultValues: {
      reportDate: new Date().toISOString().split('T')[0],
      directorName: "",
      treasurerName: "",
      doacoesRecebidas: 0,
      recoltasDonativos: 0,
      auxiliosFamiliares: 0,
      bazarBeneficente: 0,
      ofertaCarnes: 0,
      ofertaIgrejaLocal: 0,
      outrasReceitas: [],
      saldoMesAnterior: 0,
      compraCestasBasicas: 0,
      transporte: 0,
      aguaLuzTelefone: 0,
      gas: 0,
      correioBanco: 0,
      materialExpediente: 0,
      medicamentos: 0,
      escritorioRegional: 0,
      outrasDespesas: [],
      observations: "",
    },
  });

  // Buscar saldo do mês anterior
  useEffect(() => {
    const fetchPreviousBalance = async () => {
      if (!profile?.church_id) return;
      
      const date = new Date(form.getValues('reportDate'));
      const previousMonth = date.getMonth() === 0 ? 11 : date.getMonth() - 1;
      const previousYear = date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear();

      const { data, error } = await supabase
        .from('financial_reports')
        .select('saldo_atual')
        .eq('church_id', profile.church_id)
        .eq('month', previousMonth + 1)
        .eq('year', previousYear)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (data && !error) {
        form.setValue('saldoMesAnterior', data.saldo_atual || 0);
      }
    };

    fetchPreviousBalance();
  }, [form.watch('reportDate'), profile?.church_id]);

  const watchAllFields = form.watch();

  const calculateTotals = () => {
    const outrasReceitasTotal = (watchAllFields.outrasReceitas || []).reduce(
      (sum, item) => sum + (item.valor || 0), 0
    );

    const somaEntradas = 
      (watchAllFields.doacoesRecebidas || 0) +
      (watchAllFields.recoltasDonativos || 0) +
      (watchAllFields.auxiliosFamiliares || 0) +
      (watchAllFields.bazarBeneficente || 0) +
      (watchAllFields.ofertaCarnes || 0) +
      (watchAllFields.ofertaIgrejaLocal || 0) +
      outrasReceitasTotal;

    const totalReceitas = somaEntradas + (watchAllFields.saldoMesAnterior || 0);

    const outrasDespesasTotal = (watchAllFields.outrasDespesas || []).reduce(
      (sum, item) => sum + (item.valor || 0), 0
    );

    const totalDespesas = 
      (watchAllFields.compraCestasBasicas || 0) +
      (watchAllFields.transporte || 0) +
      (watchAllFields.aguaLuzTelefone || 0) +
      (watchAllFields.gas || 0) +
      (watchAllFields.correioBanco || 0) +
      (watchAllFields.materialExpediente || 0) +
      (watchAllFields.medicamentos || 0) +
      (watchAllFields.escritorioRegional || 0) +
      outrasDespesasTotal;

    return {
      somaEntradas,
      totalReceitas,
      totalDespesas,
      saldoAtual: totalReceitas - totalDespesas,
    };
  };

  const totals = calculateTotals();

  const onSubmit = async (values: z.infer<typeof financialReportSchema>) => {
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

      const { error } = await supabase.from('financial_reports').insert({
        church_id: profile.church_id,
        created_by: user.id,
        month,
        year,
        report_date: values.reportDate,
        director_name: values.directorName,
        treasurer_name: values.treasurerName,
        data: values,
        soma_entradas: totals.somaEntradas,
        total_receitas: totals.totalReceitas,
        total_despesas: totals.totalDespesas,
        saldo_atual: totals.saldoAtual,
        observations: values.observations || null,
      });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Relatório financeiro enviado com sucesso!",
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <Header />
      <div className="container mx-auto py-8 px-4 max-w-5xl">
        <Card>
          <CardHeader>
            <CardTitle>Relatório Financeiro</CardTitle>
            <CardDescription>
              Preencha os dados do relatório financeiro mensal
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
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-success">RECEITAS (Entradas)</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const current = form.getValues('outrasReceitas') || [];
                        form.setValue('outrasReceitas', [...current, { descricao: '', valor: 0 }]);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Receita
                    </Button>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-success/10">
                          <TableHead className="font-bold text-success">Categoria</TableHead>
                          <TableHead className="font-bold text-success text-right w-[200px]">Valor (R$)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Doações Recebidas</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="doacoesRecebidas"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Recoltas / Donativos</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="recoltasDonativos"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Auxílios Familiares</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="auxiliosFamiliares"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Bazar Beneficentes</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="bazarBeneficente"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Of. Carnês</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="ofertaCarnes"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Of. Igreja Local</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="ofertaIgrejaLocal"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        {form.watch('outrasReceitas')?.map((_, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`outrasReceitas.${index}.descricao` as any}
                                render={({ field }) => (
                                  <FormControl>
                                    <Input placeholder="Categoria / Descrição" {...field} />
                                  </FormControl>
                                )}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center gap-2 justify-end">
                                <FormField
                                  control={form.control}
                                  name={`outrasReceitas.${index}.valor` as any}
                                  render={({ field }) => (
                                    <FormControl>
                                      <CurrencyInput
                                        value={field.value}
                                        onChange={field.onChange}
                                      />
                                    </FormControl>
                                  )}
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    const current = form.getValues('outrasReceitas') || [];
                                    form.setValue('outrasReceitas', current.filter((_, i) => i !== index));
                                  }}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  
                  <div className="p-4 bg-success/10 rounded-lg border border-success/20">
                    <p className="text-lg font-semibold text-success">
                      SOMA DAS ENTRADAS: {formatCurrency(totals.somaEntradas)}
                    </p>
                  </div>

                  <div className="border rounded-lg p-4 bg-muted/30">
                    <FormField
                      control={form.control}
                      name="saldoMesAnterior"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-semibold">+ SALDO DO MÊS ANTERIOR</FormLabel>
                          <FormControl>
                            <CurrencyInput
                              value={field.value}
                              onChange={field.onChange}
                              className="text-lg font-medium"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="p-4 bg-primary/10 rounded-lg border-2 border-primary/30">
                    <p className="text-xl font-bold text-primary">
                      TOTAL RECEITAS: {formatCurrency(totals.totalReceitas)}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-danger">DESPESAS</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const current = form.getValues('outrasDespesas') || [];
                        form.setValue('outrasDespesas', [...current, { descricao: '', valor: 0 }]);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Despesa
                    </Button>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-destructive/10">
                          <TableHead className="font-bold text-destructive">Categoria</TableHead>
                          <TableHead className="font-bold text-destructive text-right w-[200px]">Valor (R$)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Compra de Cestas Básicas</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="compraCestasBasicas"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Transporte</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="transporte"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Água / Luz / Telefone</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="aguaLuzTelefone"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Gás</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="gas"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Correio / Banco</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="correioBanco"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Material Expediente</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="materialExpediente"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Medicamentos</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="medicamentos"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">20% Escritório Regional (das entradas)</TableCell>
                          <TableCell className="text-right">
                            <FormField
                              control={form.control}
                              name="escritorioRegional"
                              render={({ field }) => (
                                <FormControl>
                                  <CurrencyInput
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                        {form.watch('outrasDespesas')?.map((_, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`outrasDespesas.${index}.descricao` as any}
                                render={({ field }) => (
                                  <FormControl>
                                    <Input placeholder="Categoria / Descrição" {...field} />
                                  </FormControl>
                                )}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center gap-2 justify-end">
                                <FormField
                                  control={form.control}
                                  name={`outrasDespesas.${index}.valor` as any}
                                  render={({ field }) => (
                                    <FormControl>
                                      <CurrencyInput
                                        value={field.value}
                                        onChange={field.onChange}
                                      />
                                    </FormControl>
                                  )}
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    const current = form.getValues('outrasDespesas') || [];
                                    form.setValue('outrasDespesas', current.filter((_, i) => i !== index));
                                  }}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  
                  <div className="p-4 bg-danger/10 rounded-lg border border-danger/20">
                    <p className="text-lg font-semibold text-danger">
                      SOMA DAS DESPESAS: {formatCurrency(totals.totalDespesas)}
                    </p>
                  </div>
                </div>

                <div className={`p-6 rounded-lg border-2 ${totals.saldoAtual >= 0 ? 'bg-primary/10 border-primary/30' : 'bg-danger/10 border-danger/30'}`}>
                  <p className={`text-2xl font-bold ${totals.saldoAtual >= 0 ? 'text-primary' : 'text-danger'}`}>
                    = SALDO ATUAL: {formatCurrency(totals.saldoAtual)}
                  </p>
                </div>

                <FormField
                  control={form.control}
                  name="observations"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Observações</FormLabel>
                      <FormControl>
                        <Textarea rows={4} placeholder="Descrever outras receitas/despesas e informações adicionais..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Enviando..." : "Enviar Relatório Financeiro"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FinancialReportForm;
