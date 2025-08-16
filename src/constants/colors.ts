// Color scheme for the DoctorBrain mobile app

export const COLORS = {
  // Primary colors
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  
  // Secondary colors
  secondary: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
  },
  
  // Neutral colors
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
  },
  
  // Status colors
  success: {
    light: '#d1fae5',
    main: '#10b981',
    dark: '#047857',
  },
  
  warning: {
    light: '#fef3c7',
    main: '#f59e0b',
    dark: '#d97706',
  },
  
  error: {
    light: '#fee2e2',
    main: '#ef4444',
    dark: '#dc2626',
  },
  
  info: {
    light: '#dbeafe',
    main: '#3b82f6',
    dark: '#1d4ed8',
  },
  
  // Background colors
  background: {
    primary: '#ffffff',
    secondary: '#f8fafc',
    tertiary: '#f1f5f9',
  },
  
  // Text colors
  text: {
    primary: '#1e293b',
    secondary: '#64748b',
    tertiary: '#94a3b8',
    disabled: '#cbd5e1',
    inverse: '#ffffff',
  },
  
  // Border colors
  border: {
    light: '#e2e8f0',
    main: '#cbd5e1',
    dark: '#94a3b8',
  },
  
  // Medical-specific colors
  medical: {
    emergency: '#dc2626',
    urgent: '#ea580c',
    routine: '#16a34a',
    completed: '#0891b2',
    pending: '#7c3aed',
  },
} as const

// Semantic color mapping
export const SEMANTIC_COLORS = {
  // Status colors
  success: COLORS.success.main,
  warning: COLORS.warning.main,
  error: COLORS.error.main,
  info: COLORS.info.main,
  
  // Text colors
  textPrimary: COLORS.text.primary,
  textSecondary: COLORS.text.secondary,
  textTertiary: COLORS.text.tertiary,
  textDisabled: COLORS.text.disabled,
  textInverse: COLORS.text.inverse,
  
  // Background colors
  backgroundPrimary: COLORS.background.primary,
  backgroundSecondary: COLORS.background.secondary,
  backgroundTertiary: COLORS.background.tertiary,
  
  // Border colors
  borderLight: COLORS.border.light,
  borderMain: COLORS.border.main,
  borderDark: COLORS.border.dark,
  
  // Medical status colors
  medicalEmergency: COLORS.medical.emergency,
  medicalUrgent: COLORS.medical.urgent,
  medicalRoutine: COLORS.medical.routine,
  medicalCompleted: COLORS.medical.completed,
  medicalPending: COLORS.medical.pending,
} as const
