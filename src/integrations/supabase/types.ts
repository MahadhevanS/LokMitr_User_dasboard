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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_localities: {
        Row: {
          admin_email: string
          id: number
          latitude: number
          locality_name: string
          longitude: number
        }
        Insert: {
          admin_email: string
          id?: number
          latitude: number
          locality_name: string
          longitude: number
        }
        Update: {
          admin_email?: string
          id?: number
          latitude?: number
          locality_name?: string
          longitude?: number
        }
        Relationships: []
      }
      categories: {
        Row: {
          description: string | null
          icon_url: string | null
          id: number
          name: string
        }
        Insert: {
          description?: string | null
          icon_url?: string | null
          id?: number
          name: string
        }
        Update: {
          description?: string | null
          icon_url?: string | null
          id?: number
          name?: string
        }
        Relationships: []
      }
      comments: {
        Row: {
          comment_text: string
          created_at: string | null
          id: string
          issue_id: string
          user_id: string
        }
        Insert: {
          comment_text: string
          created_at?: string | null
          id?: string
          issue_id: string
          user_id: string
        }
        Update: {
          comment_text?: string
          created_at?: string | null
          id?: string
          issue_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          contact_email: string | null
          contact_phone: string | null
          description: string | null
          id: number
          locality: string
          name: string
        }
        Insert: {
          contact_email?: string | null
          contact_phone?: string | null
          description?: string | null
          id?: number
          locality: string
          name: string
        }
        Update: {
          contact_email?: string | null
          contact_phone?: string | null
          description?: string | null
          id?: number
          locality?: string
          name?: string
        }
        Relationships: []
      }
      duplicates: {
        Row: {
          created_at: string | null
          duplicate_issue_id: string
          id: string
          original_issue_id: string
        }
        Insert: {
          created_at?: string | null
          duplicate_issue_id: string
          id?: string
          original_issue_id: string
        }
        Update: {
          created_at?: string | null
          duplicate_issue_id?: string
          id?: string
          original_issue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "duplicates_duplicate_issue_id_fkey"
            columns: ["duplicate_issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duplicates_original_issue_id_fkey"
            columns: ["original_issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string
          issue_id: string
          rating: number | null
          user_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string
          issue_id: string
          rating?: number | null
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string
          issue_id?: string
          rating?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      issue_status_history: {
        Row: {
          changed_at: string | null
          id: string
          issue_id: string
          new_status: Database["public"]["Enums"]["issue_status"]
          old_status: Database["public"]["Enums"]["issue_status"] | null
        }
        Insert: {
          changed_at?: string | null
          id?: string
          issue_id: string
          new_status: Database["public"]["Enums"]["issue_status"]
          old_status?: Database["public"]["Enums"]["issue_status"] | null
        }
        Update: {
          changed_at?: string | null
          id?: string
          issue_id?: string
          new_status?: Database["public"]["Enums"]["issue_status"]
          old_status?: Database["public"]["Enums"]["issue_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "issue_status_history_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
        ]
      }
      issues: {
        Row: {
          address_text: string | null
          assigned_department_id: number | null
          category_id: number
          created_at: string | null
          description: string | null
          id: string
          location_lat: number | null
          location_long: number | null
          photo_url: string[] | null
          priority: Database["public"]["Enums"]["issue_priority"] | null
          status: Database["public"]["Enums"]["issue_status"]
          title: string
          updated_at: string | null
          user_id: string
          video_url: string | null
          voice_note_url: string | null
        }
        Insert: {
          address_text?: string | null
          assigned_department_id?: number | null
          category_id: number
          created_at?: string | null
          description?: string | null
          id?: string
          location_lat?: number | null
          location_long?: number | null
          photo_url?: string[] | null
          priority?: Database["public"]["Enums"]["issue_priority"] | null
          status?: Database["public"]["Enums"]["issue_status"]
          title: string
          updated_at?: string | null
          user_id: string
          video_url?: string | null
          voice_note_url?: string | null
        }
        Update: {
          address_text?: string | null
          assigned_department_id?: number | null
          category_id?: number
          created_at?: string | null
          description?: string | null
          id?: string
          location_lat?: number | null
          location_long?: number | null
          photo_url?: string[] | null
          priority?: Database["public"]["Enums"]["issue_priority"] | null
          status?: Database["public"]["Enums"]["issue_status"]
          title?: string
          updated_at?: string | null
          user_id?: string
          video_url?: string | null
          voice_note_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "issues_assigned_department_id_fkey"
            columns: ["assigned_department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "issues_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "issues_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          badge_level: Database["public"]["Enums"]["badge_level"] | null
          id: string
          last_updated: string | null
          points: number | null
          user_id: string
        }
        Insert: {
          badge_level?: Database["public"]["Enums"]["badge_level"] | null
          id?: string
          last_updated?: string | null
          points?: number | null
          user_id: string
        }
        Update: {
          badge_level?: Database["public"]["Enums"]["badge_level"] | null
          id?: string
          last_updated?: string | null
          points?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          assigned_department_id: number | null
          created_at: string | null
          department_id: number | null
          email: string
          id: string
          language_preference: string | null
          name: string
          password_hash: string | null
          phone: string | null
          profile_pic_url: string | null
          role: Database["public"]["Enums"]["user_role"]
        }
        Insert: {
          assigned_department_id?: number | null
          created_at?: string | null
          department_id?: number | null
          email: string
          id?: string
          language_preference?: string | null
          name: string
          password_hash?: string | null
          phone?: string | null
          profile_pic_url?: string | null
          role: Database["public"]["Enums"]["user_role"]
        }
        Update: {
          assigned_department_id?: number | null
          created_at?: string | null
          department_id?: number | null
          email?: string
          id?: string
          language_preference?: string | null
          name?: string
          password_hash?: string | null
          phone?: string | null
          profile_pic_url?: string | null
          role?: Database["public"]["Enums"]["user_role"]
        }
        Relationships: [
          {
            foreignKeyName: "users_assigned_department_id_fkey"
            columns: ["assigned_department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      votes: {
        Row: {
          created_at: string | null
          id: string
          issue_id: string
          user_id: string
          vote_type: Database["public"]["Enums"]["vote_type"]
        }
        Insert: {
          created_at?: string | null
          id?: string
          issue_id: string
          user_id: string
          vote_type: Database["public"]["Enums"]["vote_type"]
        }
        Update: {
          created_at?: string | null
          id?: string
          issue_id?: string
          user_id?: string
          vote_type?: Database["public"]["Enums"]["vote_type"]
        }
        Relationships: [
          {
            foreignKeyName: "votes_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      onboard_official: {
        Args: {
          official_department_id: number
          official_email: string
          official_name: string
          official_password: string
          official_role: Database["public"]["Enums"]["user_role"]
        }
        Returns: string
      }
    }
    Enums: {
      badge_level: "bronze" | "silver" | "gold" | "platinum"
      issue_priority: "low" | "medium" | "high" | "critical"
      issue_status:
        | "pending"
        | "acknowledged"
        | "assigned"
        | "in_progress"
        | "resolved"
        | "rejected"
      user_role: "citizen" | "admin" | "department_staff"
      vote_type: "upvote" | "downvote"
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
      badge_level: ["bronze", "silver", "gold", "platinum"],
      issue_priority: ["low", "medium", "high", "critical"],
      issue_status: [
        "pending",
        "acknowledged",
        "assigned",
        "in_progress",
        "resolved",
        "rejected",
      ],
      user_role: ["citizen", "admin", "department_staff"],
      vote_type: ["upvote", "downvote"],
    },
  },
} as const
