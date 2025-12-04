-- Criar tabelas de relatórios (estrutura básica)

-- Relatórios Estatísticos
CREATE TABLE IF NOT EXISTS statistical_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id uuid REFERENCES churches(id) ON DELETE CASCADE NOT NULL,
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  year integer NOT NULL,
  report_date date NOT NULL,
  created_by uuid REFERENCES auth.users(id) NOT NULL,
  director_name text,
  treasurer_name text,
  observations text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Relatórios Financeiros
CREATE TABLE IF NOT EXISTS financial_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id uuid REFERENCES churches(id) ON DELETE CASCADE NOT NULL,
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  year integer NOT NULL,
  report_date date NOT NULL,
  created_by uuid REFERENCES auth.users(id) NOT NULL,
  director_name text,
  treasurer_name text,
  observations text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE statistical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_reports ENABLE ROW LEVEL SECURITY;

-- Políticas para relatórios estatísticos
CREATE POLICY "Users can view reports from their church"
  ON statistical_reports FOR SELECT
  USING (
    church_id IN (
      SELECT church_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create reports for their church"
  ON statistical_reports FOR INSERT
  WITH CHECK (
    church_id IN (
      SELECT church_id FROM profiles WHERE id = auth.uid()
    )
    AND created_by = auth.uid()
  );

-- Políticas para relatórios financeiros
CREATE POLICY "Users can view financial reports from their church"
  ON financial_reports FOR SELECT
  USING (
    church_id IN (
      SELECT church_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create financial reports for their church"
  ON financial_reports FOR INSERT
  WITH CHECK (
    church_id IN (
      SELECT church_id FROM profiles WHERE id = auth.uid()
    )
    AND created_by = auth.uid()
  );

-- Triggers para updated_at
CREATE TRIGGER update_statistical_reports_updated_at
  BEFORE UPDATE ON statistical_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_financial_reports_updated_at
  BEFORE UPDATE ON financial_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();