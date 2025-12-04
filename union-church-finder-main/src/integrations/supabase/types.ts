export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      associations: {
        Row: {
          created_at: string | null
          id: string
          name: string
          state_code: string
          union_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          state_code: string
          union_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          state_code?: string
          union_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "associations_union_id_fkey"
            columns: ["union_id"]
            isOneToOne: false
            referencedRelation: "unions"
            referencedColumns: ["id"]
          },
        ]
      }
      churches: {
        Row: {
          association_id: string | null
          city: string
          created_at: string | null
          id: string
          name: string
          state: string
        }
        Insert: {
          association_id?: string | null
          city: string
          created_at?: string | null
          id?: string
          name: string
          state: string
        }
        Update: {
          association_id?: string | null
          city?: string
          created_at?: string | null
          id?: string
          name?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "churches_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_reports: {
        Row: {
          church_id: string
          created_at: string | null
          created_by: string
          data: Json | null
          director_name: string | null
          id: string
          month: number
          observations: string | null
          report_date: string
          saldo_atual: number | null
          soma_entradas: number | null
          total_despesas: number | null
          total_receitas: number | null
          treasurer_name: string | null
          updated_at: string | null
          year: number
        }
        Insert: {
          church_id: string
          created_at?: string | null
          created_by: string
          data?: Json | null
          director_name?: string | null
          id?: string
          month: number
          observations?: string | null
          report_date: string
          saldo_atual?: number | null
          soma_entradas?: number | null
          total_despesas?: number | null
          total_receitas?: number | null
          treasurer_name?: string | null
          updated_at?: string | null
          year: number
        }
        Update: {
          church_id?: string
          created_at?: string | null
          created_by?: string
          data?: Json | null
          director_name?: string | null
          id?: string
          month?: number
          observations?: string | null
          report_date?: string
          saldo_atual?: number | null
          soma_entradas?: number | null
          total_despesas?: number | null
          total_receitas?: number | null
          treasurer_name?: string | null
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "financial_reports_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          church_id: string | null
          created_at: string | null
          email: string
          full_name: string
          id: string
          updated_at: string | null
        }
        Insert: {
          church_id?: string | null
          created_at?: string | null
          email: string
          full_name: string
          id: string
          updated_at?: string | null
        }
        Update: {
          church_id?: string | null
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
        ]
      }
      statistical_reports: {
        Row: {
          church_id: string
          created_at: string | null
          created_by: string
          data: Json | null
          director_name: string | null
          id: string
          month: number
          observations: string | null
          report_date: string
          treasurer_name: string | null
          updated_at: string | null
          year: number
        }
        Insert: {
          church_id: string
          created_at?: string | null
          created_by: string
          data?: Json | null
          director_name?: string | null
          id?: string
          month: number
          observations?: string | null
          report_date: string
          treasurer_name?: string | null
          updated_at?: string | null
          year: number
        }
        Update: {
          church_id?: string
          created_at?: string | null
          created_by?: string
          data?: Json | null
          director_name?: string | null
          id?: string
          month?: number
          observations?: string | null
          report_date?: string
          treasurer_name?: string | null
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "statistical_reports_church_id_fkey"
            columns: ["church_id"]
            isOneToOne: false
            referencedRelation: "churches"
            referencedColumns: ["id"]
          },
        ]
      }
      unions: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          jurisdiction_id: string | null
          jurisdiction_type: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          jurisdiction_id?: string | null
          jurisdiction_type?: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          jurisdiction_id?: string | null
          jurisdiction_type?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      // ============================================
      // TABELAS CMS
      // ============================================
      cms_settings: {
        Row: {
          id: string
          key: string
          value: Json
          description: string | null
          updated_by: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          key: string
          value: Json
          description?: string | null
          updated_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          key?: string
          value?: Json
          description?: string | null
          updated_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      cms_banners: {
        Row: {
          id: string
          title: string
          subtitle: string | null
          image_url: string | null
          button_text: string | null
          button_url: string | null
          is_active: boolean
          display_order: number
          start_date: string | null
          end_date: string | null
          created_by: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          title: string
          subtitle?: string | null
          image_url?: string | null
          button_text?: string | null
          button_url?: string | null
          is_active?: boolean
          display_order?: number
          start_date?: string | null
          end_date?: string | null
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          subtitle?: string | null
          image_url?: string | null
          button_text?: string | null
          button_url?: string | null
          is_active?: boolean
          display_order?: number
          start_date?: string | null
          end_date?: string | null
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      cms_news: {
        Row: {
          id: string
          title: string
          slug: string
          excerpt: string | null
          content: string
          image_url: string | null
          category: string
          is_featured: boolean
          is_published: boolean
          published_at: string | null
          views_count: number
          created_by: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          title: string
          slug: string
          excerpt?: string | null
          content: string
          image_url?: string | null
          category?: string
          is_featured?: boolean
          is_published?: boolean
          published_at?: string | null
          views_count?: number
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          excerpt?: string | null
          content?: string
          image_url?: string | null
          category?: string
          is_featured?: boolean
          is_published?: boolean
          published_at?: string | null
          views_count?: number
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      cms_pages: {
        Row: {
          id: string
          title: string
          slug: string
          content: string
          meta_description: string | null
          is_published: boolean
          created_by: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          title: string
          slug: string
          content: string
          meta_description?: string | null
          is_published?: boolean
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          content?: string
          meta_description?: string | null
          is_published?: boolean
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      cms_media: {
        Row: {
          id: string
          name: string
          file_url: string
          file_type: string
          file_size: number | null
          alt_text: string | null
          folder: string
          uploaded_by: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          name: string
          file_url: string
          file_type: string
          file_size?: number | null
          alt_text?: string | null
          folder?: string
          uploaded_by?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          file_url?: string
          file_type?: string
          file_size?: number | null
          alt_text?: string | null
          folder?: string
          uploaded_by?: string | null
          created_at?: string | null
        }
        Relationships: []
      }
      cms_events: {
        Row: {
          id: string
          title: string
          slug: string
          description: string | null
          content: string | null
          image_url: string | null
          event_type: string
          location: string | null
          start_date: string
          end_date: string | null
          registration_url: string | null
          is_featured: boolean
          is_published: boolean
          max_participants: number | null
          current_participants: number
          created_by: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          title: string
          slug: string
          description?: string | null
          content?: string | null
          image_url?: string | null
          event_type?: string
          location?: string | null
          start_date: string
          end_date?: string | null
          registration_url?: string | null
          is_featured?: boolean
          is_published?: boolean
          max_participants?: number | null
          current_participants?: number
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          description?: string | null
          content?: string | null
          image_url?: string | null
          event_type?: string
          location?: string | null
          start_date?: string
          end_date?: string | null
          registration_url?: string | null
          is_featured?: boolean
          is_published?: boolean
          max_participants?: number | null
          current_participants?: number
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      cms_statistics: {
        Row: {
          id: string
          key: string
          value: number
          label: string
          icon: string | null
          display_order: number
          is_active: boolean
          updated_at: string | null
        }
        Insert: {
          id?: string
          key: string
          value: number
          label: string
          icon?: string | null
          display_order?: number
          is_active?: boolean
          updated_at?: string | null
        }
        Update: {
          id?: string
          key?: string
          value?: number
          label?: string
          icon?: string | null
          display_order?: number
          is_active?: boolean
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _user_id: string
          _role: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
      can_access_church: {
        Args: {
          user_uuid: string
          target_church_id: string
        }
        Returns: boolean
      }
      can_access_association: {
        Args: {
          user_uuid: string
          target_association_id: string
        }
        Returns: boolean
      }
      get_accessible_church_ids: {
        Args: {
          user_uuid: string
        }
        Returns: string[]
      }
      get_current_user_data: {
        Args: Record<string, never>
        Returns: {
          user_id: string
          email: string
          full_name: string
          church_id: string | null
          church_name: string | null
          association_id: string | null
          association_name: string | null
          union_id: string | null
          union_name: string | null
          roles: Json
        }[]
      }
      get_setting: {
        Args: {
          setting_key: string
        }
        Returns: Json
      }
      generate_slug: {
        Args: {
          title: string
        }
        Returns: string
      }
      increment_news_views: {
        Args: {
          news_id: string
        }
        Returns: void
      }
    }
    Enums: {
      app_role: "igreja" | "associacao" | "uniao" | "admin_master" | "admin_uniao" | "admin_associacao"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

// ============================================
// TIPOS AUXILIARES PARA PERMISSÕES
// ============================================

export type AppRole = Database["public"]["Enums"]["app_role"];
export type JurisdictionType = "church" | "association" | "union" | null;

export interface UserRole {
  role: AppRole;
  jurisdiction_type: JurisdictionType;
  jurisdiction_id: string | null;
}

export interface CurrentUserData {
  user_id: string;
  email: string;
  full_name: string;
  church_id: string | null;
  church_name: string | null;
  association_id: string | null;
  association_name: string | null;
  union_id: string | null;
  union_name: string | null;
  roles: UserRole[];
}

export const APP_ROLES = {
  ADMIN_MASTER: "admin_master" as AppRole,
  ADMIN_UNIAO: "admin_uniao" as AppRole,
  ADMIN_ASSOCIACAO: "admin_associacao" as AppRole,
  UNIAO: "uniao" as AppRole,
  ASSOCIACAO: "associacao" as AppRole,
  IGREJA: "igreja" as AppRole,
} as const;

export const ROLE_LABELS: Record<AppRole, string> = {
  admin_master: "Administrador Master",
  admin_uniao: "Administrador da União",
  admin_associacao: "Administrador da Associação",
  uniao: "União",
  associacao: "Associação",
  igreja: "Igreja",
};

export const ROLE_HIERARCHY: Record<AppRole, AppRole[]> = {
  admin_master: ["admin_uniao", "admin_associacao", "uniao", "associacao", "igreja"],
  admin_uniao: ["admin_associacao", "associacao", "igreja"],
  admin_associacao: ["igreja"],
  uniao: [],
  associacao: [],
  igreja: [],
};

// ============================================
// TIPOS CMS
// ============================================

export type CMSBanner = Tables<'cms_banners'>;
export type CMSNews = Tables<'cms_news'>;
export type CMSPage = Tables<'cms_pages'>;
export type CMSMedia = Tables<'cms_media'>;
export type CMSEvent = Tables<'cms_events'>;
export type CMSSetting = Tables<'cms_settings'>;
export type CMSStatistic = Tables<'cms_statistics'>;

export type EventType = 'evento' | 'missao' | 'campanha';
export type NewsCategory = 'geral' | 'eventos' | 'noticias' | 'avisos';

export const Constants = {
  public: {
    Enums: {
      app_role: ["igreja", "associacao", "uniao", "admin_master", "admin_uniao", "admin_associacao"],
    },
  },
} as const
