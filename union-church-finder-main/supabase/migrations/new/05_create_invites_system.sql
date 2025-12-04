-- =====================================================
-- Migration 5: Sistema de Convites
-- =====================================================
-- Sistema completo de convites para criar usuários com roles pré-configurados

CREATE TABLE IF NOT EXISTS user_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role app_role NOT NULL,
  
  -- Jurisdição para igreja (apenas 1 church_id)
  church_id UUID REFERENCES churches(id) ON DELETE CASCADE,
  
  -- Jurisdição para associação (associação completa OU igrejas específicas)
  association_id UUID REFERENCES associations(id) ON DELETE CASCADE,
  church_ids UUID[] DEFAULT '{}',
  
  -- Controle do convite
  invited_by UUID REFERENCES auth.users(id) NOT NULL,
  token TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::text,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '7 days'),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  
  -- Validação: garantir que jurisdição está correta para o role
  CONSTRAINT valid_jurisdiction CHECK (
    (role = 'igreja' AND church_id IS NOT NULL AND association_id IS NULL AND array_length(church_ids, 1) IS NULL) OR
    (role = 'associacao' AND (association_id IS NOT NULL OR array_length(church_ids, 1) > 0)) OR
    (role IN ('uniao', 'admin_master') AND church_id IS NULL AND association_id IS NULL AND array_length(church_ids, 1) IS NULL)
  )
);

-- Criar índices
CREATE INDEX IF NOT EXISTS idx_user_invites_email ON user_invites(email);
CREATE INDEX IF NOT EXISTS idx_user_invites_token ON user_invites(token);
CREATE INDEX IF NOT EXISTS idx_user_invites_expires_at ON user_invites(expires_at);
CREATE INDEX IF NOT EXISTS idx_user_invites_accepted_at ON user_invites(accepted_at);

-- Habilitar RLS
ALTER TABLE user_invites ENABLE ROW LEVEL SECURITY;

-- Políticas: apenas admin pode gerenciar convites
CREATE POLICY "Admin can view all invites"
  ON user_invites FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'admin_master'
    )
  );

CREATE POLICY "Admin can create invites"
  ON user_invites FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'admin_master'
    )
  );

CREATE POLICY "Admin can update invites"
  ON user_invites FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'admin_master'
    )
  );

-- Política: usuário pode ver convite pelo token (público para aceitar)
CREATE POLICY "Anyone can view invite by token"
  ON user_invites FOR SELECT
  TO anon, authenticated
  USING (token IS NOT NULL);

-- Função para processar aceitação de convite
CREATE OR REPLACE FUNCTION accept_invite_and_create_roles()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_user_id UUID;
  church_id_item UUID;
BEGIN
  -- Só processa se o convite foi aceito (accepted_at mudou de NULL para timestamp)
  IF NEW.accepted_at IS NOT NULL AND OLD.accepted_at IS NULL THEN
    
    -- Encontrar user_id pelo email
    SELECT id INTO target_user_id 
    FROM auth.users 
    WHERE email = NEW.email;
    
    IF target_user_id IS NULL THEN
      RAISE EXCEPTION 'Usuário não encontrado para email %', NEW.email;
    END IF;
    
    -- IGREJA: inserir 1 role com church_id
    IF NEW.role = 'igreja' THEN
      INSERT INTO user_roles (user_id, role, jurisdiction_id, jurisdiction_type)
      VALUES (target_user_id, NEW.role, NEW.church_id, 'church')
      ON CONFLICT (user_id, role, jurisdiction_id, jurisdiction_type) DO NOTHING;
      
      -- Atualizar profile com church_id
      UPDATE profiles 
      SET church_id = NEW.church_id 
      WHERE id = target_user_id;
    
    -- ASSOCIAÇÃO: inserir role(s)
    ELSIF NEW.role = 'associacao' THEN
      
      -- Se tem association_id: acesso a toda associação
      IF NEW.association_id IS NOT NULL THEN
        INSERT INTO user_roles (user_id, role, jurisdiction_id, jurisdiction_type)
        VALUES (target_user_id, NEW.role, NEW.association_id, 'association')
        ON CONFLICT (user_id, role, jurisdiction_id, jurisdiction_type) DO NOTHING;
      END IF;
      
      -- Se tem church_ids: inserir role para cada igreja específica
      IF array_length(NEW.church_ids, 1) > 0 THEN
        FOREACH church_id_item IN ARRAY NEW.church_ids
        LOOP
          INSERT INTO user_roles (user_id, role, jurisdiction_id, jurisdiction_type)
          VALUES (target_user_id, NEW.role, church_id_item, 'church')
          ON CONFLICT (user_id, role, jurisdiction_id, jurisdiction_type) DO NOTHING;
        END LOOP;
      END IF;
    
    -- UNIÃO ou ADMIN_MASTER: inserir role sem jurisdição
    ELSE
      INSERT INTO user_roles (user_id, role)
      VALUES (target_user_id, NEW.role)
      ON CONFLICT (user_id, role, jurisdiction_id, jurisdiction_type) DO NOTHING;
    END IF;
    
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger para processar aceitação automaticamente
DROP TRIGGER IF EXISTS on_invite_accepted ON user_invites;
CREATE TRIGGER on_invite_accepted
  AFTER UPDATE ON user_invites
  FOR EACH ROW
  WHEN (NEW.accepted_at IS NOT NULL AND OLD.accepted_at IS NULL)
  EXECUTE FUNCTION accept_invite_and_create_roles();

-- Comentários
COMMENT ON TABLE user_invites IS 'Sistema de convites para criar usuários com roles pré-configurados';
COMMENT ON COLUMN user_invites.church_id IS 'Para role igreja: ID da igreja específica';
COMMENT ON COLUMN user_invites.association_id IS 'Para role associação: ID da associação (acesso a todas igrejas)';
COMMENT ON COLUMN user_invites.church_ids IS 'Para role associação: Array de IDs de igrejas específicas';
COMMENT ON FUNCTION accept_invite_and_create_roles IS 'Trigger que cria automaticamente user_roles quando convite é aceito';
