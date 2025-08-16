import { useState, useEffect } from 'react'
import { authService, AuthState, SignUpData, SignInData } from '../services/auth/AuthService'
import { Profile, ApiError } from '../types'

export interface UseAuthReturn {
  // State
  user: any | null
  profile: Profile | null
  session: any | null
  loading: boolean
  isAuthenticated: boolean
  
  // Actions
  signUp: (data: SignUpData) => Promise<{ error: ApiError | null }>
  signIn: (data: SignInData) => Promise<{ error: ApiError | null }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: ApiError | null }>
  
  // Utilities
  getAccessToken: () => string | null
  authenticateWithBiometrics: () => Promise<boolean>
  setBiometricEnabled: (enabled: boolean) => Promise<void>
  getBiometricEnabled: () => Promise<boolean>
}

export function useAuth(): UseAuthReturn {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    profile: null,
    session: null,
    loading: true,
    isAuthenticated: false,
  })

  useEffect(() => {
    // Subscribe to auth state changes
    const unsubscribe = authService.subscribe((state) => {
      setAuthState(state)
    })

    // Cleanup subscription on unmount
    return unsubscribe
  }, [])

  const signUp = async (data: SignUpData) => {
    return await authService.signUp(data)
  }

  const signIn = async (data: SignInData) => {
    return await authService.signIn(data)
  }

  const signOut = async () => {
    await authService.signOut()
  }

  const updateProfile = async (updates: Partial<Profile>) => {
    return await authService.updateProfile(updates)
  }

  const getAccessToken = () => {
    return authService.getAccessToken()
  }

  const authenticateWithBiometrics = async () => {
    return await authService.authenticateWithBiometrics()
  }

  const setBiometricEnabled = async (enabled: boolean) => {
    await authService.setBiometricEnabled(enabled)
  }

  const getBiometricEnabled = async () => {
    return await authService.getBiometricEnabled()
  }

  return {
    // State
    user: authState.user,
    profile: authState.profile,
    session: authState.session,
    loading: authState.loading,
    isAuthenticated: authState.isAuthenticated,
    
    // Actions
    signUp,
    signIn,
    signOut,
    updateProfile,
    
    // Utilities
    getAccessToken,
    authenticateWithBiometrics,
    setBiometricEnabled,
    getBiometricEnabled,
  }
}
