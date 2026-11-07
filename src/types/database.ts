export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      collections: {
        Row: {
          audience: string | null
          cover_image_path: string | null
          gallery_image_paths: string[]
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          season: string | null
          slug: string
          sort_order: number | null
          updated_at: string
        }
        Insert: {
          audience?: string | null
          cover_image_path?: string | null
          gallery_image_paths?: string[]
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          season?: string | null
          slug: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          audience?: string | null
          cover_image_path?: string | null
          gallery_image_paths?: string[]
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          season?: string | null
          slug?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
          subject: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
          subject?: string | null
        }
        Relationships: []
      }
      contact_rate_limits: {
        Row: {
          attempts: number
          ip_hash: string
          updated_at: string
          window_started_at: string
        }
        Insert: {
          attempts?: number
          ip_hash: string
          updated_at?: string
          window_started_at?: string
        }
        Update: {
          attempts?: number
          ip_hash?: string
          updated_at?: string
          window_started_at?: string
        }
        Relationships: []
      }
      outfit_items: {
        Row: {
          affiliate_url_ca: string | null
          affiliate_url_gb: string | null
          affiliate_url_in: string | null
          affiliate_url_us: string | null
          category: string | null
          created_at: string
          id: string
          image_path: string | null
          name: string
          notes: string | null
          product_id: string
          sort_order: number | null
          updated_at: string
        }
        Insert: {
          affiliate_url_ca?: string | null
          affiliate_url_gb?: string | null
          affiliate_url_in?: string | null
          affiliate_url_us?: string | null
          category?: string | null
          created_at?: string
          id?: string
          image_path?: string | null
          name: string
          notes?: string | null
          product_id: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          affiliate_url_ca?: string | null
          affiliate_url_gb?: string | null
          affiliate_url_in?: string | null
          affiliate_url_us?: string | null
          category?: string | null
          created_at?: string
          id?: string
          image_path?: string | null
          name?: string
          notes?: string | null
          product_id?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfit_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          audience: string
          category: string | null
          collection_id: string | null
          cover_image_path: string | null
          gallery_image_paths: string[]
          created_at: string
          description: string | null
          editorial_notes: string | null
          featured: boolean
          id: string
          product_type: string
          slug: string
          sort_order: number | null
          status: string
          tagline: string | null
          title: string
          updated_at: string
        }
        Insert: {
          audience?: string
          category?: string | null
          collection_id?: string | null
          cover_image_path?: string | null
          gallery_image_paths?: string[]
          created_at?: string
          description?: string | null
          editorial_notes?: string | null
          featured?: boolean
          id?: string
          product_type?: string
          slug: string
          sort_order?: number | null
          status?: string
          tagline?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          audience?: string
          category?: string | null
          collection_id?: string | null
          cover_image_path?: string | null
          gallery_image_paths?: string[]
          created_at?: string
          description?: string | null
          editorial_notes?: string | null
          featured?: boolean
          id?: string
          product_type?: string
          slug?: string
          sort_order?: number | null
          status?: string
          tagline?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      site_analytics_events: {
        Row: {
          created_at: string
          event_type: string
          id: number
          marketplace: string | null
          path: string
          product_id: string | null
          product_slug: string | null
          product_title: string | null
          session_id: string
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: never
          marketplace?: string | null
          path: string
          product_id?: string | null
          product_slug?: string | null
          product_title?: string | null
          session_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: never
          marketplace?: string | null
          path?: string
          product_id?: string | null
          product_slug?: string | null
          product_title?: string | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_analytics_events_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      consume_contact_rate_limit: {
        Args: { p_ip_hash: string }
        Returns: {
          allowed: boolean
          remaining: number
        }[]
      }
      get_site_analytics_summary: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      is_admin: { Args: never; Returns: boolean }
      save_product_with_items: {
        Args: { p_items: Json; p_product: Json; p_product_id?: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
