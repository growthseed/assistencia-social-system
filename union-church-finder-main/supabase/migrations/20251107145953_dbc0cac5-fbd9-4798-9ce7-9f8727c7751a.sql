-- Criar tabelas da hierarquia organizacional

-- Tabela de Uniões
CREATE TABLE IF NOT EXISTS unions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Tabela de Associações
CREATE TABLE IF NOT EXISTS associations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  state_code text NOT NULL,
  union_id uuid REFERENCES unions(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Tabela de Igrejas
CREATE TABLE IF NOT EXISTS churches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  association_id uuid REFERENCES associations(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE unions ENABLE ROW LEVEL SECURITY;
ALTER TABLE associations ENABLE ROW LEVEL SECURITY;
ALTER TABLE churches ENABLE ROW LEVEL SECURITY;

-- Políticas: todos podem visualizar a estrutura organizacional
CREATE POLICY "Everyone can view unions"
  ON unions FOR SELECT
  USING (true);

CREATE POLICY "Everyone can view associations"
  ON associations FOR SELECT
  USING (true);

CREATE POLICY "Everyone can view churches"
  ON churches FOR SELECT
  USING (true);

-- Inserir União Central Brasileira
INSERT INTO unions (id, name) 
VALUES ('00000000-0000-0000-0000-000000000001', 'União Central Brasileira')
ON CONFLICT (id) DO NOTHING;