// Common types used throughout the mobile application

export type ApiError = {
  message: string
  code?: string
  details?: string
}

export type ApiResponse<T = unknown> = {
  data?: T
  error?: ApiError
}

export type JsonValue = 
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

export type JsonObject = { [key: string]: JsonValue }

export type DatabaseRecord = {
  id: string
  created_at: string
  updated_at?: string
}

export type AuditLogEntry = {
  user_id?: string
  action: string
  table_name?: string
  record_id?: string
  old_values?: JsonObject
  new_values?: JsonObject
  ip_address?: string
  user_agent?: string
}

export type NotificationData = {
  user_id: string
  encounter_id?: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  read_at?: string
}

// Database types (mirroring the web app)
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          email: string
          full_name: string
          role: 'admin' | 'doctor' | 'manager'
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          email: string
          full_name: string
          role?: 'admin' | 'doctor' | 'manager'
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          email?: string
          full_name?: string
          role?: 'admin' | 'doctor' | 'manager'
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      patients: {
        Row: {
          id: string
          doctor_id: string
          full_name: string
          date_of_birth: string | null
          gender: string | null
          phone: string | null
          email: string | null
          address: string | null
          medical_history: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          doctor_id: string
          full_name: string
          date_of_birth?: string | null
          gender?: string | null
          phone?: string | null
          email?: string | null
          address?: string | null
          medical_history?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          doctor_id?: string
          full_name?: string
          date_of_birth?: string | null
          gender?: string | null
          phone?: string | null
          email?: string | null
          address?: string | null
          medical_history?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      encounters: {
        Row: {
          id: string
          patient_id: string
          doctor_id: string
          status: 'uploaded' | 'transcribed' | 'parsed' | 'analyzed'
          audio_url: string | null
          storage_path: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          doctor_id: string
          status?: 'uploaded' | 'transcribed' | 'parsed' | 'analyzed'
          audio_url?: string | null
          storage_path?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          patient_id?: string
          doctor_id?: string
          status?: 'uploaded' | 'transcribed' | 'parsed' | 'analyzed'
          audio_url?: string | null
          storage_path?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      transcripts: {
        Row: {
          id: string
          encounter_id: string
          content: string
          confidence_score: number | null
          language_code: string
          model_used: string | null
          processing_time_ms: number | null
          created_at: string
        }
        Insert: {
          id?: string
          encounter_id: string
          content: string
          confidence_score?: number | null
          language_code?: string
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          encounter_id?: string
          content?: string
          confidence_score?: number | null
          language_code?: string
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
      }
      structured_notes: {
        Row: {
          id: string
          encounter_id: string
          json_data: JsonObject
          model_used: string | null
          processing_time_ms: number | null
          created_at: string
        }
        Insert: {
          id?: string
          encounter_id: string
          json_data: JsonObject
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          encounter_id?: string
          json_data?: JsonObject
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
      }
      analyses: {
        Row: {
          id: string
          encounter_id: string
          summary: string | null
          key_risks: string[] | null
          differential_diagnosis: string[] | null
          recommended_next_steps: string[] | null
          safety_flags: string[] | null
          json_full: JsonObject
          model_used: string | null
          processing_time_ms: number | null
          created_at: string
        }
        Insert: {
          id?: string
          encounter_id: string
          summary?: string | null
          key_risks?: string[] | null
          differential_diagnosis?: string[] | null
          recommended_next_steps?: string[] | null
          safety_flags?: string[] | null
          json_full?: JsonObject
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          encounter_id?: string
          summary?: string | null
          key_risks?: string[] | null
          differential_diagnosis?: string[] | null
          recommended_next_steps?: string[] | null
          safety_flags?: string[] | null
          json_full?: JsonObject
          model_used?: string | null
          processing_time_ms?: number | null
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          encounter_id: string | null
          title: string
          message: string
          type: string
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          encounter_id?: string | null
          title: string
          message: string
          type?: string
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          encounter_id?: string | null
          title?: string
          message?: string
          type?: string
          read_at?: string | null
          created_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          table_name: string | null
          record_id: string | null
          old_values: JsonObject | null
          new_values: JsonObject | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          table_name?: string | null
          record_id?: string | null
          old_values?: JsonObject | null
          new_values?: JsonObject | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          table_name?: string | null
          record_id?: string | null
          old_values?: JsonObject | null
          new_values?: JsonObject | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
    }
  }
}

// Type aliases for easier use
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Patient = Database['public']['Tables']['patients']['Row']
export type Encounter = Database['public']['Tables']['encounters']['Row']
export type Transcript = Database['public']['Tables']['transcripts']['Row']
export type StructuredNote = Database['public']['Tables']['structured_notes']['Row']
export type Analysis = Database['public']['Tables']['analyses']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']
export type AuditLog = Database['public']['Tables']['audit_logs']['Row']

// Mobile-specific types
export type OfflineAction = {
  id: string
  type: 'CREATE' | 'UPDATE' | 'DELETE'
  table: string
  data: any
  timestamp: number
  synced: boolean
}

export type AudioRecording = {
  uri: string
  duration: number
  size: number
  format: string
}

export type ProcessingStatus = {
  encounterId: string
  status: 'uploading' | 'transcribing' | 'analyzing' | 'completed' | 'error'
  progress: number
  message: string
}
