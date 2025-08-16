import React from 'react'
import { View, ActivityIndicator, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { SEMANTIC_COLORS } from '../../constants/colors'
import { useMonitoring } from '../../hooks/useMonitoring'
import { testSupabaseConnection, debugSignUp } from '../../services/api/supabase'

const LoadingScreen = () => {
  const { testIntegration, captureMessage, trackUserAction, captureError } = useMonitoring()

  const handleTestMonitoring = () => {
    try {
      // Test Sentry integration
      testIntegration()
      
      // Test message capture
      captureMessage('Loading screen test message', 'info', {
        tags: { component: 'LoadingScreen', test: 'monitoring' }
      })
      
      // Test user action tracking
      trackUserAction('test_monitoring_clicked', {
        screen: 'LoadingScreen',
        timestamp: new Date().toISOString(),
        testType: 'comprehensive'
      })
      
      // Test error capture (simulated)
      const testError = new Error('This is a test error for Sentry monitoring')
      captureError(testError, {
        tags: { component: 'LoadingScreen', test: 'error_capture' },
        extra: { testData: 'This error was intentionally created for testing' }
      })
      
      Alert.alert(
        'Monitoring Test Complete',
        'Check your Sentry dashboard for the test events:\n\n' +
        '✅ Test message\n' +
        '✅ User action tracking\n' +
        '✅ Error capture\n' +
        '✅ Integration test',
        [{ text: 'OK' }]
      )
      
      console.log('✅ Comprehensive monitoring test completed - check Sentry dashboard')
    } catch (error) {
      console.error('❌ Monitoring test failed:', error)
      Alert.alert('Test Failed', 'There was an error testing the monitoring system.')
    }
  }

  const handleTestSupabaseConnection = async () => {
    try {
      console.log('🧪 Testing Supabase connection...')
      const isConnected = await testSupabaseConnection()
      
      if (isConnected) {
        Alert.alert(
          '✅ Supabase Connection Test',
          'Connection successful! The issue might be with authentication or database setup.',
          [{ text: 'OK' }]
        )
      } else {
        Alert.alert(
          '❌ Supabase Connection Test',
          'Connection failed. Check your credentials and network connection.',
          [{ text: 'OK' }]
        )
      }
    } catch (error) {
      console.error('❌ Supabase test failed:', error)
      Alert.alert('Test Failed', 'There was an error testing the Supabase connection.')
    }
  }

  const handleTestSignup = async () => {
    try {
      console.log('🧪 Testing signup...')
      const testEmail = `test-${Date.now()}@example.com`
      const testPassword = 'testpassword123'
      
      const result = await debugSignUp(testEmail, testPassword)
      
      if (result.error) {
        Alert.alert(
          '❌ Signup Test Failed',
          `Error: ${result.error.message}\n\nThis will help identify the specific issue.`,
          [{ text: 'OK' }]
        )
      } else {
        Alert.alert(
          '✅ Signup Test Successful',
          'The signup worked! The issue might be with the UI or form handling.',
          [{ text: 'OK' }]
        )
      }
    } catch (error) {
      console.error('❌ Signup test failed:', error)
      Alert.alert('Test Failed', 'There was an error testing the signup functionality.')
    }
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={SEMANTIC_COLORS.primary} />
      <Text style={styles.text}>Loading DoctorBrain...</Text>
      
      {__DEV__ && (
        <View style={styles.testButtonsContainer}>
          <TouchableOpacity style={styles.testButton} onPress={handleTestMonitoring}>
            <Text style={styles.testButtonText}>🧪 Test Sentry Monitoring</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.testButton} onPress={handleTestSupabaseConnection}>
            <Text style={styles.testButtonText}>🔗 Test Supabase Connection</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.testButton} onPress={handleTestSignup}>
            <Text style={styles.testButtonText}>👤 Test Signup</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
  },
  text: {
    marginTop: 16,
    fontSize: 16,
    color: SEMANTIC_COLORS.textSecondary,
    fontWeight: '500',
  },
  testButtonsContainer: {
    marginTop: 20,
    gap: 10,
  },
  testButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: SEMANTIC_COLORS.primary,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  testButtonText: {
    color: SEMANTIC_COLORS.textInverse,
    fontSize: 16,
    fontWeight: '600',
  },
})

export default LoadingScreen
