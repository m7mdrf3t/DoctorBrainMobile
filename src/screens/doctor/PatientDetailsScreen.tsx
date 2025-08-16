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
import { Patient, Encounter } from '../../types'

const PatientDetailsScreen = ({ navigation, route }: any) => {
  const { patientId } = route.params
  const { profile } = useAuth()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchPatientData = async () => {
    try {
      setLoading(true)

      // Fetch patient details
      const { data: patientData } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .eq('doctor_id', profile?.id)
        .single()

      if (patientData) {
        setPatient(patientData)
      }

      // Fetch patient encounters
      const { data: encountersData } = await supabase
        .from('encounters')
        .select('*')
        .eq('patient_id', patientId)
        .eq('doctor_id', profile?.id)
        .order('created_at', { ascending: false })

      if (encountersData) {
        setEncounters(encountersData)
      }
    } catch (error) {
      console.error('Error fetching patient data:', error)
      Alert.alert('Error', 'Failed to load patient data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (patientId && profile) {
      fetchPatientData()
    }
  }, [patientId, profile])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchPatientData()
  }

  const handleNewEncounter = () => {
    navigation.navigate('NewEncounter', { patientId })
  }

  const handleEditPatient = () => {
    navigation.navigate('EditPatient', { patient })
  }

  const handleEncounterPress = (encounter: Encounter) => {
    navigation.navigate('EncounterDetails', { encounterId: encounter.id })
  }

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    
    return age
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={SEMANTIC_COLORS.info} />
        <Text style={styles.loadingText}>Loading patient data...</Text>
      </View>
    )
  }

  if (!patient) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color={SEMANTIC_COLORS.error} />
        <Text style={styles.errorText}>Patient not found</Text>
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
        <Text style={styles.headerTitle}>Patient Details</Text>
        <TouchableOpacity style={styles.editButton} onPress={handleEditPatient}>
          <Ionicons name="create-outline" size={24} color={SEMANTIC_COLORS.info} />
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
            <Ionicons name="person" size={40} color={SEMANTIC_COLORS.textInverse} />
          </View>
          <View style={styles.patientDetails}>
            <Text style={styles.patientName}>{patient.full_name}</Text>
            <Text style={styles.patientEmail}>{patient.email}</Text>
            {patient.date_of_birth && (
              <Text style={styles.patientAge}>
                {calculateAge(patient.date_of_birth)} years old
              </Text>
            )}
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          
          {patient.phone && (
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
              <Text style={styles.infoText}>{patient.phone}</Text>
            </View>
          )}

          {patient.address && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
              <Text style={styles.infoText}>{patient.address}</Text>
            </View>
          )}

          {patient.gender && (
            <View style={styles.infoRow}>
              <Ionicons name="person-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
              <Text style={styles.infoText}>{patient.gender}</Text>
            </View>
          )}
        </View>

        {/* Medical Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical Information</Text>
          
          {patient.medical_history && (
            <View style={styles.infoRow}>
              <Ionicons name="medical-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Medical History</Text>
                <Text style={styles.infoText}>{patient.medical_history}</Text>
              </View>
            </View>
          )}


        </View>

        {/* Encounters */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Encounters ({encounters.length})</Text>
            <TouchableOpacity style={styles.newEncounterButton} onPress={handleNewEncounter}>
              <Ionicons name="add" size={20} color={SEMANTIC_COLORS.textInverse} />
              <Text style={styles.newEncounterButtonText}>New</Text>
            </TouchableOpacity>
          </View>

          {encounters.length === 0 ? (
            <View style={styles.emptyEncounters}>
              <Ionicons name="medical-outline" size={48} color={SEMANTIC_COLORS.textTertiary} />
              <Text style={styles.emptyEncountersText}>No encounters yet</Text>
              <Text style={styles.emptyEncountersSubtext}>Start by creating a new encounter</Text>
            </View>
          ) : (
            <View style={styles.encountersList}>
              {encounters.map((encounter) => (
                <TouchableOpacity
                  key={encounter.id}
                  style={styles.encounterCard}
                  onPress={() => handleEncounterPress(encounter)}
                >
                  <View style={styles.encounterHeader}>
                    <View style={styles.encounterInfo}>
                      <Text style={styles.encounterDate}>
                        {formatDate(encounter.created_at)}
                      </Text>
                      
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(encounter.status) }]}>
                      <Text style={styles.statusText}>{getStatusText(encounter.status)}</Text>
                    </View>
                  </View>

                  
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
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
  editButton: {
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
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: SEMANTIC_COLORS.info,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  patientDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 4,
  },
  patientEmail: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textSecondary,
    marginBottom: 4,
  },
  patientAge: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textTertiary,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: SEMANTIC_COLORS.borderLight,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
  },
  newEncounterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SEMANTIC_COLORS.info,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  newEncounterButtonText: {
    color: SEMANTIC_COLORS.textInverse,
    fontSize: 14,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  infoText: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textPrimary,
    marginLeft: 12,
    flex: 1,
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textSecondary,
    marginBottom: 4,
  },
  emptyEncounters: {
    alignItems: 'center',
    padding: 40,
  },
  emptyEncountersText: {
    fontSize: 16,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
    marginTop: 16,
  },
  emptyEncountersSubtext: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  encountersList: {
    gap: 12,
  },
  encounterCard: {
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  encounterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  encounterInfo: {
    flex: 1,
  },
  encounterDate: {
    fontSize: 14,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 4,
  },
  encounterSymptoms: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textInverse,
  },
  encounterDiagnosis: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
  },
  diagnosisLabel: {
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
  },
})

export default PatientDetailsScreen
