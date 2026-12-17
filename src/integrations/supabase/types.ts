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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      career_planner_queries: {
        Row: {
          created_at: string
          goals: string
          id: string
          interests: string
          recommendation: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          goals: string
          id?: string
          interests: string
          recommendation: string
          status?: string
        }
        Update: {
          created_at?: string
          goals?: string
          id?: string
          interests?: string
          recommendation?: string
          status?: string
        }
        Relationships: []
      }
      community_members: {
        Row: {
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          user_id: string
        }
        Update: {
          joined_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_posts: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      donation_pledges: {
        Row: {
          amount_inr: number
          created_at: string
          donor_email: string
          donor_name: string
          fund: string
          id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_inr: number
          created_at?: string
          donor_email: string
          donor_name: string
          fund: string
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_inr?: number
          created_at?: string
          donor_email?: string
          donor_name?: string
          fund?: string
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bio: string | null
          created_at: string
          display_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          display_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      skillora_addresses: {
        Row: {
          city: string
          created_at: string
          id: string
          label: string
          latitude: number | null
          line_one: string
          line_two: string | null
          longitude: number | null
          postal_code: string | null
          state: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          id?: string
          label?: string
          latitude?: number | null
          line_one: string
          line_two?: string | null
          longitude?: number | null
          postal_code?: string | null
          state?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string
          created_at?: string
          id?: string
          label?: string
          latitude?: number | null
          line_one?: string
          line_two?: string | null
          longitude?: number | null
          postal_code?: string | null
          state?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_admin_allowlist: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      skillora_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity_id: string | null
          entity_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_availability: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_available: boolean
          provider_profile_id: string
          start_time: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          is_available?: boolean
          provider_profile_id: string
          start_time: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_available?: boolean
          provider_profile_id?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_availability_provider_profile_id_fkey"
            columns: ["provider_profile_id"]
            isOneToOne: false
            referencedRelation: "skillora_provider_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_bookings: {
        Row: {
          address_id: string | null
          created_at: string
          currency: string
          customer_id: string
          customer_note: string | null
          duration_minutes: number | null
          id: string
          provider_profile_id: string
          quoted_amount: number | null
          scheduled_for: string
          service_id: string
          status: Database["public"]["Enums"]["skillora_booking_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_id?: string | null
          created_at?: string
          currency?: string
          customer_id: string
          customer_note?: string | null
          duration_minutes?: number | null
          id?: string
          provider_profile_id: string
          quoted_amount?: number | null
          scheduled_for: string
          service_id: string
          status?: Database["public"]["Enums"]["skillora_booking_status"]
          updated_at?: string
        }
        Update: {
          address_id?: string | null
          created_at?: string
          currency?: string
          customer_id?: string
          customer_note?: string | null
          duration_minutes?: number | null
          id?: string
          provider_profile_id?: string
          quoted_amount?: number | null
          scheduled_for?: string
          service_id?: string
          status?: Database["public"]["Enums"]["skillora_booking_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_bookings_address_id_fkey"
            columns: ["address_id"]
            isOneToOne: false
            referencedRelation: "skillora_addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_bookings_provider_profile_id_fkey"
            columns: ["provider_profile_id"]
            isOneToOne: false
            referencedRelation: "skillora_provider_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_bookings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "skillora_services"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
        }
        Relationships: []
      }
      skillora_commission_records: {
        Row: {
          booking_id: string
          commission_amount: number
          created_at: string
          gross_amount: number
          id: string
          payment_id: string | null
          provider_amount: number
          provider_profile_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          commission_amount: number
          created_at?: string
          gross_amount: number
          id?: string
          payment_id?: string | null
          provider_amount: number
          provider_profile_id: string
        }
        Update: {
          booking_id?: string
          commission_amount?: number
          created_at?: string
          gross_amount?: number
          id?: string
          payment_id?: string | null
          provider_amount?: number
          provider_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_commission_records_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "skillora_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_commission_records_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "skillora_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_commission_records_provider_profile_id_fkey"
            columns: ["provider_profile_id"]
            isOneToOne: false
            referencedRelation: "skillora_provider_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_conversations: {
        Row: {
          booking_id: string | null
          created_at: string
          customer_id: string
          id: string
          provider_profile_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          customer_id: string
          id?: string
          provider_profile_id: string
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          customer_id?: string
          id?: string
          provider_profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_conversations_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "skillora_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_conversations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_conversations_provider_profile_id_fkey"
            columns: ["provider_profile_id"]
            isOneToOne: false
            referencedRelation: "skillora_provider_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_messages: {
        Row: {
          attachment_path: string | null
          body: string
          conversation_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_path?: string | null
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id: string
        }
        Update: {
          attachment_path?: string | null
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "skillora_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          notification_type: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          notification_type: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          notification_type?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_payments: {
        Row: {
          amount: number
          booking_id: string
          created_at: string
          currency: string
          customer_id: string
          gateway: string
          gateway_reference: string | null
          id: string
          provider_profile_id: string
          status: Database["public"]["Enums"]["skillora_payment_status"]
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          booking_id: string
          created_at?: string
          currency?: string
          customer_id: string
          gateway: string
          gateway_reference?: string | null
          id?: string
          provider_profile_id: string
          status?: Database["public"]["Enums"]["skillora_payment_status"]
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          amount?: number
          booking_id?: string
          created_at?: string
          currency?: string
          customer_id?: string
          gateway?: string
          gateway_reference?: string | null
          id?: string
          provider_profile_id?: string
          status?: Database["public"]["Enums"]["skillora_payment_status"]
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "skillora_payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "skillora_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_payments_provider_profile_id_fkey"
            columns: ["provider_profile_id"]
            isOneToOne: false
            referencedRelation: "skillora_provider_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_payouts: {
        Row: {
          amount: number
          created_at: string
          currency: string
          gateway_reference: string | null
          id: string
          paid_at: string | null
          payment_id: string | null
          provider_profile_id: string
          status: Database["public"]["Enums"]["skillora_payout_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          gateway_reference?: string | null
          id?: string
          paid_at?: string | null
          payment_id?: string | null
          provider_profile_id: string
          status?: Database["public"]["Enums"]["skillora_payout_status"]
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          gateway_reference?: string | null
          id?: string
          paid_at?: string | null
          payment_id?: string | null
          provider_profile_id?: string
          status?: Database["public"]["Enums"]["skillora_payout_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_payouts_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "skillora_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_payouts_provider_profile_id_fkey"
            columns: ["provider_profile_id"]
            isOneToOne: false
            referencedRelation: "skillora_provider_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_profiles: {
        Row: {
          avatar_path: string | null
          city: string | null
          created_at: string
          display_name: string
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          city?: string | null
          created_at?: string
          display_name?: string
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          city?: string | null
          created_at?: string
          display_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      skillora_provider_documents: {
        Row: {
          created_at: string
          document_type: string
          id: string
          provider_profile_id: string
          reviewed_at: string | null
          storage_path: string
          verification_status: Database["public"]["Enums"]["skillora_verification_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_type: string
          id?: string
          provider_profile_id: string
          reviewed_at?: string | null
          storage_path: string
          verification_status?: Database["public"]["Enums"]["skillora_verification_status"]
        }
        Update: {
          created_at?: string
          document_type?: string
          id?: string
          provider_profile_id?: string
          reviewed_at?: string | null
          storage_path?: string
          verification_status?: Database["public"]["Enums"]["skillora_verification_status"]
        }
        Relationships: [
          {
            foreignKeyName: "skillora_provider_documents_provider_profile_id_fkey"
            columns: ["provider_profile_id"]
            isOneToOne: false
            referencedRelation: "skillora_provider_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_provider_profiles: {
        Row: {
          bio: string | null
          business_name: string
          created_at: string
          headline: string
          id: string
          service_area: string | null
          updated_at: string
          user_id: string
          verification_status: Database["public"]["Enums"]["skillora_verification_status"]
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          business_name: string
          created_at?: string
          headline: string
          id?: string
          service_area?: string | null
          updated_at?: string
          user_id: string
          verification_status?: Database["public"]["Enums"]["skillora_verification_status"]
          verified_at?: string | null
        }
        Update: {
          bio?: string | null
          business_name?: string
          created_at?: string
          headline?: string
          id?: string
          service_area?: string | null
          updated_at?: string
          user_id?: string
          verification_status?: Database["public"]["Enums"]["skillora_verification_status"]
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "skillora_provider_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_reports: {
        Row: {
          booking_id: string | null
          created_at: string
          details: string | null
          id: string
          reason: string
          reported_user_id: string | null
          reporter_id: string
          status: Database["public"]["Enums"]["skillora_report_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reported_user_id?: string | null
          reporter_id: string
          status?: Database["public"]["Enums"]["skillora_report_status"]
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reported_user_id?: string | null
          reporter_id?: string
          status?: Database["public"]["Enums"]["skillora_report_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_reports_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "skillora_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_reviews: {
        Row: {
          booking_id: string
          comment: string | null
          created_at: string
          customer_id: string
          id: string
          provider_profile_id: string
          rating: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          comment?: string | null
          created_at?: string
          customer_id: string
          id?: string
          provider_profile_id: string
          rating: number
          updated_at?: string
        }
        Update: {
          booking_id?: string
          comment?: string | null
          created_at?: string
          customer_id?: string
          id?: string
          provider_profile_id?: string
          rating?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "skillora_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_reviews_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "skillora_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_reviews_provider_profile_id_fkey"
            columns: ["provider_profile_id"]
            isOneToOne: false
            referencedRelation: "skillora_provider_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_services: {
        Row: {
          category_id: string | null
          created_at: string
          currency: string
          description: string
          id: string
          price_amount: number | null
          pricing_model: string
          provider_profile_id: string
          status: Database["public"]["Enums"]["skillora_service_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          currency?: string
          description: string
          id?: string
          price_amount?: number | null
          pricing_model: string
          provider_profile_id: string
          status?: Database["public"]["Enums"]["skillora_service_status"]
          title: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          currency?: string
          description?: string
          id?: string
          price_amount?: number | null
          pricing_model?: string
          provider_profile_id?: string
          status?: Database["public"]["Enums"]["skillora_service_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "skillora_services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "skillora_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skillora_services_provider_profile_id_fkey"
            columns: ["provider_profile_id"]
            isOneToOne: false
            referencedRelation: "skillora_provider_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skillora_user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["skillora_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["skillora_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["skillora_role"]
          user_id?: string
        }
        Relationships: []
      }
      stationery_orders: {
        Row: {
          contact_phone: string
          created_at: string
          delivery_address: string
          id: string
          requested_items: NonNullable<Json>
          school_level: string
          status: string
          student_name: string
          tracking_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_phone: string
          created_at?: string
          delivery_address: string
          id?: string
          requested_items: NonNullable<Json>
          school_level: string
          status?: string
          student_name: string
          tracking_code: string
          updated_at?: string
        }
        Update: {
          contact_phone?: string
          created_at?: string
          delivery_address?: string
          id?: string
          requested_items?: NonNullable<Json>
          school_level?: string
          status?: string
          student_name?: string
          tracking_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_requests: {
        Row: {
          created_at: string
          id: string
          status: string
          support_option: string
          support_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          status?: string
          support_option: string
          support_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          support_option?: string
          support_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_feedback: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          photo_path: string | null
          rating: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          photo_path?: string | null
          rating: number
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          photo_path?: string | null
          rating?: number
          user_id?: string | null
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
      is_community_member: { Args: { _user_id: string }; Returns: boolean }
      is_skillora_admin: { Args: { check_user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin"
      skillora_booking_status:
        | "requested"
        | "accepted"
        | "declined"
        | "scheduled"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "refunded"
      skillora_payment_status:
        | "pending"
        | "authorised"
        | "paid"
        | "refunded"
        | "failed"
      skillora_payout_status:
        | "pending"
        | "processing"
        | "paid"
        | "failed"
        | "reversed"
      skillora_report_status: "open" | "reviewing" | "resolved" | "dismissed"
      skillora_role: "customer" | "provider" | "admin"
      skillora_service_status: "draft" | "published" | "paused" | "archived"
      skillora_verification_status:
        | "draft"
        | "pending"
        | "approved"
        | "rejected"
        | "suspended"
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
      app_role: ["admin"],
      skillora_booking_status: [
        "requested",
        "accepted",
        "declined",
        "scheduled",
        "in_progress",
        "completed",
        "cancelled",
        "refunded",
      ],
      skillora_payment_status: [
        "pending",
        "authorised",
        "paid",
        "refunded",
        "failed",
      ],
      skillora_payout_status: [
        "pending",
        "processing",
        "paid",
        "failed",
        "reversed",
      ],
      skillora_report_status: ["open", "reviewing", "resolved", "dismissed"],
      skillora_role: ["customer", "provider", "admin"],
      skillora_service_status: ["draft", "published", "paused", "archived"],
      skillora_verification_status: [
        "draft",
        "pending",
        "approved",
        "rejected",
        "suspended",
      ],
    },
  },
} as const
