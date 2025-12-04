# Sprint 4 - Sistema de Relatórios Aprimorado

## Status: 🟡 EM ANDAMENTO

**Data de Início:** 04/12/2025
**Previsão de Conclusão:** 10/12/2025

---

## Objetivos da Sprint

| # | Objetivo | Status |
|---|----------|--------|
| 1 | Sistema de visualização de relatórios enviados | ✅ Concluído |
| 2 | Dashboard de consolidação com gráficos | ✅ Concluído |
| 3 | Filtros por período, status e igreja | ✅ Concluído |
| 4 | Páginas de detalhes dos relatórios | ✅ Concluído |
| 5 | Menu de navegação atualizado | ✅ Concluído |
| 6 | Sistema de status (rascunho, enviado, aprovado, revisão) | ✅ Concluído |
| 7 | Exportação PDF/Excel | 🔲 Pendente |
| 8 | Melhorias nos formulários (wizard, auto-save) | 🔲 Pendente |

---

## Alterações no Banco de Dados

### Campos Adicionados

**Tabela `statistical_reports`:**
- `status` (TEXT) - Valores: 'rascunho', 'enviado', 'aprovado', 'revisao'
- `submitted_at` (TIMESTAMPTZ) - Data de envio
- `approved_at` (TIMESTAMPTZ) - Data de aprovação
- `approved_by` (UUID) - Usuário que aprovou
- `revision_notes` (TEXT) - Notas de revisão

**Tabela `financial_reports`:**
- `status` (TEXT) - Valores: 'rascunho', 'enviado', 'aprovado', 'revisao'
- `submitted_at` (TIMESTAMPTZ) - Data de envio
- `approved_at` (TIMESTAMPTZ) - Data de aprovação
- `approved_by` (UUID) - Usuário que aprovou
- `revision_notes` (TEXT) - Notas de revisão

### Índices Criados

```sql
idx_statistical_reports_church_date (church_id, year, month)
idx_statistical_reports_status (status)
idx_financial_reports_church_date (church_id, year, month)
idx_financial_reports_status (status)
```

### Views Criadas

```sql
v_statistical_reports_full - Relatórios estatísticos com dados da igreja
v_financial_reports_full - Relatórios financeiros com dados da igreja
```

### Funções Criadas

```sql
get_reports_summary(year, month, association_id, union_id)
get_statistical_consolidation(year, month, association_id, union_id)
```

---

## Arquivos Criados

| Arquivo | Descrição |
|---------|-----------|
| `src/pages/reports/ReportsList.tsx` | Lista de relatórios com filtros (~550 linhas) |
| `src/pages/reports/ReportsDashboard.tsx` | Dashboard de consolidação (~400 linhas) |
| `src/pages/reports/StatisticalReportView.tsx` | Visualização do relatório estatístico (~650 linhas) |
| `src/pages/reports/FinancialReportView.tsx` | Visualização do relatório financeiro (~450 linhas) |
| `src/pages/reports/index.ts` | Exportação dos componentes |

---

## Arquivos Modificados

| Arquivo | Alterações |
|---------|------------|
| `src/App.tsx` | Novas rotas de relatórios adicionadas |
| `src/components/Header.tsx` | Menu de relatórios com dropdown |
| `src/pages/Dashboard.tsx` | Links para dashboard de relatórios |

---

## Novas Rotas

| Rota | Componente | Descrição |
|------|------------|-----------|
| `/relatorios` | ReportsList | Lista de todos os relatórios |
| `/relatorios/dashboard` | ReportsDashboard | Dashboard de consolidação |
| `/relatorios/estatistico/:id` | StatisticalReportView | Visualização do relatório estatístico |
| `/relatorios/financeiro/:id` | FinancialReportView | Visualização do relatório financeiro |

---

## Funcionalidades Implementadas

### Lista de Relatórios (ReportsList)
- [x] Tabs para alternar entre relatórios estatísticos e financeiros
- [x] Cards de resumo (total, rascunhos, enviados, aprovados)
- [x] Filtro por ano
- [x] Filtro por mês
- [x] Filtro por status
- [x] Busca por nome da igreja
- [x] Tabela com dados do relatório
- [x] Badges de status com ícones
- [x] Botões de ação (visualizar, editar)
- [x] Estado vazio com call-to-action
- [x] Loading state

### Dashboard de Consolidação (ReportsDashboard)
- [x] Cards de resumo geral
- [x] Filtros por ano, mês e associação
- [x] Barra de progresso de taxa de envio
- [x] Gráfico de barras (relatórios por mês)
- [x] Gráfico de pizza (status dos relatórios)
- [x] Ranking de igrejas com mais relatórios
- [x] Responsividade mobile

### Visualização de Relatório Estatístico
- [x] Informações gerais (igreja, associação, período)
- [x] Badge de status com ícone
- [x] Card resumo geral com totais
- [x] 5 seções detalhadas do relatório
- [x] Subtotais por seção
- [x] Oculta seções vazias
- [x] Botão de imprimir
- [x] Notas de revisão (quando aplicável)
- [x] Observações

### Visualização de Relatório Financeiro
- [x] Informações gerais (igreja, associação, período)
- [x] Badge de status
- [x] 4 cards de resumo (saldo anterior, receitas, despesas, saldo atual)
- [x] Tabela de receitas com subtotal
- [x] Tabela de despesas com subtotal
- [x] Suporte a outras receitas/despesas dinâmicas
- [x] Resumo final do mês
- [x] Cores indicativas (verde receita, vermelho despesa)
- [x] Botão de imprimir

### Menu de Navegação
- [x] Dropdown de relatórios no header
- [x] Itens: Ver Relatórios, Dashboard, Novo Estatístico, Novo Financeiro
- [x] Destaque quando em rota de relatórios
- [x] Versão mobile com seção dedicada

---

## Próximos Passos

### Pendentes nesta Sprint:
1. **Exportação PDF/Excel**
   - Implementar biblioteca de geração de PDF
   - Botão de exportar na visualização
   - Exportar lista filtrada

2. **Melhorias nos Formulários**
   - Wizard multi-step
   - Auto-save como rascunho
   - Preview antes de envio

### Para Sprint 5:
1. Sistema de aprovação (aprovar/solicitar revisão)
2. Notificações para administradores
3. Histórico/timeline por igreja
4. Relatórios consolidados por período

---

## Comandos de Desenvolvimento

```bash
# Iniciar desenvolvimento
cd union-church-finder-main
npm run dev

# Build para produção
npm run build
```

---

## Estrutura de Pastas

```
src/
├── pages/
│   ├── reports/
│   │   ├── index.ts
│   │   ├── ReportsList.tsx
│   │   ├── ReportsDashboard.tsx
│   │   ├── StatisticalReportView.tsx
│   │   └── FinancialReportView.tsx
│   ├── Dashboard.tsx
│   ├── StatisticalReportForm.tsx
│   └── FinancialReportForm.tsx
├── components/
│   └── Header.tsx
└── App.tsx
```

---

## Dependências Utilizadas

- **recharts** - Gráficos de barras e pizza
- **date-fns** - Formatação de datas
- **lucide-react** - Ícones

---

## Screenshots

### Lista de Relatórios
- Tabs para alternar tipos
- Cards de resumo no topo
- Filtros lado a lado
- Tabela responsiva

### Dashboard
- 4 cards de métricas
- 2 barras de progresso
- Gráfico de barras mensal
- Gráfico de pizza de status

### Visualização Estatística
- Card de informações gerais
- Cards de resumo totais
- Tabelas por seção
- Subtotais coloridos

### Visualização Financeira
- 4 cards de saldo
- Tabela de receitas (verde)
- Tabela de despesas (vermelho)
- Resumo final

---

## Observações

1. As views SQL criadas facilitam consultas complexas
2. O sistema de status permite workflow de aprovação
3. Os gráficos utilizam a biblioteca recharts já instalada
4. O dashboard é responsivo para mobile
5. As páginas de visualização são "print-friendly"

---

**Última Atualização:** 04/12/2025
