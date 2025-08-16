import * as Sentry from '@sentry/react-native'
import { CONFIG, ENV } from '../../constants/config'

class SentryService {
  private isInitialized = false
  private isCompatible = true

  constructor() {
    // Check Node.js version compatibility
    if (typeof process !== 'undefined' && process.version) {
      const nodeVersion = process.version
      const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0])
      const minorVersion = parseInt(nodeVersion.slice(1).split('.')[1])
      
      if (majorVersion < 18 || (majorVersion === 18 && minorVersion < 20)) {
        console.warn(`⚠️ Sentry: Node.js version ${nodeVersion} is below recommended version 18.20.0. Some features may not work optimally.`)
        this.isCompatible = false
      }
    }
  }

  init() {
    if (this.isInitialized) {
      console.log('Sentry already initialized')
      return
    }

    try {
      if (!CONFIG.MONITORING.SENTRY_ENABLED) {
        console.log('Sentry monitoring is disabled')
        return
      }

      Sentry.init({
        dsn: CONFIG.SENTRY_DSN,
        environment: ENV.IS_PRODUCTION ? 'production' : 'development',
        debug: ENV.IS_DEVELOPMENT,
        
        // Performance monitoring
        tracesSampleRate: ENV.IS_PRODUCTION ? 0.1 : 1.0,
        profilesSampleRate: ENV.IS_PRODUCTION ? 0.1 : 1.0,
        
        // Session tracking
        autoSessionTracking: CONFIG.MONITORING.SESSION_TRACKING,
        
        // Breadcrumbs
        beforeBreadcrumb(breadcrumb) {
          if (!CONFIG.MONITORING.BREADCRUMBS_ENABLED) {
            return null
          }
          return breadcrumb
        },
        
        // Integrations
        integrations: [
          new Sentry.ReactNativeTracing({
            routingInstrumentation: Sentry.routingInstrumentation,
            tracingOrigins: ['localhost', 'your-api-domain.com'],
          }),
        ],
        
        // Hooks
        beforeSend(event) {
          // Filter out development errors in production
          if (ENV.IS_PRODUCTION && event.exception) {
            const exception = event.exception.values?.[0]
            if (exception?.value?.includes('test error')) {
              return null
            }
          }
          return event
        },
        
        // Enable/disable features based on compatibility
        enableAutoSessionTracking: this.isCompatible,
        enableTracing: this.isCompatible,
      })

      this.isInitialized = true
      console.log('✅ Sentry initialized successfully')
      
      // Add initial context
      this.setContext('app', {
        name: CONFIG.APP_NAME,
        version: CONFIG.APP_VERSION,
        environment: ENV.IS_PRODUCTION ? 'production' : 'development',
        nodeVersion: typeof process !== 'undefined' ? process.version : 'unknown',
        compatibility: this.isCompatible ? 'full' : 'limited',
      })
      
    } catch (error) {
      console.error('❌ Failed to initialize Sentry:', error)
      this.isInitialized = false
    }
  }

  setUser(user: { id: string; email?: string; role?: string; name?: string }) {
    if (!this.isInitialized) return
    
    try {
      Sentry.setUser({
        id: user.id,
        email: user.email,
        username: user.name,
        ip_address: '{{auto}}',
      })
      
      this.setTag('user_role', user.role || 'unknown')
      console.log('✅ Sentry user context set')
    } catch (error) {
      console.error('❌ Failed to set Sentry user:', error)
    }
  }

  clearUser() {
    if (!this.isInitialized) return
    
    try {
      Sentry.setUser(null)
      console.log('✅ Sentry user context cleared')
    } catch (error) {
      console.error('❌ Failed to clear Sentry user:', error)
    }
  }

  captureError(error: Error, context?: Record<string, any>) {
    if (!this.isInitialized) {
      console.error('Sentry not initialized, logging error:', error)
      return
    }
    
    try {
      Sentry.captureException(error, {
        tags: context?.tags || {},
        extra: context?.extra || {},
        level: context?.level || 'error',
      })
      console.log('✅ Error captured in Sentry')
    } catch (sentryError) {
      console.error('❌ Failed to capture error in Sentry:', sentryError)
      console.error('Original error:', error)
    }
  }

  captureMessage(message: string, level: Sentry.SeverityLevel = 'info', context?: Record<string, any>) {
    if (!this.isInitialized) {
      console.log(`Sentry not initialized, logging message: ${message}`)
      return
    }
    
    try {
      Sentry.captureMessage(message, {
        level,
        tags: context?.tags || {},
        extra: context?.extra || {},
      })
      console.log(`✅ Message captured in Sentry: ${message}`)
    } catch (error) {
      console.error('❌ Failed to capture message in Sentry:', error)
      console.log(`Original message: ${message}`)
    }
  }

  addBreadcrumb(breadcrumb: Sentry.Breadcrumb) {
    if (!this.isInitialized || !CONFIG.MONITORING.BREADCRUMBS_ENABLED) return
    
    try {
      Sentry.addBreadcrumb(breadcrumb)
    } catch (error) {
      console.error('❌ Failed to add breadcrumb:', error)
    }
  }

  setContext(name: string, context: Record<string, any>) {
    if (!this.isInitialized) return
    
    try {
      Sentry.setContext(name, context)
    } catch (error) {
      console.error('❌ Failed to set context:', error)
    }
  }

  setTag(key: string, value: string) {
    if (!this.isInitialized) return
    
    try {
      Sentry.setTag(key, value)
    } catch (error) {
      console.error('❌ Failed to set tag:', error)
    }
  }

  startTransaction(name: string, operation: string) {
    if (!this.isInitialized || !this.isCompatible) return null
    
    try {
      return Sentry.startTransaction({
        name,
        op: operation,
      })
    } catch (error) {
      console.error('❌ Failed to start transaction:', error)
      return null
    }
  }

  monitorApiCall(url: string, method: string, duration: number, status: number) {
    if (!this.isInitialized) return
    
    try {
      const transaction = this.startTransaction(`${method} ${url}`, 'http')
      if (transaction) {
        transaction.setTag('http.method', method)
        transaction.setTag('http.url', url)
        transaction.setTag('http.status_code', status.toString())
        transaction.setData('duration', duration)
        transaction.finish()
      }
      
      // Add breadcrumb for API calls
      this.addBreadcrumb({
        category: 'http',
        type: 'http',
        data: {
          url,
          method,
          status_code: status,
          duration,
        },
        level: status >= 400 ? 'error' : 'info',
      })
    } catch (error) {
      console.error('❌ Failed to monitor API call:', error)
    }
  }

  monitorUserAction(action: string, details?: Record<string, any>) {
    if (!this.isInitialized) return
    
    try {
      this.addBreadcrumb({
        category: 'user',
        message: `User action: ${action}`,
        data: details || {},
        level: 'info',
      })
      
      // Track as custom event for analytics
      Sentry.captureMessage(`User Action: ${action}`, 'info', {
        tags: { action_type: 'user_action' },
        extra: details || {},
      })
    } catch (error) {
      console.error('❌ Failed to monitor user action:', error)
    }
  }

  monitorNavigation(from: string, to: string) {
    if (!this.isInitialized) return
    
    try {
      this.addBreadcrumb({
        category: 'navigation',
        message: `Navigation: ${from} → ${to}`,
        data: { from, to },
        level: 'info',
      })
    } catch (error) {
      console.error('❌ Failed to monitor navigation:', error)
    }
  }

  monitorAuthEvent(event: 'login' | 'logout' | 'signup', success: boolean, error?: string) {
    if (!this.isInitialized) return
    
    try {
      this.addBreadcrumb({
        category: 'auth',
        message: `Auth ${event}: ${success ? 'success' : 'failed'}`,
        data: { event, success, error },
        level: success ? 'info' : 'error',
      })
      
      // Track as custom event
      Sentry.captureMessage(`Auth Event: ${event}`, success ? 'info' : 'error', {
        tags: { 
          auth_event: event,
          auth_success: success.toString(),
        },
        extra: { error },
      })
    } catch (error) {
      console.error('❌ Failed to monitor auth event:', error)
    }
  }

  testIntegration() {
    if (!this.isInitialized) {
      console.log('❌ Sentry not initialized')
      return
    }
    
    try {
      // Test basic functionality
      this.captureMessage('Sentry integration test', 'info', {
        tags: { test: 'integration' },
        extra: { 
          timestamp: new Date().toISOString(),
          compatibility: this.isCompatible ? 'full' : 'limited',
        },
      })
      
      console.log('✅ Sentry integration test completed')
    } catch (error) {
      console.error('❌ Sentry integration test failed:', error)
    }
  }

  getSentry() {
    return Sentry
  }

  getStatus() {
    return {
      initialized: this.isInitialized,
      compatible: this.isCompatible,
      enabled: CONFIG.MONITORING.SENTRY_ENABLED,
    }
  }
}

// Export singleton instance
export const sentryService = new SentryService()
