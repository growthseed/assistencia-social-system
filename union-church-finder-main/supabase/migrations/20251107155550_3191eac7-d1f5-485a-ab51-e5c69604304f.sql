-- Drop old columns from statistical_reports and add JSONB data column
ALTER TABLE public.statistical_reports
DROP COLUMN IF EXISTS num_atendimentos,
DROP COLUMN IF EXISTS num_visitas,
DROP COLUMN IF EXISTS num_distribuicoes,
DROP COLUMN IF EXISTS num_encaminhamentos,
DROP COLUMN IF EXISTS num_tratamentos_odonto,
DROP COLUMN IF EXISTS num_afer_pressao,
DROP COLUMN IF EXISTS num_glicemia,
DROP COLUMN IF EXISTS num_curativos_simples,
DROP COLUMN IF EXISTS num_cuidados_enfermagem,
DROP COLUMN IF EXISTS num_orientacoes_saude,
DROP COLUMN IF EXISTS num_cpf,
DROP COLUMN IF EXISTS num_rg,
DROP COLUMN IF EXISTS num_certidao_nascimento,
DROP COLUMN IF EXISTS num_certidao_casamento,
DROP COLUMN IF EXISTS num_cartao_sus,
DROP COLUMN IF EXISTS num_cartao_vacina,
DROP COLUMN IF EXISTS num_ctps,
DROP COLUMN IF EXISTS num_titulo_eleitor,
DROP COLUMN IF EXISTS num_nis,
DROP COLUMN IF EXISTS num_matriculas_escola,
DROP COLUMN IF EXISTS num_inscr_projetos_sociais,
DROP COLUMN IF EXISTS num_alunos_reforco_escolar,
DROP COLUMN IF EXISTS num_educacao_infantil,
DROP COLUMN IF EXISTS num_orientacao_juridica,
DROP COLUMN IF EXISTS num_orientacao_psicologica,
DROP COLUMN IF EXISTS num_orientacao_assistente_social,
DROP COLUMN IF EXISTS num_orientacao_administrativa,
DROP COLUMN IF EXISTS num_voluntarios,
DROP COLUMN IF EXISTS num_membros_presentes;

-- Add JSONB data column for flexible report structure
ALTER TABLE public.statistical_reports
ADD COLUMN IF NOT EXISTS data JSONB DEFAULT '{}'::jsonb;

-- Drop old columns from financial_reports and add JSONB data column
ALTER TABLE public.financial_reports
DROP COLUMN IF EXISTS receita_dizimos,
DROP COLUMN IF EXISTS receita_ofertas,
DROP COLUMN IF EXISTS receita_eventos,
DROP COLUMN IF EXISTS receita_doacoes,
DROP COLUMN IF EXISTS receita_outras,
DROP COLUMN IF EXISTS despesa_aluguel,
DROP COLUMN IF EXISTS despesa_agua,
DROP COLUMN IF EXISTS despesa_energia,
DROP COLUMN IF EXISTS despesa_telefone,
DROP COLUMN IF EXISTS despesa_material,
DROP COLUMN IF EXISTS despesa_alimentos,
DROP COLUMN IF EXISTS despesa_transporte,
DROP COLUMN IF EXISTS despesa_pessoal,
DROP COLUMN IF EXISTS despesa_outras,
DROP COLUMN IF EXISTS total_receitas,
DROP COLUMN IF EXISTS total_despesas,
DROP COLUMN IF EXISTS saldo;

-- Add JSONB data column and calculated totals
ALTER TABLE public.financial_reports
ADD COLUMN IF NOT EXISTS data JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS soma_entradas DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_receitas DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_despesas DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS saldo_atual DECIMAL(10,2) DEFAULT 0;