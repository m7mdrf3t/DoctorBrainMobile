# DoctorBrain Mobile - Monitoring & Error Tracking

This document describes the comprehensive monitoring and error tracking system implemented in the DoctorBrain mobile app using **Sentry**.

## 🎯 Overview

The monitoring system provides:
- **Real-time error tracking** and crash reporting
- **Performance monitoring** for API calls and user interactions
- **User behavior analytics** and session tracking
- **Custom event tracking** for business metrics
- **Automatic breadcrumbs** for debugging

## 🛠️ Setup Instructions

### 1. Create Sentry Account

1. Go to [sentry.io](https://sentry.io) and create an account
2. Create a new organization (if needed)
3. Create a new project for "DoctorBrain Mobile"
4. Get your **DSN** (Data Source Name) from the project settings

### 2. Configure Environment Variables

Add your Sentry DSN to your `.env` file:

```env
EXPO_PUBLIC_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
```

### 3. Update Configuration

Update `src/constants/config.ts` with your Sentry project details:

```typescript
SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN || 'your-sentry-dsn-here',
```

### 4. Update sentry.properties

Update `sentry.properties` with your project details:

```properties
defaults.org=your-org-name
defaults.project=doctorbrain-mobile
auth.token=your-sentry-auth-token
```

## 📊 Features

### Error Tracking

```typescript
import { useMonitoring } from '../hooks/useMonitoring'

const { captureError, captureMessage } = useMonitoring()

// Capture errors
try {
  // Your code
} catch (error) {
  captureError(error, {
    tags: { component: 'MyComponent', action: 'fetchData' },
    extra: { userId: user.id, data: someData }
  })
}

// Capture messages
captureMessage('User completed onboarding', 'info', {
  tags: { feature: 'onboarding' }
})
```

### User Action Tracking

```typescript
const { trackUserAction } = useMonitoring()

// Track user actions
trackUserAction('button_clicked', { 
  button: 'add_patient', 
  screen: 'patient_list' 
})

trackUserAction('form_submitted', { 
  form: 'patient_form', 
  fields: ['name', 'email', 'phone'] 
})
```

### Navigation Tracking

```typescript
const { trackNavigation } = useMonitoring()

// Track navigation
trackNavigation('PatientList', 'PatientDetail')
```

### Performance Monitoring

```typescript
const { startTransaction, monitorApiCall } = useMonitoring()

// Monitor API calls
const startTime = Date.now()
const response = await fetch('/api/patients')
const duration = Date.now() - startTime

monitorApiCall('/api/patients', 'GET', duration, response.status)

// Custom transactions
const transaction = startTransaction('LoadPatientData', 'db')
// ... your code
transaction?.finish()
```

### Authentication Events

```typescript
const { trackAuthEvent } = useMonitoring()

// Track auth events
trackAuthEvent('login', true)
trackAuthEvent('signup', false, 'Email already exists')
```

## 🔧 Configuration Options

### Environment-Specific Settings

```typescript
// Development
tracesSampleRate: 1.0,        // Track all transactions
profilesSampleRate: 1.0,      // Profile all sessions
debug: true,                  // Enable debug mode

// Production
tracesSampleRate: 0.1,        // Track 10% of transactions
profilesSampleRate: 0.1,      // Profile 10% of sessions
debug: false,                 // Disable debug mode
```

### Sampling Rates

```typescript
// Error sampling
sampleRate: 1.0,              // Capture all errors

// Session tracking
autoSessionTracking: true,    // Enable session tracking

// Breadcrumbs
maxBreadcrumbs: 50,           // Maximum breadcrumbs per session
```

## 📱 Error Boundary

The app includes a comprehensive error boundary that:

- **Catches React errors** and prevents app crashes
- **Reports errors to Sentry** automatically
- **Shows user-friendly error messages**
- **Provides retry functionality**
- **Includes debug information** in development

```typescript
<ErrorBoundary>
  <YourApp />
</ErrorBoundary>
```

## 🎯 Best Practices

### 1. Error Context

Always provide context when capturing errors:

```typescript
captureError(error, {
  tags: {
    component: 'AuthService',
    method: 'signIn',
    userType: 'doctor'
  },
  extra: {
    userId: user.id,
    email: user.email,
    timestamp: new Date().toISOString()
  }
})
```

### 2. User Actions

Track meaningful user actions:

```typescript
// Good
trackUserAction('patient_created', { patientId: patient.id })

// Better
trackUserAction('patient_created', { 
  patientId: patient.id,
  source: 'mobile_app',
  doctorId: currentDoctor.id,
  hasInsurance: !!patient.insurance
})
```

### 3. Performance Monitoring

Monitor critical user journeys:

```typescript
const transaction = startTransaction('CompletePatientOnboarding', 'user')
// ... onboarding steps
transaction?.finish()
```

### 4. Sensitive Data

Never log sensitive information:

```typescript
// ❌ Bad
captureMessage(`User ${email} with password ${password} logged in`)

// ✅ Good
captureMessage(`User ${email} logged in successfully`)
```

## 📊 Dashboard Setup

### 1. Error Alerts

Set up alerts for:
- **High error rates** (>5% in 5 minutes)
- **Critical errors** (authentication failures)
- **Performance issues** (API calls >5 seconds)

### 2. Performance Dashboards

Create dashboards for:
- **API response times**
- **User session duration**
- **Feature adoption rates**
- **Error trends**

### 3. User Journey Tracking

Track key user flows:
- **Onboarding completion**
- **Patient creation**
- **Encounter recording**
- **Report generation**

## 🚨 Alerting

### Critical Alerts

```typescript
// Authentication failures
captureMessage('Multiple auth failures detected', 'error', {
  tags: { alert: 'critical', type: 'auth_failure' }
})

// API outages
captureMessage('API endpoint /patients returning 500 errors', 'error', {
  tags: { alert: 'critical', type: 'api_outage' }
})
```

### Warning Alerts

```typescript
// Performance degradation
captureMessage('API response times increasing', 'warning', {
  tags: { alert: 'warning', type: 'performance' }
})
```

## 🔍 Debugging

### Development Mode

In development, Sentry provides:
- **Detailed error information**
- **Stack traces**
- **Breadcrumb trails**
- **Performance data**

### Production Mode

In production, Sentry provides:
- **Aggregated error reports**
- **Performance metrics**
- **User impact analysis**
- **Release tracking**

## 📈 Metrics to Track

### Business Metrics
- **User registration rate**
- **Patient creation rate**
- **Encounter completion rate**
- **Feature adoption rate**

### Technical Metrics
- **App crash rate**
- **API response times**
- **Error frequency**
- **Session duration**

### User Experience Metrics
- **Time to complete tasks**
- **Error recovery rate**
- **Feature usage patterns**
- **Navigation patterns**

## 🛡️ Security

### Data Privacy
- **No sensitive data** is sent to Sentry
- **User IDs are hashed** when possible
- **Personal information is filtered** out
- **HIPAA compliance** considerations

### Access Control
- **Team-based access** to Sentry dashboard
- **Role-based permissions** for different team members
- **Audit logging** for all access

## 🔄 Integration with CI/CD

### Release Tracking

```bash
# Tag releases in Sentry
sentry-cli releases new v1.0.0
sentry-cli releases set-commits v1.0.0 --auto
sentry-cli releases finalize v1.0.0
```

### Source Maps

```bash
# Upload source maps for better error tracking
sentry-cli releases files v1.0.0 upload-sourcemaps ./dist
```

## 📞 Support

For monitoring-related issues:
1. Check Sentry dashboard for error details
2. Review this documentation
3. Contact the development team
4. Check Sentry documentation at [docs.sentry.io](https://docs.sentry.io)

## 🎉 Benefits

With this monitoring system, you get:

- **Proactive error detection** before users report issues
- **Performance insights** to optimize user experience
- **User behavior analytics** to improve features
- **Release impact tracking** to measure success
- **Automated alerting** for critical issues
- **Comprehensive debugging** tools for developers

This monitoring setup ensures that the DoctorBrain mobile app provides a reliable, high-performance experience for medical professionals while maintaining the highest standards of data security and privacy.
