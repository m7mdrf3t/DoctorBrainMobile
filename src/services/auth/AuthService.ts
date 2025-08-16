import { supabase, getUserProfile, createUserProfile, updateUserProfile } from '../api/supabase'
import { Profile, ApiError } from '../../types'
import * as LocalAuthentication from 'expo-local-authentication'
import * as SecureStore from 'expo-secure-store'
import { sentryService } from '../monitoring/SentryService'

export interface SignUpData {
  email: string
  password: string
  fullName: string
  role: 'doctor' | 'manager'
  phone?: string
}

export interface SignInData {
  email: string
  password: string
}

export interface AuthState {
  user: any | null
  profile: Profile | null
  session: any | null
  loading: boolean
  isAuthenticated: boolean
}

class AuthService {
  private currentUser: any | null = null
  private currentProfile: Profile | null = null
  private currentSession: any | null = null
  private authStateListeners: ((state: AuthState) => void)[] = []

  constructor() {
    this.initializeAuth()
  }

  private async initializeAuth() {
    try {
      // Monitor auth initialization
      sentryService.monitorUserAction('auth_initialization_started')
      
      // Get initial session
      const { data: { session } } = await supabase.auth.getSession()
      this.currentSession = session
      this.currentUser = session?.user || null

      if (this.currentUser) {
        this.currentProfile = await getUserProfile(this.currentUser.id)
        sentryService.monitorAuthEvent('auto_login', true)
      }

      this.notifyListeners()
      sentryService.monitorUserAction('auth_initialization_completed')

      // Listen for auth changes
      supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('Auth state change:', event, session?.user?.id)
        
        // Monitor auth state changes
        sentryService.monitorAuthEvent(event as any, !!session)
        
        this.currentSession = session
        this.currentUser = session?.user || null

        if (this.currentUser) {
          this.currentProfile = await getUserProfile(this.currentUser.id)
        } else {
          this.currentProfile = null
        }

        this.notifyListeners()
      })
    } catch (error) {
      console.error('Error initializing auth:', error)
      sentryService.captureError(error as Error, {
        tags: { component: 'AuthService', method: 'initializeAuth' },
        extra: { error }
      })
    }
  }

  private notifyListeners() {
    const state: AuthState = {
      user: this.currentUser,
      profile: this.currentProfile,
      session: this.currentSession,
      loading: false,
      isAuthenticated: !!this.currentUser,
    }

    this.authStateListeners.forEach(listener => listener(state))
  }

  // Subscribe to auth state changes
  subscribe(listener: (state: AuthState) => void) {
    this.authStateListeners.push(listener)
    
    // Return current state immediately
    const currentState: AuthState = {
      user: this.currentUser,
      profile: this.currentProfile,
      session: this.currentSession,
      loading: false,
      isAuthenticated: !!this.currentUser,
    }
    listener(currentState)

    // Return unsubscribe function
    return () => {
      const index = this.authStateListeners.indexOf(listener)
      if (index > -1) {
        this.authStateListeners.splice(index, 1)
      }
    }
  }

  // Sign up new user
  async signUp(data: SignUpData): Promise<{ error: ApiError | null }> {
    const startTime = Date.now()
    
    try {
      console.log('Starting signup process:', { email: data.email, fullName: data.fullName, role: data.role })
      sentryService.monitorUserAction('signup_attempted', { email: data.email, role: data.role })

      // Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            phone: data.phone,
            role: data.role,
          },
        },
      })

      if (authError) {
        console.error('Auth signup error:', authError)
        sentryService.monitorAuthEvent('signup', false, authError.message)
        
        // If the error is about database issues, try without user metadata
        if (authError.message.includes('Database error')) {
          console.log('Trying without user metadata...')
          const { data: retryData, error: retryError } = await supabase.auth.signUp({
            email: data.email,
            password: data.password,
          })
          
          if (retryError) {
            console.error('Retry also failed:', retryError)
            sentryService.monitorAuthEvent('signup', false, retryError.message)
            return { error: retryError }
          }
          
          if (retryData.user) {
            console.log('User created without metadata, creating profile manually...')
            
            // Create profile manually
            const { error: profileError } = await supabase
              .from('profiles')
              .insert({
                user_id: retryData.user.id,
                email: data.email,
                full_name: data.fullName,
                phone: data.phone,
                role: data.role,
              })

            if (profileError) {
              console.error('Manual profile creation failed:', profileError)
              sentryService.captureError(profileError as Error, {
                tags: { component: 'AuthService', method: 'signUp', step: 'manual_profile_creation' },
                extra: { userData: data }
              })
              return { error: profileError }
            }
            
            console.log('Manual profile creation successful')
            sentryService.monitorAuthEvent('signup', true)
            return { error: null }
          }
        }
        
        return { error: authError }
      }

      if (authData.user) {
        console.log('User created successfully:', authData.user.id)
        
        // Wait a moment for the trigger to process
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Try to fetch the profile to verify it was created
        const profile = await getUserProfile(authData.user.id)

        if (!profile) {
          console.log('Profile not found, attempting manual creation...')
          
          // Fallback: Try to create profile manually if trigger failed
          const { error: manualProfileError } = await supabase
            .from('profiles')
            .insert({
              user_id: authData.user.id,
              email: data.email,
              full_name: data.fullName,
              phone: data.phone,
              role: data.role,
            })

          if (manualProfileError) {
            console.error('Manual profile creation failed:', manualProfileError)
            sentryService.captureError(manualProfileError as Error, {
              tags: { component: 'AuthService', method: 'signUp', step: 'fallback_profile_creation' },
              extra: { userData: data }
            })
            return { error: manualProfileError }
          } else {
            console.log('Manual profile creation successful')
          }
        } else {
          console.log('Profile created successfully:', profile)
        }
      }

      sentryService.monitorAuthEvent('signup', true)
      return { error: null }
    } catch (error) {
      console.error('Unexpected signup error:', error)
      sentryService.captureError(error as Error, {
        tags: { component: 'AuthService', method: 'signUp' },
        extra: { userData: data, duration: Date.now() - startTime }
      })
      return { error: error instanceof Error ? error : new Error('Unknown error') }
    }
  }

  // Sign in user
  async signIn(data: SignInData): Promise<{ error: ApiError | null }> {
    const startTime = Date.now()
    
    try {
      console.log('Starting signin process:', { email: data.email })
      sentryService.monitorUserAction('signin_attempted', { email: data.email })

      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      console.log('Signin response:', { hasData: !!authData, hasUser: !!authData?.user, hasSession: !!authData?.session, error })

      if (error) {
        console.error('Signin error:', error)
        sentryService.monitorAuthEvent('login', false, error.message)
        return { error }
      }

      if (authData?.user) {
        console.log('User signed in successfully:', authData.user.id)
        sentryService.monitorAuthEvent('login', true)
        // The auth state change listener will handle the rest
      }

      return { error: null }
    } catch (error) {
      console.error('Unexpected signin error:', error)
      sentryService.captureError(error as Error, {
        tags: { component: 'AuthService', method: 'signIn' },
        extra: { userData: data, duration: Date.now() - startTime }
      })
      return { error: error instanceof Error ? error : new Error('Unknown error') }
    }
  }

  // Sign out user
  async signOut(): Promise<void> {
    try {
      console.log('Starting signout process...')
      sentryService.monitorUserAction('signout_attempted')
      
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('Signout error:', error)
        sentryService.monitorAuthEvent('logout', false, error.message)
        throw error
      }
      
      console.log('Signout successful')
      sentryService.monitorAuthEvent('logout', true)
      
      // Clear local state
      this.currentUser = null
      this.currentProfile = null
      this.currentSession = null
      this.notifyListeners()
      
    } catch (error) {
      console.error('Unexpected signOut error:', error)
      sentryService.captureError(error as Error, {
        tags: { component: 'AuthService', method: 'signOut' }
      })
      // Even if there's an error, clear the state
      this.currentUser = null
      this.currentProfile = null
      this.currentSession = null
      this.notifyListeners()
      throw error
    }
  }

  // Update user profile
  async updateProfile(updates: Partial<Profile>): Promise<{ error: ApiError | null }> {
    if (!this.currentUser) {
      return { error: new Error('No user logged in') }
    }

    try {
      sentryService.monitorUserAction('profile_update_attempted', { fields: Object.keys(updates) })
      
      const updatedProfile = await updateUserProfile(this.currentUser.id, updates)
      this.currentProfile = updatedProfile
      this.notifyListeners()
      
      sentryService.monitorUserAction('profile_update_successful')
      return { error: null }
    } catch (error) {
      console.error('Error updating profile:', error)
      sentryService.captureError(error as Error, {
        tags: { component: 'AuthService', method: 'updateProfile' },
        extra: { updates }
      })
      return { error: error instanceof Error ? error : new Error('Unknown error') }
    }
  }

  // Get current auth state
  getCurrentState(): AuthState {
    return {
      user: this.currentUser,
      profile: this.currentProfile,
      session: this.currentSession,
      loading: false,
      isAuthenticated: !!this.currentUser,
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.currentUser
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser
  }

  // Get current profile
  getCurrentProfile() {
    return this.currentProfile
  }

  // Get access token
  getAccessToken(): string | null {
    return this.currentSession?.access_token || null
  }

  // Biometric authentication
  async authenticateWithBiometrics(): Promise<boolean> {
    try {
      sentryService.monitorUserAction('biometric_auth_attempted')
      
      const hasHardware = await LocalAuthentication.hasHardwareAsync()
      if (!hasHardware) {
        console.log('No biometric hardware available')
        sentryService.monitorUserAction('biometric_auth_failed', { reason: 'no_hardware' })
        return false
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync()
      if (!isEnrolled) {
        console.log('No biometrics enrolled')
        sentryService.monitorUserAction('biometric_auth_failed', { reason: 'not_enrolled' })
        return false
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to access DoctorBrain',
        fallbackLabel: 'Use passcode',
      })

      if (result.success) {
        sentryService.monitorUserAction('biometric_auth_successful')
      } else {
        sentryService.monitorUserAction('biometric_auth_failed', { reason: 'authentication_failed' })
      }

      return result.success
    } catch (error) {
      console.error('Biometric authentication error:', error)
      sentryService.captureError(error as Error, {
        tags: { component: 'AuthService', method: 'authenticateWithBiometrics' }
      })
      return false
    }
  }

  // Store biometric preference
  async setBiometricEnabled(enabled: boolean): Promise<void> {
    try {
      await SecureStore.setItemAsync('biometric_enabled', enabled.toString())
      sentryService.monitorUserAction('biometric_setting_changed', { enabled })
    } catch (error) {
      sentryService.captureError(error as Error, {
        tags: { component: 'AuthService', method: 'setBiometricEnabled' }
      })
    }
  }

  // Get biometric preference
  async getBiometricEnabled(): Promise<boolean> {
    try {
      const enabled = await SecureStore.getItemAsync('biometric_enabled')
      return enabled === 'true'
    } catch (error) {
      sentryService.captureError(error as Error, {
        tags: { component: 'AuthService', method: 'getBiometricEnabled' }
      })
      return false
    }
  }
}

// Export singleton instance
export const authService = new AuthService()
