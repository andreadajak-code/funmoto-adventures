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
      availability_holds: {
        Row: {
          bike_id: string | null
          created_at: string
          end_date: string
          expires_at: string
          id: string
          session_token: string | null
          start_date: string
          tour_id: string | null
          type: Database["public"]["Enums"]["booking_type"]
          units: number
        }
        ComputedFields: never
        Insert: {
          bike_id?: string | null
          created_at?: string
          end_date: string
          expires_at?: string
          id?: string
          session_token?: string | null
          start_date: string
          tour_id?: string | null
          type: Database["public"]["Enums"]["booking_type"]
          units?: number
        }
        Update: {
          bike_id?: string | null
          created_at?: string
          end_date?: string
          expires_at?: string
          id?: string
          session_token?: string | null
          start_date?: string
          tour_id?: string | null
          type?: Database["public"]["Enums"]["booking_type"]
          units?: number
        }
        Relationships: []
      }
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
      booking_addons: {
        Row: {
          addon_id: string | null
          addon_kind: string
          booking_id: string
          id: string
          name: string
          price_cents: number
          qty: number
        }
        ComputedFields: never
        Insert: {
          addon_id?: string | null
          addon_kind: string
          booking_id: string
          id?: string
          name: string
          price_cents?: number
          qty?: number
        }
        Update: {
          addon_id?: string | null
          addon_kind?: string
          booking_id?: string
          id?: string
          name?: string
          price_cents?: number
          qty?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_addons_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_bikes: {
        Row: {
          bike_id: string
          booking_id: string
          daily_rate_cents: number
          id: string
          units: number
        }
        ComputedFields: never
        Insert: {
          bike_id: string
          booking_id: string
          daily_rate_cents?: number
          id?: string
          units?: number
        }
        Update: {
          bike_id?: string
          booking_id?: string
          daily_rate_cents?: number
          id?: string
          units?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_bikes_bike_id_fkey"
            columns: ["bike_id"]
            isOneToOne: false
            referencedRelation: "bikes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_bikes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          addons_cents: number
          approved_at: string | null
          calendar_event_id: string | null
          code: string
          created_at: string
          currency: string
          customer_id: string | null
          deposit_cents: number
          end_date: string
          id: string
          notes: string | null
          paid_at: string | null
          party_size: number
          start_date: string
          status: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent: string | null
          stripe_session_id: string | null
          subtotal_cents: number
          total_cents: number
          tour_id: string | null
          type: Database["public"]["Enums"]["booking_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          addons_cents?: number
          approved_at?: string | null
          calendar_event_id?: string | null
          code: string
          created_at?: string
          currency?: string
          customer_id?: string | null
          deposit_cents?: number
          end_date: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          party_size?: number
          start_date: string
          status?: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent?: string | null
          stripe_session_id?: string | null
          subtotal_cents?: number
          total_cents?: number
          tour_id?: string | null
          type: Database["public"]["Enums"]["booking_type"]
          updated_at?: string
        }
        Update: {
          addons_cents?: number
          approved_at?: string | null
          calendar_event_id?: string | null
          code?: string
          created_at?: string
          currency?: string
          customer_id?: string | null
          deposit_cents?: number
          end_date?: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          party_size?: number
          start_date?: string
          status?: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent?: string | null
          stripe_session_id?: string | null
          subtotal_cents?: number
          total_cents?: number
          tour_id?: string | null
          type?: Database["public"]["Enums"]["booking_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          country: string | null
          created_at: string
          email: string
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          full_name: string
          id: string
          license_class: string | null
          notes: string | null
          phone: string | null
          riding_experience: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          email: string
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          full_name: string
          id?: string
          license_class?: string | null
          notes?: string | null
          phone?: string | null
          riding_experience?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          email?: string
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          full_name?: string
          id?: string
          license_class?: string | null
          notes?: string | null
          phone?: string | null
          riding_experience?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      email_sync_state: {
        Row: {
          created_at: string
          last_synced_at: string | null
          last_uid: number
          mailbox: string
          uidvalidity: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          last_synced_at?: string | null
          last_uid?: number
          mailbox: string
          uidvalidity?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          last_synced_at?: string | null
          last_uid?: number
          mailbox?: string
          uidvalidity?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      emails: {
        Row: {
          body_html: string | null
          body_text: string | null
          cc_emails: string[]
          created_at: string
          direction: string
          from_email: string | null
          from_name: string | null
          id: string
          imap_uid: number | null
          in_reply_to: string | null
          is_read: boolean
          is_starred: boolean
          is_trashed: boolean
          mailbox: string
          message_date: string | null
          message_id: string | null
          references_ids: string | null
          size_bytes: number | null
          snippet: string | null
          subject: string | null
          thread_key: string | null
          to_emails: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_html?: string | null
          body_text?: string | null
          cc_emails?: string[]
          created_at?: string
          direction?: string
          from_email?: string | null
          from_name?: string | null
          id?: string
          imap_uid?: number | null
          in_reply_to?: string | null
          is_read?: boolean
          is_starred?: boolean
          is_trashed?: boolean
          mailbox?: string
          message_date?: string | null
          message_id?: string | null
          references_ids?: string | null
          size_bytes?: number | null
          snippet?: string | null
          subject?: string | null
          thread_key?: string | null
          to_emails?: string[]
          updated_at?: string
        }
        Update: {
          body_html?: string | null
          body_text?: string | null
          cc_emails?: string[]
          created_at?: string
          direction?: string
          from_email?: string | null
          from_name?: string | null
          id?: string
          imap_uid?: number | null
          in_reply_to?: string | null
          is_read?: boolean
          is_starred?: boolean
          is_trashed?: boolean
          mailbox?: string
          message_date?: string | null
          message_id?: string | null
          references_ids?: string | null
          size_bytes?: number | null
          snippet?: string | null
          subject?: string | null
          thread_key?: string | null
          to_emails?: string[]
          updated_at?: string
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
        ComputedFields: never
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
          payload: NonNullable<Json>
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          form_type?: string
          id?: string
          payload: NonNullable<Json>
          status?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          form_type?: string
          id?: string
          payload?: NonNullable<Json>
          status?: string
        }
        Relationships: []
      }
      journal_chapters: {
        Row: {
          body: string | null
          created_at: string
          id: string
          layout: string
          links: NonNullable<Json>
          media: NonNullable<Json>
          position: number
          post_id: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          layout?: string
          links?: NonNullable<Json>
          media?: NonNullable<Json>
          position?: number
          post_id: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          layout?: string
          links?: NonNullable<Json>
          media?: NonNullable<Json>
          position?: number
          post_id?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_chapters_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "journal_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_posts: {
        Row: {
          category: string
          cover_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          og_image_url: string | null
          position: number
          post_date: string
          published: boolean
          seo_description: string | null
          seo_title: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          og_image_url?: string | null
          position?: number
          post_date?: string
          published?: boolean
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          og_image_url?: string | null
          position?: number
          post_date?: string
          published?: boolean
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          title?: string
          updated_at?: string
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
        ComputedFields: never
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
        ComputedFields: never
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
      notification_outbox: {
        Row: {
          attempts: number
          body: string
          created_at: string
          event: string
          id: string
          last_error: string | null
          processed_at: string | null
          title: string
          url: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          body: string
          created_at?: string
          event: string
          id?: string
          last_error?: string | null
          processed_at?: string | null
          title: string
          url: string
        }
        Update: {
          attempts?: number
          body?: string
          created_at?: string
          event?: string
          id?: string
          last_error?: string | null
          processed_at?: string | null
          title?: string
          url?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string
          enabled: boolean
          on_booking: boolean
          on_comment: boolean
          on_email: boolean
          on_inquiry: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          on_booking?: boolean
          on_comment?: boolean
          on_email?: boolean
          on_inquiry?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          on_booking?: boolean
          on_comment?: boolean
          on_email?: boolean
          on_inquiry?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pages: {
        Row: {
          content: NonNullable<Json>
          id: string
          og_image_url: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          id?: string
          og_image_url?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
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
        ComputedFields: never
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
      push_server_config: {
        Row: {
          created_at: string
          encrypted_private_key: string
          id: number
          public_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encrypted_private_key: string
          id?: number
          public_key: string
        }
        Update: {
          created_at?: string
          encrypted_private_key?: string
          id?: number
          public_key?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          meeting_point: string | null
          meeting_time: string | null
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
        ComputedFields: never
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
          meeting_point?: string | null
          meeting_time?: string | null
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
          meeting_point?: string | null
          meeting_time?: string | null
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
        ComputedFields: never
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
      generate_booking_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      save_dashboard_record: {
        Args: {
          p_children: Json
          p_fields: Json
          p_gallery?: Json
          p_id: string
          p_table: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "owner" | "guide" | "staff"
      bike_status: "active" | "maintenance" | "retired"
      booking_status:
        | "pending"
        | "confirmed"
        | "cancelled"
        | "completed"
        | "refunded"
      booking_type: "tour" | "rental" | "tour_with_rental"
      tour_difficulty:
        | "beginner"
        | "intermediate"
        | "advanced"
        | "beginner_intermediate"
        | "intermediate_advanced"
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
    Enums: {
      app_role: ["owner", "guide", "staff"],
      bike_status: ["active", "maintenance", "retired"],
      booking_status: [
        "pending",
        "confirmed",
        "cancelled",
        "completed",
        "refunded",
      ],
      booking_type: ["tour", "rental", "tour_with_rental"],
      tour_difficulty: [
        "beginner",
        "intermediate",
        "advanced",
        "beginner_intermediate",
        "intermediate_advanced",
      ],
    },
  },
} as const
