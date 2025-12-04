-- =====================================================
-- Migration 1: Estrutura Hierárquica Base
-- =====================================================
-- Criar tabelas: unions, associations (com múltiplos estados), churches

-- Tabela de Uniões
CREATE TABLE IF NOT EXISTS unions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Tabela de Associações (ATUALIZADA: múltiplos estados)
CREATE TABLE IF NOT EXISTS associations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  states TEXT[] NOT NULL DEFAULT '{}',
  short_name TEXT,
  union_id uuid REFERENCES unions(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Tabela de Igrejas
CREATE TABLE IF NOT EXISTS churches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  address text,
  phone text,
  association_id uuid REFERENCES associations(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE unions ENABLE ROW LEVEL SECURITY;
ALTER TABLE associations ENABLE ROW LEVEL SECURITY;
ALTER TABLE churches ENABLE ROW LEVEL SECURITY;

-- Políticas: todos autenticados podem visualizar a estrutura organizacional
CREATE POLICY "Authenticated users can view unions"
  ON unions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can view associations"
  ON associations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can view churches"
  ON churches FOR SELECT
  TO authenticated
  USING (true);

-- Inserir União Central Brasileira
INSERT INTO unions (id, name) 
VALUES ('00000000-0000-0000-0000-000000000001', 'União Central Brasileira')
ON CONFLICT (id) DO NOTHING;

-- Adicionar comentários
COMMENT ON TABLE unions IS 'Nível mais alto da hierarquia - União Central Brasileira';
COMMENT ON TABLE associations IS 'Associações - cada uma gerencia múltiplos estados';
COMMENT ON TABLE churches IS 'Igrejas locais vinculadas a uma associação';
COMMENT ON COLUMN associations.states IS 'Array de siglas de estados gerenciados (ex: {SP, MS, MT})';
COMMENT ON COLUMN associations.short_name IS 'Nome abreviado da associação (ex: AP, AM, AS)';
