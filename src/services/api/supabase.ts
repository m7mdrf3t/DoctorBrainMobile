import { createClient } from '@supabase/supabase-js'
import { Database } from '../../types'
import { CONFIG } from '../../constants/config'
import * as SecureStore from 'expo-secure-store'

// Custom storage implementation for React Native
const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    return SecureStore.getItemAsync(key)
  },
  setItem: (key: string, value: string) => {
    return SecureStore.setItemAsync(key, value)
  },
  removeItem: (key: string) => {
    return SecureStore.deleteItemAsync(key)
  },
}

// Debug function to test Supabase connection
export const testSupabaseConnection = async () => {
  console.log('🔍 Testing Supabase connection...')
  console.log('URL:', CONFIG.SUPABASE_URL)
  console.log('Key length:', CONFIG.SUPABASE_ANON_KEY?.length || 0)
  
  try {
    // Test basic connectivity
    const response = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/`, {
      method: 'GET',
      headers: {
        'apikey': CONFIG.SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${CONFIG.SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
    })
    
    console.log('📡 Connection test response:', response.status, response.statusText)
    
    if (response.ok) {
      console.log('✅ Supabase connection successful')
      return true
    } else {
      console.log('❌ Supabase connection failed:', response.status)
      return false
    }
  } catch (error) {
    console.error('❌ Network error:', error)
    return false
  }
}

// Create Supabase client with enhanced debugging
export const supabase = createClient<Database>(
  CONFIG.SUPABASE_URL,
  CONFIG.SUPABASE_ANON_KEY,
  {
    auth: {
      storage: ExpoSecureStoreAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        'X-Client-Info': 'doctorbrain-mobile',
        'X-Client-Version': '1.0.0',
      },
    },
    db: {
      schema: 'public',
    },
  }
)

// Enhanced signup function with debugging
export const debugSignUp = async (email: string, password: string) => {
  console.log('🔍 Attempting signup with:', { email, passwordLength: password.length })
  
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    
    console.log('📡 Signup response:', { data, error })
    
    if (error) {
      console.error('❌ Signup error:', error)
      return { error }
    }
    
    console.log('✅ Signup successful:', data)
    return { data }
  } catch (error) {
    console.error('❌ Signup exception:', error)
    return { error }
  }
}

// Helper function to get user session
export const getSession = async () => {
  const { data: { session }, error } = await supabase.auth.getSession()
  if (error) {
    console.error('Error getting session:', error)
    return null
  }
  return session
}

// Helper function to get current user
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error) {
    console.error('Error getting user:', error)
    return null
  }
  return user
}

// Helper function to sign out
export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) {
    console.error('Error signing out:', error)
    throw error
  }
}

// Helper function to refresh session
export const refreshSession = async () => {
  const { data: { session }, error } = await supabase.auth.refreshSession()
  if (error) {
    console.error('Error refreshing session:', error)
    throw error
  }
  return session
}

// Helper function to get access token
export const getAccessToken = async () => {
  const session = await getSession()
  return session?.access_token || null
}

// Helper function to check if user is authenticated
export const isAuthenticated = async () => {
  const user = await getCurrentUser()
  return !!user
}

// Helper function to get user profile
export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error) {
    console.error('Error getting user profile:', error)
    return null
  }

  return data
}

// Helper function to update user profile
export const updateUserProfile = async (userId: string, updates: any) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating user profile:', error)
    throw error
  }

  return data
}

// Helper function to create user profile
export const createUserProfile = async (profile: any) => {
  const { data, error } = await supabase
    .from('profiles')
    .insert(profile)
    .select()
    .single()

  if (error) {
    console.error('Error creating user profile:', error)
    throw error
  }

  return data
}

// Export types for convenience
export type { Database }
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Patient = Database['public']['Tables']['patients']['Row']
export type Encounter = Database['public']['Tables']['encounters']['Row']
export type Transcript = Database['public']['Tables']['transcripts']['Row']
export type StructuredNote = Database['public']['Tables']['structured_notes']['Row']
export type Analysis = Database['public']['Tables']['analyses']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']
export type AuditLog = Database['public']['Tables']['audit_logs']['Row']
