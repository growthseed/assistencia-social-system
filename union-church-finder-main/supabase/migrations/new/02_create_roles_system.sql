-- =====================================================
-- Migration 2: Sistema de Roles (Atualizado)
-- =====================================================
-- Criar sistema de roles com suporte a múltiplas jurisdições

-- Enum de roles
DO $$ BEGIN
  CREATE TYPE app_role AS ENUM ('igreja', 'associacao', 'uniao', 'admin_master');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Tabela de roles dos usuários
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  jurisdiction_id uuid,
  jurisdiction_type text CHECK (jurisdiction_type IN ('church', 'association', 'union', NULL)),
  created_at timestamptz DEFAULT now()
);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role);
CREATE INDEX IF NOT EXISTS idx_user_roles_jurisdiction ON user_roles(jurisdiction_id, jurisdiction_type);

-- IMPORTANTE: Permitir múltiplas jurisdições por usuário
-- Constraint: evitar duplicação exata de role+jurisdiction
ALTER TABLE user_roles 
  DROP CONSTRAINT IF EXISTS user_roles_user_id_role_key;

DO $$ BEGIN
  ALTER TABLE user_roles 
    ADD CONSTRAINT unique_user_role_jurisdiction 
    UNIQUE (user_id, role, jurisdiction_id, jurisdiction_type);
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Função de segurança para verificar role
CREATE OR REPLACE FUNCTION has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Função para obter todos os roles de um usuário
CREATE OR REPLACE FUNCTION get_user_roles(_user_id uuid)
RETURNS TABLE (
  role app_role,
  jurisdiction_id uuid,
  jurisdiction_type text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role, jurisdiction_id, jurisdiction_type
  FROM user_roles
  WHERE user_id = _user_id
$$;

-- Habilitar RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Política: usuários podem ver apenas seus próprios roles
CREATE POLICY "Users can view own roles"
  ON user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Política: apenas admin_master pode gerenciar roles
CREATE POLICY "Only admin can insert roles"
  ON user_roles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'admin_master'
    )
  );

CREATE POLICY "Only admin can update roles"
  ON user_roles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'admin_master'
    )
  );

CREATE POLICY "Only admin can delete roles"
  ON user_roles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'admin_master'
    )
  );

-- Comentários
COMMENT ON TABLE user_roles IS 'Roles e jurisdições dos usuários - permite múltiplas jurisdições';
COMMENT ON FUNCTION has_role IS 'Verifica se um usuário possui um role específico';
COMMENT ON FUNCTION get_user_roles IS 'Retorna todos os roles e jurisdições de um usuário';
