// App configuration constants
import { Platform } from 'react-native'

// Debug environment variables
console.log('🔍 Environment Variables Debug:')
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'NOT SET')
console.log('EXPO_PUBLIC_SUPABASE_URL:', process.env.EXPO_PUBLIC_SUPABASE_URL ? 'SET' : 'NOT SET')
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET')
console.log('EXPO_PUBLIC_SUPABASE_ANON_KEY:', process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET')

export const CONFIG = {
  // Supabase Configuration
  // TODO: Replace with your actual Supabase project URL and anon key
  // Get these from your Supabase project dashboard: https://supabase.com/dashboard
  SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://hybaljmvhrvajooejixz.supabase.co',
  SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5YmFsam12aHJ2YWpvb2VqaXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ3NzgwMjksImV4cCI6MjA3MDM1NDAyOX0.MJSf4BMA8nhkbemzZ-lQYkub6K2DJYTUO2wcqZGF2Lk',
  
  // API Configuration
  API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || process.env.EXPO_PUBLIC_API_BASE_URL || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5YmFsam12aHJ2YWpvb2VqaXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ3NzgwMjksImV4cCI6MjA3MDM1NDAyOX0.MJSf4BMA8nhkbemzZ-lQYkub6K2DJYTUO2wcqZGF2Lk',
  
  // Sentry Configuration
  SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN || 'https://37f21a4e6e42993debaa3d9c7c6cace8@o4509851192918016.ingest.us.sentry.io/4509851201961984',
  
  // App Configuration
  APP_NAME: 'DoctorBrain',
  APP_VERSION: '1.0.0',
  
  // Audio Configuration
  AUDIO: {
    QUALITY: 'high',
    SAMPLE_RATE: 44100,
    CHANNELS: 1,
    BITRATE: 128000,
    FORMAT: 'm4a',
    MAX_DURATION: 3600, // 1 hour in seconds
  },
  
  // Storage Configuration
  STORAGE: {
    BUCKET_NAME: 'audio',
    MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
    ALLOWED_FORMATS: ['m4a', 'wav', 'mp3'],
  },
  
  // Offline Configuration
  OFFLINE: {
    SYNC_INTERVAL: 30000, // 30 seconds
    MAX_QUEUE_SIZE: 100,
    RETRY_ATTEMPTS: 3,
  },
  
  // UI Configuration
  UI: {
    ANIMATION_DURATION: 300,
    DEBOUNCE_DELAY: 500,
    PULL_TO_REFRESH_DISTANCE: 80,
  },
  
  // Security Configuration
  SECURITY: {
    SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
    BIOMETRIC_REQUIRED: true,
    ENCRYPTION_ENABLED: true,
  },
  
  // Monitoring Configuration
  MONITORING: {
    SENTRY_ENABLED: true,
    PERFORMANCE_MONITORING: true,
    ERROR_TRACKING: true,
    SESSION_TRACKING: true,
    BREADCRUMBS_ENABLED: true,
  },
} as const

// Debug final config values
console.log('🔍 Final Config Values:')
console.log('SUPABASE_URL:', CONFIG.SUPABASE_URL)
console.log('SUPABASE_ANON_KEY length:', CONFIG.SUPABASE_ANON_KEY?.length || 0)

// Environment detection
export const ENV = {
  IS_DEVELOPMENT: __DEV__,
  IS_PRODUCTION: !__DEV__,
  IS_IOS: Platform.OS === 'ios',
  IS_ANDROID: Platform.OS === 'android',
} as const

// Feature flags
export const FEATURES = {
  OFFLINE_MODE: true,
  BIOMETRIC_AUTH: true,
  PUSH_NOTIFICATIONS: true,
  AUDIO_RECORDING: true,
  AI_PROCESSING: true,
  ANALYTICS: true,
  ERROR_MONITORING: true,
} as const
