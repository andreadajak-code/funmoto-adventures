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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      bike_addons: {
        Row: {
          bike_id: string
          description: string | null
          id: string
          name: string
          optional: boolean
          position: number
          price_cents: number
        }
        Insert: {
          bike_id: string
          description?: string | null
          id?: string
          name: string
          optional?: boolean
          position?: number
          price_cents?: number
        }
        Update: {
          bike_id?: string
          description?: string | null
          id?: string
          name?: string
          optional?: boolean
          position?: number
          price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "bike_addons_bike_id_fkey"
            columns: ["bike_id"]
            isOneToOne: false
            referencedRelation: "bikes"
            referencedColumns: ["id"]
          },
        ]
      }
      bike_blackout_dates: {
        Row: {
          bike_id: string
          date: string
          id: string
        }
        Insert: {
          bike_id: string
          date: string
          id?: string
        }
        Update: {
          bike_id?: string
          date?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bike_blackout_dates_bike_id_fkey"
            columns: ["bike_id"]
            isOneToOne: false
            referencedRelation: "bikes"
            referencedColumns: ["id"]
          },
        ]
      }
      bike_gallery: {
        Row: {
          bike_id: string
          id: string
          media_id: string
          position: number
        }
        Insert: {
          bike_id: string
          id?: string
          media_id: string
          position?: number
        }
        Update: {
          bike_id?: string
          id?: string
          media_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "bike_gallery_bike_id_fkey"
            columns: ["bike_id"]
            isOneToOne: false
            referencedRelation: "bikes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bike_gallery_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["id"]
          },
        ]
      }
      bike_seasonal_pricing: {
        Row: {
          bike_id: string
          daily_rate_cents: number
          end_date: string
          id: string
          start_date: string
        }
        Insert: {
          bike_id: string
          daily_rate_cents: number
          end_date: string
          id?: string
          start_date: string
        }
        Update: {
          bike_id?: string
          daily_rate_cents?: number
          end_date?: string
          id?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "bike_seasonal_pricing_bike_id_fkey"
            columns: ["bike_id"]
            isOneToOne: false
            referencedRelation: "bikes"
            referencedColumns: ["id"]
          },
        ]
      }
      bike_specs: {
        Row: {
          bike_id: string
          id: string
          label: string
          position: number
          value: string
        }
        Insert: {
          bike_id: string
          id?: string
          label: string
          position?: number
          value: string
        }
        Update: {
          bike_id?: string
          id?: string
          label?: string
          position?: number
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "bike_specs_bike_id_fkey"
            columns: ["bike_id"]
            isOneToOne: false
            referencedRelation: "bikes"
            referencedColumns: ["id"]
          },
        ]
      }
      bikes: {
        Row: {
          brand: string | null
          category: string | null
          conditions: string | null
          created_at: string
          currency: string
          daily_rate_cents: number
          deposit_cents: number
          description: string | null
          engine_cc: number | null
          fuel: string | null
          hero_image_url: string | null
          id: string
          included_equipment: string[] | null
          model: string | null
          name: string
          position: number
          published: boolean
          seat_height_mm: number | null
          slug: string
          status: Database["public"]["Enums"]["bike_status"]
          stock: number
          tagline: string | null
          transmission: string | null
          updated_at: string
          weekly_rate_cents: number | null
          weight_kg: number | null
          year: number | null
        }
        Insert: {
          brand?: string | null
          category?: string | null
          conditions?: string | null
          created_at?: string
          currency?: string
          daily_rate_cents?: number
          deposit_cents?: number
          description?: string | null
          engine_cc?: number | null
          fuel?: string | null
          hero_image_url?: string | null
          id?: string
          included_equipment?: string[] | null
          model?: string | null
          name: string
          position?: number
          published?: boolean
          seat_height_mm?: number | null
          slug: string
          status?: Database["public"]["Enums"]["bike_status"]
          stock?: number
          tagline?: string | null
          transmission?: string | null
          updated_at?: string
          weekly_rate_cents?: number | null
          weight_kg?: number | null
          year?: number | null
        }
        Update: {
          brand?: string | null
          category?: string | null
          conditions?: string | null
          created_at?: string
          currency?: string
          daily_rate_cents?: number
          deposit_cents?: number
          description?: string | null
          engine_cc?: number | null
          fuel?: string | null
          hero_image_url?: string | null
          id?: string
          included_equipment?: string[] | null
          model?: string | null
          name?: string
          position?: number
          published?: boolean
          seat_height_mm?: number | null
          slug?: string
          status?: Database["public"]["Enums"]["bike_status"]
          stock?: number
          tagline?: string | null
          transmission?: string | null
          updated_at?: string
          weekly_rate_cents?: number | null
          weight_kg?: number | null
          year?: number | null
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          category: string | null
          created_at: string
          id: string
          position: number
          published: boolean
          question: string
        }
        Insert: {
          answer: string
          category?: string | null
          created_at?: string
          id?: string
          position?: number
          published?: boolean
          question: string
        }
        Update: {
          answer?: string
          category?: string | null
          created_at?: string
          id?: string
          position?: number
          published?: boolean
          question?: string
        }
        Relationships: []
      }
      form_submissions: {
        Row: {
          created_at: string
          email: string | null
          form_type: string
          id: string
          payload: Json
          status: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          form_type?: string
          id?: string
          payload: Json
          status?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          form_type?: string
          id?: string
          payload?: Json
          status?: string
        }
        Relationships: []
      }
      media: {
        Row: {
          alt: string | null
          created_at: string
          credit: string | null
          height: number | null
          id: string
          mime: string | null
          storage_path: string
          uploaded_by: string | null
          url: string
          width: number | null
        }
        Insert: {
          alt?: string | null
          created_at?: string
          credit?: string | null
          height?: number | null
          id?: string
          mime?: string | null
          storage_path: string
          uploaded_by?: string | null
          url: string
          width?: number | null
        }
        Update: {
          alt?: string | null
          created_at?: string
          credit?: string | null
          height?: number | null
          id?: string
          mime?: string | null
          storage_path?: string
          uploaded_by?: string | null
          url?: string
          width?: number | null
        }
        Relationships: []
      }
      nav_items: {
        Row: {
          href: string
          id: string
          label: string
          location: string
          position: number
          published: boolean
        }
        Insert: {
          href: string
          id?: string
          label: string
          location?: string
          position?: number
          published?: boolean
        }
        Update: {
          href?: string
          id?: string
          label?: string
          location?: string
          position?: number
          published?: boolean
        }
        Relationships: []
      }
      pages: {
        Row: {
          content: Json
          id: string
          og_image_url: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: Json
          id?: string
          og_image_url?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: Json
          id?: string
          og_image_url?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string | null
          brand_name: string
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          contact_whatsapp: string | null
          country: string | null
          default_og_image_url: string | null
          default_seo_description: string | null
          default_seo_title: string | null
          facebook_url: string | null
          id: number
          instagram_url: string | null
          updated_at: string
          youtube_url: string | null
        }
        Insert: {
          address?: string | null
          brand_name?: string
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          contact_whatsapp?: string | null
          country?: string | null
          default_og_image_url?: string | null
          default_seo_description?: string | null
          default_seo_title?: string | null
          facebook_url?: string | null
          id?: number
          instagram_url?: string | null
          updated_at?: string
          youtube_url?: string | null
        }
        Update: {
          address?: string | null
          brand_name?: string
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          contact_whatsapp?: string | null
          country?: string | null
          default_og_image_url?: string | null
          default_seo_description?: string | null
          default_seo_title?: string | null
          facebook_url?: string | null
          id?: number
          instagram_url?: string | null
          updated_at?: string
          youtube_url?: string | null
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          author: string
          created_at: string
          id: string
          origin: string | null
          position: number
          published: boolean
          quote: string
          rating: number | null
        }
        Insert: {
          author: string
          created_at?: string
          id?: string
          origin?: string | null
          position?: number
          published?: boolean
          quote: string
          rating?: number | null
        }
        Update: {
          author?: string
          created_at?: string
          id?: string
          origin?: string | null
          position?: number
          published?: boolean
          quote?: string
          rating?: number | null
        }
        Relationships: []
      }
      tour_addons: {
        Row: {
          description: string | null
          id: string
          name: string
          optional: boolean
          position: number
          price_cents: number
          tour_id: string
        }
        Insert: {
          description?: string | null
          id?: string
          name: string
          optional?: boolean
          position?: number
          price_cents?: number
          tour_id: string
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
          optional?: boolean
          position?: number
          price_cents?: number
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_addons_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_blackout_dates: {
        Row: {
          date: string
          id: string
          tour_id: string
        }
        Insert: {
          date: string
          id?: string
          tour_id: string
        }
        Update: {
          date?: string
          id?: string
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_blackout_dates_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_compatible_bikes: {
        Row: {
          bike_id: string
          tour_id: string
        }
        Insert: {
          bike_id: string
          tour_id: string
        }
        Update: {
          bike_id?: string
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_compatible_bikes_bike_id_fkey"
            columns: ["bike_id"]
            isOneToOne: false
            referencedRelation: "bikes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tour_compatible_bikes_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_faqs: {
        Row: {
          answer: string
          id: string
          position: number
          question: string
          tour_id: string
        }
        Insert: {
          answer: string
          id?: string
          position?: number
          question: string
          tour_id: string
        }
        Update: {
          answer?: string
          id?: string
          position?: number
          question?: string
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_faqs_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_gallery: {
        Row: {
          id: string
          media_id: string
          position: number
          tour_id: string
        }
        Insert: {
          id?: string
          media_id: string
          position?: number
          tour_id: string
        }
        Update: {
          id?: string
          media_id?: string
          position?: number
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_gallery_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tour_gallery_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_inclusions: {
        Row: {
          id: string
          is_excluded: boolean
          label: string
          position: number
          tour_id: string
        }
        Insert: {
          id?: string
          is_excluded?: boolean
          label: string
          position?: number
          tour_id: string
        }
        Update: {
          id?: string
          is_excluded?: boolean
          label?: string
          position?: number
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_inclusions_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_itinerary_items: {
        Row: {
          body: string | null
          day_label: string
          id: string
          position: number
          title: string
          tour_id: string
        }
        Insert: {
          body?: string | null
          day_label: string
          id?: string
          position?: number
          title: string
          tour_id: string
        }
        Update: {
          body?: string | null
          day_label?: string
          id?: string
          position?: number
          title?: string
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_itinerary_items_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_seasonal_pricing: {
        Row: {
          end_date: string
          id: string
          price_cents: number
          start_date: string
          tour_id: string
        }
        Insert: {
          end_date: string
          id?: string
          price_cents: number
          start_date: string
          tour_id: string
        }
        Update: {
          end_date?: string
          id?: string
          price_cents?: number
          start_date?: string
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_seasonal_pricing_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tours: {
        Row: {
          created_at: string
          currency: string
          deposit_cents: number
          difficulty: Database["public"]["Enums"]["tour_difficulty"]
          distance_km: number | null
          duration_days: number | null
          duration_label: string | null
          hero_image_url: string | null
          id: string
          max_participants: number | null
          min_age: number | null
          og_image_url: string | null
          position: number
          price_cents: number
          published: boolean
          region: string | null
          season_end: string | null
          season_start: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          story: string | null
          surface: string | null
          tagline: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string
          deposit_cents?: number
          difficulty?: Database["public"]["Enums"]["tour_difficulty"]
          distance_km?: number | null
          duration_days?: number | null
          duration_label?: string | null
          hero_image_url?: string | null
          id?: string
          max_participants?: number | null
          min_age?: number | null
          og_image_url?: string | null
          position?: number
          price_cents?: number
          published?: boolean
          region?: string | null
          season_end?: string | null
          season_start?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          story?: string | null
          surface?: string | null
          tagline?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          deposit_cents?: number
          difficulty?: Database["public"]["Enums"]["tour_difficulty"]
          distance_km?: number | null
          duration_days?: number | null
          duration_label?: string | null
          hero_image_url?: string | null
          id?: string
          max_participants?: number | null
          min_age?: number | null
          og_image_url?: string | null
          position?: number
          price_cents?: number
          published?: boolean
          region?: string | null
          season_end?: string | null
          season_start?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          story?: string | null
          surface?: string | null
          tagline?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_edit_content: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "owner" | "guide" | "staff"
      bike_status: "active" | "maintenance" | "retired"
      tour_difficulty: "beginner" | "intermediate" | "advanced"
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

export const Constants = {
  public: {
    Enums: {
      app_role: ["owner", "guide", "staff"],
      bike_status: ["active", "maintenance", "retired"],
      tour_difficulty: ["beginner", "intermediate", "advanced"],
    },
  },
} as const
