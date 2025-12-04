-- Criar sistema de roles com segurança

-- Enum de roles
CREATE TYPE app_role AS ENUM ('igreja', 'associacao', 'uniao', 'admin_master');

-- Tabela de roles dos usuários (SEPARADA para segurança)
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  jurisdiction_id uuid, -- ID da igreja/associação/união
  jurisdiction_type text CHECK (jurisdiction_type IN ('church', 'association', 'union', NULL)),
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Função de segurança para verificar role (SECURITY DEFINER para evitar recursão)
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

-- Habilitar RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Política: usuários podem ver apenas seus próprios roles
CREATE POLICY "Users can view own roles"
  ON user_roles FOR SELECT
  USING (auth.uid() = user_id);

-- Política: apenas admin_master pode inserir/editar roles
CREATE POLICY "Only admin can manage roles"
  ON user_roles FOR ALL
  USING (has_role(auth.uid(), 'admin_master'));