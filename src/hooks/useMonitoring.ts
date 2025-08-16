import { useCallback } from 'react'
import { sentryService } from '../services/monitoring/SentryService'

export interface UseMonitoringReturn {
  // Error tracking
  captureError: (error: Error, context?: Record<string, any>) => void
  captureMessage: (message: string, level?: 'info' | 'warning' | 'error', context?: Record<string, any>) => void
  
  // User actions
  trackUserAction: (action: string, details?: Record<string, any>) => void
  trackNavigation: (from: string, to: string) => void
  trackAuthEvent: (event: 'login' | 'logout' | 'signup', success: boolean, error?: string) => void
  
  // Performance monitoring
  startTransaction: (name: string, operation: string) => any
  monitorApiCall: (url: string, method: string, duration: number, status: number) => void
  
  // Context and tags
  setContext: (name: string, context: Record<string, any>) => void
  setTag: (key: string, value: string) => void
  
  // Testing
  testIntegration: () => void
}

export function useMonitoring(): UseMonitoringReturn {
  const captureError = useCallback((error: Error, context?: Record<string, any>) => {
    sentryService.captureError(error, context)
  }, [])

  const captureMessage = useCallback((message: string, level: 'info' | 'warning' | 'error' = 'info', context?: Record<string, any>) => {
    sentryService.captureMessage(message, level, context)
  }, [])

  const trackUserAction = useCallback((action: string, details?: Record<string, any>) => {
    sentryService.monitorUserAction(action, details)
  }, [])

  const trackNavigation = useCallback((from: string, to: string) => {
    sentryService.monitorNavigation(from, to)
  }, [])

  const trackAuthEvent = useCallback((event: 'login' | 'logout' | 'signup', success: boolean, error?: string) => {
    sentryService.monitorAuthEvent(event, success, error)
  }, [])

  const startTransaction = useCallback((name: string, operation: string) => {
    return sentryService.startTransaction(name, operation)
  }, [])

  const monitorApiCall = useCallback((url: string, method: string, duration: number, status: number) => {
    sentryService.monitorApiCall(url, method, duration, status)
  }, [])

  const setContext = useCallback((name: string, context: Record<string, any>) => {
    sentryService.setContext(name, context)
  }, [])

  const setTag = useCallback((key: string, value: string) => {
    sentryService.setTag(key, value)
  }, [])

  const testIntegration = useCallback(() => {
    sentryService.testIntegration()
  }, [])

  return {
    captureError,
    captureMessage,
    trackUserAction,
    trackNavigation,
    trackAuthEvent,
    startTransaction,
    monitorApiCall,
    setContext,
    setTag,
    testIntegration,
  }
}
