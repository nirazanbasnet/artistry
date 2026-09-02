export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          email: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          user_id?: string
        }
        Relationships: []
      }
      booking_requests: {
        Row: {
          created_at: string
          date: string
          email: string | null
          email_error: string | null
          email_sent_at: string | null
          id: string
          name: string
          notes: string | null
          phone: string
          reference: string
          service_id: string
          service_name: string
          status: Database["public"]["Enums"]["booking_status"]
          status_updated_at: string
          stylist: string | null
          time: Database["public"]["Enums"]["time_preference"]
        }
        Insert: {
          created_at?: string
          date: string
          email?: string | null
          email_error?: string | null
          email_sent_at?: string | null
          id?: string
          name: string
          notes?: string | null
          phone: string
          reference: string
          service_id: string
          service_name: string
          status?: Database["public"]["Enums"]["booking_status"]
          status_updated_at?: string
          stylist?: string | null
          time: Database["public"]["Enums"]["time_preference"]
        }
        Update: {
          created_at?: string
          date?: string
          email?: string | null
          email_error?: string | null
          email_sent_at?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string
          reference?: string
          service_id?: string
          service_name?: string
          status?: Database["public"]["Enums"]["booking_status"]
          status_updated_at?: string
          stylist?: string | null
          time?: Database["public"]["Enums"]["time_preference"]
        }
        Relationships: [
          {
            foreignKeyName: "booking_requests_service_fk"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          email_error: string | null
          email_sent_at: string | null
          handled_at: string | null
          id: string
          message: string
          name: string
          phone: string | null
          reference: string
          subject: Database["public"]["Enums"]["contact_subject"]
        }
        Insert: {
          created_at?: string
          email: string
          email_error?: string | null
          email_sent_at?: string | null
          handled_at?: string | null
          id?: string
          message: string
          name: string
          phone?: string | null
          reference: string
          subject: Database["public"]["Enums"]["contact_subject"]
        }
        Update: {
          created_at?: string
          email?: string
          email_error?: string | null
          email_sent_at?: string | null
          handled_at?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string | null
          reference?: string
          subject?: Database["public"]["Enums"]["contact_subject"]
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          is_active: boolean
          position: number
          question: string
        }
        Insert: {
          answer: string
          created_at?: string
          id: string
          is_active?: boolean
          position?: number
          question: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          is_active?: boolean
          position?: number
          question?: string
        }
        Relationships: []
      }
      order_lines: {
        Row: {
          created_at: string
          id: string
          name_at_purchase: string
          order_id: string
          price_at_purchase: number
          product_id: string
          quantity: number
          variant: Json | null
        }
        Insert: {
          created_at?: string
          id?: string
          name_at_purchase: string
          order_id: string
          price_at_purchase: number
          product_id: string
          quantity: number
          variant?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          name_at_purchase?: string
          order_id?: string
          price_at_purchase?: number
          product_id?: string
          quantity?: number
          variant?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "order_lines_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string | null
          brand: Database["public"]["Enums"]["brand_enum"]
          created_at: string
          delivery: Database["public"]["Enums"]["delivery_method"]
          email: string
          email_error: string | null
          email_sent_at: string | null
          id: string
          name: string
          notes: string | null
          phone: string
          reference: string
          status: Database["public"]["Enums"]["order_status"]
          status_updated_at: string
          subtotal: number
        }
        Insert: {
          address?: string | null
          brand: Database["public"]["Enums"]["brand_enum"]
          created_at?: string
          delivery: Database["public"]["Enums"]["delivery_method"]
          email: string
          email_error?: string | null
          email_sent_at?: string | null
          id?: string
          name: string
          notes?: string | null
          phone: string
          reference: string
          status?: Database["public"]["Enums"]["order_status"]
          status_updated_at?: string
          subtotal: number
        }
        Update: {
          address?: string | null
          brand?: Database["public"]["Enums"]["brand_enum"]
          created_at?: string
          delivery?: Database["public"]["Enums"]["delivery_method"]
          email?: string
          email_error?: string | null
          email_sent_at?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string
          reference?: string
          status?: Database["public"]["Enums"]["order_status"]
          status_updated_at?: string
          subtotal?: number
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          brand: Database["public"]["Enums"]["brand_enum"]
          created_at: string
          description: string
          name: string
          position: number
          slug: string
          subtitle: string | null
        }
        Insert: {
          brand: Database["public"]["Enums"]["brand_enum"]
          created_at?: string
          description?: string
          name: string
          position?: number
          slug: string
          subtitle?: string | null
        }
        Update: {
          brand?: Database["public"]["Enums"]["brand_enum"]
          created_at?: string
          description?: string
          name?: string
          position?: number
          slug?: string
          subtitle?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          badges: string[] | null
          brand: Database["public"]["Enums"]["brand_enum"]
          category_slug: string
          compare_at_price: number | null
          created_at: string
          description: string
          details: string[]
          id: string
          images: string[]
          in_stock: boolean
          is_active: boolean
          legacy_id: string | null
          name: string
          options: Json | null
          position: number
          price: number
          rating: number | null
          review_count: number | null
          slug: string
          tagline: string
          updated_at: string
        }
        Insert: {
          badges?: string[] | null
          brand: Database["public"]["Enums"]["brand_enum"]
          category_slug: string
          compare_at_price?: number | null
          created_at?: string
          description?: string
          details?: string[]
          id?: string
          images?: string[]
          in_stock?: boolean
          is_active?: boolean
          legacy_id?: string | null
          name: string
          options?: Json | null
          position?: number
          price: number
          rating?: number | null
          review_count?: number | null
          slug: string
          tagline?: string
          updated_at?: string
        }
        Update: {
          badges?: string[] | null
          brand?: Database["public"]["Enums"]["brand_enum"]
          category_slug?: string
          compare_at_price?: number | null
          created_at?: string
          description?: string
          details?: string[]
          id?: string
          images?: string[]
          in_stock?: boolean
          is_active?: boolean
          legacy_id?: string | null
          name?: string
          options?: Json | null
          position?: number
          price?: number
          rating?: number | null
          review_count?: number | null
          slug?: string
          tagline?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_slug_fkey"
            columns: ["category_slug"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["slug"]
          },
        ]
      }
      service_categories: {
        Row: {
          created_at: string
          description: string
          icon: string
          is_active: boolean
          name: string
          position: number
          slug: string
        }
        Insert: {
          created_at?: string
          description?: string
          icon: string
          is_active?: boolean
          name: string
          position?: number
          slug: string
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          is_active?: boolean
          name?: string
          position?: number
          slug?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          audience: string | null
          category_slug: string
          created_at: string
          description: string | null
          duration: number | null
          id: string
          is_active: boolean
          name: string
          position: number
          price: number
          price_to: number | null
        }
        Insert: {
          audience?: string | null
          category_slug: string
          created_at?: string
          description?: string | null
          duration?: number | null
          id: string
          is_active?: boolean
          name: string
          position?: number
          price: number
          price_to?: number | null
        }
        Update: {
          audience?: string | null
          category_slug?: string
          created_at?: string
          description?: string | null
          duration?: number | null
          id?: string
          is_active?: boolean
          name?: string
          position?: number
          price?: number
          price_to?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "services_category_slug_fkey"
            columns: ["category_slug"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["slug"]
          },
        ]
      }
      submission_throttle: {
        Row: {
          created_at: string
          id: number
          ip_hash: string
          kind: string
        }
        Insert: {
          created_at?: string
          id?: never
          ip_hash: string
          kind: string
        }
        Update: {
          created_at?: string
          id?: never
          ip_hash?: string
          kind?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          bio: string
          created_at: string
          id: string
          image: string
          is_active: boolean
          name: string
          position: number
          role: string
          since: number
        }
        Insert: {
          bio?: string
          created_at?: string
          id: string
          image?: string
          is_active?: boolean
          name: string
          position?: number
          role: string
          since: number
        }
        Update: {
          bio?: string
          created_at?: string
          id?: string
          image?: string
          is_active?: boolean
          name?: string
          position?: number
          role?: string
          since?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: never; Returns: boolean }
      place_order: {
        Args: {
          p_address: string
          p_brand: Database["public"]["Enums"]["brand_enum"]
          p_delivery: Database["public"]["Enums"]["delivery_method"]
          p_email: string
          p_lines: Json
          p_name: string
          p_notes: string
          p_phone: string
          p_reference: string
        }
        Returns: {
          order_id: string
          order_reference: string
          subtotal: number
        }[]
      }
      record_submission: {
        Args: {
          p_ip_hash: string
          p_kind: string
          p_limit: number
          p_window: string
        }
        Returns: boolean
      }
    }
    Enums: {
      booking_status: "pending" | "confirmed" | "declined" | "completed"
      brand_enum: "salon" | "blingg" | "kids"
      contact_subject: "booking" | "products" | "bridal" | "other"
      delivery_method: "pickup" | "delivery"
      order_status:
        | "received"
        | "awaiting_payment"
        | "paid"
        | "dispatched"
        | "collected"
        | "cancelled"
      time_preference: "morning" | "afternoon" | "evening"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      booking_status: ["pending", "confirmed", "declined", "completed"],
      brand_enum: ["salon", "blingg", "kids"],
      contact_subject: ["booking", "products", "bridal", "other"],
      delivery_method: ["pickup", "delivery"],
      order_status: [
        "received",
        "awaiting_payment",
        "paid",
        "dispatched",
        "collected",
        "cancelled",
      ],
      time_preference: ["morning", "afternoon", "evening"],
    },
  },
} as const

