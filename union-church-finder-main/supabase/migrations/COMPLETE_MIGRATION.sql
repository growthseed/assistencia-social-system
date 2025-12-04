-- =====================================================
-- MIGRATION COMPLETA - SISTEMA BOM SAMARITANO
-- Execute este script no SQL Editor do Supabase
-- =====================================================

-- 1. HIERARQUIA ORGANIZACIONAL
-- =====================================================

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

-- Habilitar RLS
ALTER TABLE unions ENABLE ROW LEVEL SECURITY;
ALTER TABLE associations ENABLE ROW LEVEL SECURITY;
ALTER TABLE churches ENABLE ROW LEVEL SECURITY;

-- Políticas de visualização
CREATE POLICY "Everyone can view unions" ON unions FOR SELECT USING (true);
CREATE POLICY "Everyone can view associations" ON associations FOR SELECT USING (true);
CREATE POLICY "Everyone can view churches" ON churches FOR SELECT USING (true);

-- Inserir União Central Brasileira
INSERT INTO unions (id, name) 
VALUES ('00000000-0000-0000-0000-000000000001', 'União Central Brasileira')
ON CONFLICT (id) DO NOTHING;

-- 2. SISTEMA DE ROLES
-- =====================================================

-- Enum de roles
CREATE TYPE app_role AS ENUM ('igreja', 'associacao', 'uniao', 'admin_master', 'admin_uniao', 'admin_associacao');

-- Tabela de roles dos usuários
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  jurisdiction_id uuid,
  jurisdiction_type text CHECK (jurisdiction_type IN ('church', 'association', 'union', NULL)),
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Função para verificar role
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

-- Políticas
CREATE POLICY "Users can view own roles" ON user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Only admin can manage roles" ON user_roles FOR ALL USING (has_role(auth.uid(), 'admin_master'));

-- 3. PERFIS DE USUÁRIOS
-- =====================================================

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  church_id uuid REFERENCES churches(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Políticas
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Função para criar perfil automaticamente
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    new.email
  );
  RETURN new;
END;
$$;

-- Trigger para criar perfil
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Trigger para updated_at em profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. RELATÓRIOS ESTATÍSTICOS E FINANCEIROS
-- =====================================================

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
  data JSONB DEFAULT '{}'::jsonb,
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
  data JSONB DEFAULT '{}'::jsonb,
  soma_entradas DECIMAL(10,2) DEFAULT 0,
  total_receitas DECIMAL(10,2) DEFAULT 0,
  total_despesas DECIMAL(10,2) DEFAULT 0,
  saldo_atual DECIMAL(10,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE statistical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_reports ENABLE ROW LEVEL SECURITY;

-- Políticas para relatórios estatísticos
CREATE POLICY "Users can view reports from their church"
  ON statistical_reports FOR SELECT
  USING (church_id IN (SELECT church_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can create reports for their church"
  ON statistical_reports FOR INSERT
  WITH CHECK (church_id IN (SELECT church_id FROM profiles WHERE id = auth.uid()) AND created_by = auth.uid());

-- Políticas para relatórios financeiros
CREATE POLICY "Users can view financial reports from their church"
  ON financial_reports FOR SELECT
  USING (church_id IN (SELECT church_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can create financial reports for their church"
  ON financial_reports FOR INSERT
  WITH CHECK (church_id IN (SELECT church_id FROM profiles WHERE id = auth.uid()) AND created_by = auth.uid());

-- Triggers para updated_at
CREATE TRIGGER update_statistical_reports_updated_at
  BEFORE UPDATE ON statistical_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_financial_reports_updated_at
  BEFORE UPDATE ON financial_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 5. SISTEMA DE MISSÕES
-- =====================================================

-- Tabela de profissões para missões
CREATE TABLE IF NOT EXISTS mission_professions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Inserir profissões padrão
INSERT INTO mission_professions (name) VALUES 
  ('Médico'),
  ('Enfermeiro'),
  ('Dentista'),
  ('Psicólogo')
ON CONFLICT (name) DO NOTHING;

-- Tabela de relatórios de missões
CREATE TABLE IF NOT EXISTS mission_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id uuid NOT NULL REFERENCES churches(id),
  city text NOT NULL,
  state text NOT NULL,
  report_date date NOT NULL,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  observations text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tabela de atendimentos por profissão
CREATE TABLE IF NOT EXISTS mission_report_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL REFERENCES mission_reports(id) ON DELETE CASCADE,
  profession_id uuid REFERENCES mission_professions(id),
  custom_profession text,
  quantity integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE mission_professions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mission_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE mission_report_services ENABLE ROW LEVEL SECURITY;

-- Função para verificar hierarquia de acesso
CREATE OR REPLACE FUNCTION can_access_church(user_uuid uuid, target_church_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = user_uuid AND church_id = target_church_id
  ) OR EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN churches c ON c.association_id = ur.jurisdiction_id
    WHERE ur.user_id = user_uuid 
      AND ur.role = 'admin_associacao'
      AND c.id = target_church_id
  ) OR EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN associations a ON a.union_id = ur.jurisdiction_id
    JOIN churches c ON c.association_id = a.id
    WHERE ur.user_id = user_uuid 
      AND ur.role = 'admin_uniao'
      AND c.id = target_church_id
  ) OR EXISTS (
    SELECT 1 FROM user_roles WHERE user_id = user_uuid AND role = 'admin_master'
  )
$$;

-- Políticas para profissões
CREATE POLICY "Authenticated users can view professions"
  ON mission_professions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin can manage professions"
  ON mission_professions FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin_master'));

-- Políticas para relatórios de missões
CREATE POLICY "Users can view mission reports by hierarchy"
  ON mission_reports FOR SELECT TO authenticated USING (can_access_church(auth.uid(), church_id));

CREATE POLICY "Users can create mission reports for their church"
  ON mission_reports FOR INSERT TO authenticated
  WITH CHECK (church_id IN (SELECT church_id FROM profiles WHERE id = auth.uid()) AND created_by = auth.uid());

CREATE POLICY "Admins can update mission reports"
  ON mission_reports FOR UPDATE TO authenticated USING (can_access_church(auth.uid(), church_id));

CREATE POLICY "Admins can delete mission reports"
  ON mission_reports FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin_master') OR has_role(auth.uid(), 'admin_uniao') OR has_role(auth.uid(), 'admin_associacao'));

-- Políticas para serviços do relatório
CREATE POLICY "Users can view services by report access"
  ON mission_report_services FOR SELECT TO authenticated
  USING (report_id IN (SELECT id FROM mission_reports WHERE can_access_church(auth.uid(), church_id)));

CREATE POLICY "Users can manage services for their reports"
  ON mission_report_services FOR ALL TO authenticated
  USING (report_id IN (SELECT id FROM mission_reports WHERE can_access_church(auth.uid(), church_id)));

-- Trigger para updated_at em mission_reports
CREATE TRIGGER update_mission_reports_updated_at
  BEFORE UPDATE ON mission_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- FIM DA MIGRATION
-- =====================================================
