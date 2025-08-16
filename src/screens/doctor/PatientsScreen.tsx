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
  TextInput,
} from 'react-native'
import { SEMANTIC_COLORS } from '../../constants/colors'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../services/api/supabase'
import { Patient, Encounter } from '../../types'

interface PatientWithStats extends Patient {
  encounters_count: number
  last_encounter_date?: string
}

const PatientsScreen = ({ navigation }: any) => {
  const { profile } = useAuth()
  const [patients, setPatients] = useState<PatientWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchPatients = async () => {
    try {
      setLoading(true)

      const { data: patientsData } = await supabase
        .from('patients')
        .select('*')
        .eq('doctor_id', profile?.id)
        .order('created_at', { ascending: false })

      if (patientsData) {
        const patientsWithStats = await Promise.all(
          patientsData.map(async (patient) => {
            const { data: encounters } = await supabase
              .from('encounters')
              .select('created_at')
              .eq('patient_id', patient.id)
              .order('created_at', { ascending: false })
              .limit(1)

            return {
              ...patient,
              encounters_count: encounters?.length || 0,
              last_encounter_date: encounters?.[0]?.created_at,
            }
          })
        )

        setPatients(patientsWithStats)
      }
    } catch (error) {
      console.error('Error fetching patients:', error)
      Alert.alert('Error', 'Failed to load patients')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (profile) {
      fetchPatients()
    }
  }, [profile])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchPatients()
  }

  const handleAddPatient = () => {
    navigation.navigate('AddPatient')
  }

  const handlePatientPress = (patient: PatientWithStats) => {
    navigation.navigate('PatientDetails', { patientId: patient.id })
  }

  const handleEditPatient = (patient: PatientWithStats) => {
    navigation.navigate('EditPatient', { patient })
  }

  const handleDeletePatient = (patient: PatientWithStats) => {
    Alert.alert(
      'Delete Patient',
      `Are you sure you want to delete ${patient.full_name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('patients')
                .delete()
                .eq('id', patient.id)

              if (error) {
                Alert.alert('Error', 'Failed to delete patient')
              } else {
                Alert.alert('Success', 'Patient deleted successfully')
                fetchPatients()
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete patient')
            }
          },
        },
      ]
    )
  }

  const filteredPatients = patients.filter(patient =>
    patient.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={SEMANTIC_COLORS.info} />
        <Text style={styles.loadingText}>Loading patients...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Patients</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddPatient}>
          <Ionicons name="add" size={24} color={SEMANTIC_COLORS.textInverse} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={SEMANTIC_COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search patients..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={SEMANTIC_COLORS.textTertiary}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {filteredPatients.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color={SEMANTIC_COLORS.textTertiary} />
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'No patients found' : 'No patients yet'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Add your first patient to get started'}
            </Text>
            {!searchQuery && (
              <TouchableOpacity style={styles.addFirstButton} onPress={handleAddPatient}>
                <Text style={styles.addFirstButtonText}>Add First Patient</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.patientsList}>
            {filteredPatients.map((patient) => (
              <TouchableOpacity
                key={patient.id}
                style={styles.patientCard}
                onPress={() => handlePatientPress(patient)}
              >
                <View style={styles.patientHeader}>
                  <View style={styles.patientInfo}>
                    <View style={styles.patientAvatar}>
                      <Ionicons name="person" size={24} color={SEMANTIC_COLORS.textInverse} />
                    </View>
                    <View style={styles.patientDetails}>
                      <Text style={styles.patientName}>{patient.full_name}</Text>
                      <Text style={styles.patientEmail}>{patient.email || 'No email'}</Text>
                      <Text style={styles.patientAge}>
                        {patient.date_of_birth ? `${calculateAge(patient.date_of_birth)} years old` : 'Age not specified'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.patientActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleEditPatient(patient)}
                    >
                      <Ionicons name="create-outline" size={20} color={SEMANTIC_COLORS.info} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDeletePatient(patient)}
                    >
                      <Ionicons name="trash-outline" size={20} color={SEMANTIC_COLORS.error} />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.patientStats}>
                  <View style={styles.statItem}>
                    <Ionicons name="medical" size={16} color={SEMANTIC_COLORS.info} />
                    <Text style={styles.statText}>{patient.encounters_count} encounters</Text>
                  </View>
                  {patient.last_encounter_date && (
                    <View style={styles.statItem}>
                      <Ionicons name="time" size={16} color={SEMANTIC_COLORS.textSecondary} />
                      <Text style={styles.statText}>
                        Last: {formatDate(patient.last_encounter_date)}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.patientStatus}>
                  <View style={[styles.statusIndicator, { backgroundColor: SEMANTIC_COLORS.success }]} />
                  <Text style={styles.statusText}>Active</Text>
                </View>
              </TouchableOpacity>
            ))}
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
    fontSize: 24,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
  },
  addButton: {
    backgroundColor: SEMANTIC_COLORS.info,
    borderRadius: 8,
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
    color: SEMANTIC_COLORS.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  addFirstButton: {
    backgroundColor: SEMANTIC_COLORS.info,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 20,
  },
  addFirstButtonText: {
    color: SEMANTIC_COLORS.textInverse,
    fontSize: 16,
    fontWeight: '600',
  },
  patientsList: {
    padding: 16,
  },
  patientCard: {
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  patientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  patientInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  patientAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: SEMANTIC_COLORS.info,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  patientDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 2,
  },
  patientEmail: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    marginBottom: 2,
  },
  patientAge: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textTertiary,
  },
  patientActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  patientStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: SEMANTIC_COLORS.textSecondary,
  },
  patientStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    color: SEMANTIC_COLORS.textSecondary,
    fontWeight: '600',
  },
})

export default PatientsScreen
