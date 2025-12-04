-- =====================================================
-- Migration 4: View de Igrejas Acessíveis
-- =====================================================
-- View que facilita queries de igrejas que cada usuário pode acessar

CREATE OR REPLACE VIEW user_accessible_churches AS
SELECT DISTINCT
  ur.user_id,
  ur.role,
  c.id as church_id,
  c.name as church_name,
  c.city,
  c.state,
  c.address,
  c.phone,
  a.id as association_id,
  a.name as association_name,
  a.short_name as association_short_name,
  a.states as association_states
FROM user_roles ur
LEFT JOIN churches c ON (
  -- Igreja: acesso direto via church_id
  (ur.role = 'igreja' AND ur.jurisdiction_type = 'church' AND ur.jurisdiction_id = c.id)
  OR 
  -- Associação: acesso via association_id (todas igrejas da associação)
  (ur.role = 'associacao' AND ur.jurisdiction_type = 'association' AND c.association_id = ur.jurisdiction_id)
  OR 
  -- Associação: acesso a igrejas específicas
  (ur.role = 'associacao' AND ur.jurisdiction_type = 'church' AND ur.jurisdiction_id = c.id)
  OR 
  -- União: acesso a todas as igrejas
  (ur.role = 'uniao')
  OR
  -- Admin Master: acesso a todas as igrejas
  (ur.role = 'admin_master')
)
LEFT JOIN associations a ON c.association_id = a.id
WHERE c.id IS NOT NULL;

-- Grant permissões na view
GRANT SELECT ON user_accessible_churches TO authenticated;

-- Funções auxiliares para facilitar queries

-- Função: verificar se usuário pode acessar uma igreja
CREATE OR REPLACE FUNCTION user_can_access_church(
  _user_id uuid,
  _church_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM user_accessible_churches 
    WHERE user_id = _user_id 
    AND church_id = _church_id
  );
$$;

-- Função: obter array de church_ids acessíveis
CREATE OR REPLACE FUNCTION get_accessible_church_ids(_user_id uuid)
RETURNS uuid[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ARRAY_AGG(church_id) 
  FROM user_accessible_churches 
  WHERE user_id = _user_id;
$$;

-- Função: obter igrejas acessíveis agrupadas por associação
CREATE OR REPLACE FUNCTION get_accessible_churches_by_association(_user_id uuid)
RETURNS TABLE (
  association_id uuid,
  association_name text,
  association_short_name text,
  church_count bigint,
  churches jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    uac.association_id,
    uac.association_name,
    uac.association_short_name,
    COUNT(*)::bigint as church_count,
    jsonb_agg(
      jsonb_build_object(
        'id', uac.church_id,
        'name', uac.church_name,
        'city', uac.city,
        'state', uac.state
      )
    ) as churches
  FROM user_accessible_churches uac
  WHERE uac.user_id = _user_id
  GROUP BY uac.association_id, uac.association_name, uac.association_short_name
  ORDER BY uac.association_name;
$$;

-- Comentários
COMMENT ON VIEW user_accessible_churches IS 'View que retorna todas as igrejas acessíveis por usuário baseado em roles e jurisdições';
COMMENT ON FUNCTION user_can_access_church IS 'Verifica se um usuário tem permissão para acessar uma igreja específica';
COMMENT ON FUNCTION get_accessible_church_ids IS 'Retorna array de IDs de igrejas acessíveis';
COMMENT ON FUNCTION get_accessible_churches_by_association IS 'Retorna igrejas acessíveis agrupadas por associação';
