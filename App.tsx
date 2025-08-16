import React, { useEffect } from 'react'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import AppNavigator from './src/navigation/AppNavigator'
import ErrorBoundary from './src/components/ui/ErrorBoundary'
import { sentryService } from './src/services/monitoring/SentryService'
import { useAuth } from './src/hooks/useAuth'

// Initialize Sentry
sentryService.init()

export default function App() {
  const { user, profile } = useAuth()

  // Set user context in Sentry when user changes
  useEffect(() => {
    if (user && profile) {
      sentryService.setUser({
        id: user.id,
        email: user.email || undefined,
        role: profile.role,
        name: profile.full_name,
      })
    } else {
      sentryService.clearUser()
    }
  }, [user, profile])

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <AppNavigator />
      </SafeAreaProvider>
    </ErrorBoundary>
  )
}
