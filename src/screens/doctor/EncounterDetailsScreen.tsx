import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native'
import { SEMANTIC_COLORS } from '../../constants/colors'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../services/api/supabase'
import { Encounter, Patient } from '../../types'

interface EncounterWithPatient extends Encounter {
  patients: Patient
}

const EncounterDetailsScreen = ({ navigation, route }: any) => {
  const { encounterId } = route.params
  const { profile } = useAuth()
  const [encounter, setEncounter] = useState<EncounterWithPatient | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchEncounterData = async () => {
    try {
      setLoading(true)

      const { data: encounterData } = await supabase
        .from('encounters')
        .select(`
          *,
          patients:patient_id (*)
        `)
        .eq('id', encounterId)
        .eq('doctor_id', profile?.id)
        .single()

      if (encounterData) {
        setEncounter(encounterData)
      }
    } catch (error) {
      console.error('Error fetching encounter data:', error)
      Alert.alert('Error', 'Failed to load encounter data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (encounterId && profile) {
      fetchEncounterData()
    }
  }, [encounterId, profile])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchEncounterData()
  }

  const handleProcessEncounter = async () => {
    if (encounter?.status === 'analyzed') {
      Alert.alert('Already Processed', 'This encounter has already been analyzed.')
      return
    }

    Alert.alert(
      'Process Encounter',
      'This will start the AI analysis process. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Process',
          onPress: async () => {
            try {
              // This would call your API route to process the encounter
              Alert.alert('Processing', 'Encounter processing started. You will be notified when complete.')
            } catch (error) {
              Alert.alert('Error', 'Failed to process encounter')
            }
          },
        },
      ]
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'analyzed':
        return SEMANTIC_COLORS.success
      case 'parsed':
        return SEMANTIC_COLORS.warning
      case 'transcribed':
        return SEMANTIC_COLORS.info
      case 'uploaded':
        return SEMANTIC_COLORS.textSecondary
      default:
        return SEMANTIC_COLORS.textSecondary
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'analyzed':
        return 'Completed'
      case 'parsed':
        return 'Analyzing'
      case 'transcribed':
        return 'Processing'
      case 'uploaded':
        return 'Pending'
      default:
        return status
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={SEMANTIC_COLORS.info} />
        <Text style={styles.loadingText}>Loading encounter data...</Text>
      </View>
    )
  }

  if (!encounter) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color={SEMANTIC_COLORS.error} />
        <Text style={styles.errorText}>Encounter not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={SEMANTIC_COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Encounter Details</Text>
        <TouchableOpacity style={styles.processButton} onPress={handleProcessEncounter}>
          <Ionicons name="play" size={24} color={SEMANTIC_COLORS.info} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Patient Info */}
        <View style={styles.patientInfo}>
          <View style={styles.patientAvatar}>
            <Ionicons name="person" size={32} color={SEMANTIC_COLORS.textInverse} />
          </View>
          <View style={styles.patientDetails}>
            <Text style={styles.patientName}>
              {encounter.patients?.full_name || 'Unknown Patient'}
            </Text>
            <Text style={styles.encounterDate}>
              {formatDate(encounter.created_at)}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(encounter.status) }]}>
            <Text style={styles.statusText}>{getStatusText(encounter.status)}</Text>
          </View>
        </View>

        {/* Encounter Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Encounter Information</Text>

          <View style={styles.infoContainer}>
            <Text style={styles.infoLabel}>Audio File</Text>
            <Text style={styles.infoText}>
              {encounter.storage_path ? 'Available' : 'Not available'}
            </Text>
          </View>
        </View>

        {/* Analysis Results */}
        {encounter.status === 'analyzed' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Analysis Results</Text>
            <View style={styles.analysisContainer}>
              <Ionicons name="checkmark-circle" size={48} color={SEMANTIC_COLORS.success} />
              <Text style={styles.analysisTitle}>Analysis Complete</Text>
              <Text style={styles.analysisText}>
                The AI analysis has been completed successfully. Review the results below.
              </Text>
            </View>
            
            {/* Placeholder for analysis results */}
            <View style={styles.resultsContainer}>
              <Text style={styles.resultsTitle}>Key Findings</Text>
              <Text style={styles.resultsText}>
                Analysis results will be displayed here once the feature is fully implemented.
              </Text>
            </View>
          </View>
        )}

        {/* Processing Status */}
        {encounter.status !== 'analyzed' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Processing Status</Text>
            <View style={styles.processingContainer}>
              <Ionicons name="time" size={48} color={SEMANTIC_COLORS.warning} />
              <Text style={styles.processingTitle}>Processing in Progress</Text>
              <Text style={styles.processingText}>
                This encounter is currently being processed. You will be notified when the analysis is complete.
              </Text>
              <TouchableOpacity style={styles.processButtonLarge} onPress={handleProcessEncounter}>
                <Text style={styles.processButtonText}>Process Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: SEMANTIC_COLORS.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: SEMANTIC_COLORS.info,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButtonText: {
    color: SEMANTIC_COLORS.textInverse,
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
    borderBottomWidth: 1,
    borderBottomColor: SEMANTIC_COLORS.borderMain,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
  },
  processButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  patientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    margin: 16,
    borderRadius: 12,
  },
  patientAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: SEMANTIC_COLORS.info,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  patientDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 4,
  },
  encounterDate: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textInverse,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: SEMANTIC_COLORS.borderLight,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 16,
  },
  infoContainer: {
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textSecondary,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textPrimary,
    lineHeight: 24,
  },
  analysisContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: SEMANTIC_COLORS.success + '10',
    borderRadius: 12,
    marginBottom: 16,
  },
  analysisTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.success,
    marginTop: 12,
    marginBottom: 8,
  },
  analysisText: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    textAlign: 'center',
  },
  resultsContainer: {
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 8,
  },
  resultsText: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    lineHeight: 20,
  },
  processingContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: SEMANTIC_COLORS.warning + '10',
    borderRadius: 12,
  },
  processingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.warning,
    marginTop: 12,
    marginBottom: 8,
  },
  processingText: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  processButtonLarge: {
    backgroundColor: SEMANTIC_COLORS.info,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  processButtonText: {
    color: SEMANTIC_COLORS.textInverse,
    fontSize: 16,
    fontWeight: '600',
  },
})

export default EncounterDetailsScreen
