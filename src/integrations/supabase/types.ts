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
      emergency_contacts: {
        Row: {
          avatar: string | null
          created_at: string
          id: string
          is_primary: boolean | null
          name: string
          phone: string
          priority: number | null
          relationship: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean | null
          name: string
          phone: string
          priority?: number | null
          relationship: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean | null
          name?: string
          phone?: string
          priority?: number | null
          relationship?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      emergency_incidents: {
        Row: {
          created_at: string
          description: string | null
          id: string
          incident_type: string | null
          latitude: number | null
          longitude: number | null
          resolved_at: string | null
          responder_id: string | null
          response_time_seconds: number | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          incident_type?: string | null
          latitude?: number | null
          longitude?: number | null
          resolved_at?: string | null
          responder_id?: string | null
          response_time_seconds?: number | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          incident_type?: string | null
          latitude?: number | null
          longitude?: number | null
          resolved_at?: string | null
          responder_id?: string | null
          response_time_seconds?: number | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      incident_recordings: {
        Row: {
          created_at: string
          duration_seconds: number | null
          id: string
          incident_id: string | null
          storage_path: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          incident_id?: string | null
          storage_path: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          incident_id?: string | null
          storage_path?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      medical_documents: {
        Row: {
          category: string | null
          created_at: string
          file_name: string
          file_size: string | null
          file_type: string
          id: string
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          file_name: string
          file_size?: string | null
          file_type?: string
          id?: string
          storage_path: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          file_name?: string
          file_size?: string | null
          file_type?: string
          id?: string
          storage_path?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          accessibility_mode: string | null
          age: number | null
          allergies: string[] | null
          avatar_url: string | null
          blood_type: string | null
          chronic_conditions: string[] | null
          city: string | null
          created_at: string
          emergency_notes: string | null
          facility_license: string | null
          full_name: string | null
          hospital_verified: boolean
          id: string
          language: string | null
          medications: string[] | null
          national_id: string | null
          phone: string | null
          updated_at: string
          user_id: string | null
          user_role: string
        }
        ComputedFields: never
        Insert: {
          accessibility_mode?: string | null
          age?: number | null
          allergies?: string[] | null
          avatar_url?: string | null
          blood_type?: string | null
          chronic_conditions?: string[] | null
          city?: string | null
          created_at?: string
          emergency_notes?: string | null
          facility_license?: string | null
          full_name?: string | null
          hospital_verified?: boolean
          id?: string
          language?: string | null
          medications?: string[] | null
          national_id?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string | null
          user_role?: string
        }
        Update: {
          accessibility_mode?: string | null
          age?: number | null
          allergies?: string[] | null
          avatar_url?: string | null
          blood_type?: string | null
          chronic_conditions?: string[] | null
          city?: string | null
          created_at?: string
          emergency_notes?: string | null
          facility_license?: string | null
          full_name?: string | null
          hospital_verified?: boolean
          id?: string
          language?: string | null
          medications?: string[] | null
          national_id?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string | null
          user_role?: string
        }
        Relationships: []
      }
      rescue_nodes: {
        Row: {
          certifications: string[] | null
          created_at: string
          id: string
          is_available: boolean | null
          last_active: string | null
          latitude: number | null
          longitude: number | null
          rating: number | null
          skills: string[] | null
          total_rescues: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certifications?: string[] | null
          created_at?: string
          id?: string
          is_available?: boolean | null
          last_active?: string | null
          latitude?: number | null
          longitude?: number | null
          rating?: number | null
          skills?: string[] | null
          total_rescues?: number | null
          user_id: string
        }
        Update: {
          certifications?: string[] | null
          created_at?: string
          id?: string
          is_available?: boolean | null
          last_active?: string | null
          latitude?: number | null
          longitude?: number | null
          rating?: number | null
          skills?: string[] | null
          total_rescues?: number | null
          user_id?: string
        }
        Relationships: []
      }
      sms_send_log: {
        Row: {
          created_at: string
          id: string
          recipient: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          recipient: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          recipient?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_emergency_case: {
        Args: { incident_id: string }
        Returns: undefined
      }
      get_active_incidents_with_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          allergies: string[]
          blood_type: string
          chronic_conditions: string[]
          city: string
          created_at: string
          description: string
          id: string
          incident_type: string
          latitude: number
          longitude: number
          national_id: string
          patient_name: string
          phone: string
          status: string
          user_id: string
        }[]
      }
      get_patient_contacts: {
        Args: { patient_user_id: string }
        Returns: {
          id: string
          name: string
          phone: string
          relationship: string
        }[]
      }
      is_verified_hospital: { Args: { _user_id: string }; Returns: boolean }
      resolve_emergency_case: {
        Args: { incident_id: string }
        Returns: undefined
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
