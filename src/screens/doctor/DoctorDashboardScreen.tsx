import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native'
import { useAuth } from '../../hooks/useAuth'
import { SEMANTIC_COLORS } from '../../constants/colors'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '../../services/api/supabase'
import { Patient, Encounter } from '../../types'

const DoctorDashboardScreen = ({ navigation }: any) => {
  const { profile, signOut } = useAuth()
  const [patients, setPatients] = useState<Patient[]>([])
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = async () => {
    try {
      // Fetch patients
      const { data: patientsData } = await supabase
        .from('patients')
        .select('*')
        .eq('doctor_id', profile?.id)
        .order('created_at', { ascending: false })

      if (patientsData) {
        setPatients(patientsData)
      }

      // Fetch encounters
      const { data: encountersData } = await supabase
        .from('encounters')
        .select('*')
        .eq('doctor_id', profile?.id)
        .order('created_at', { ascending: false })

      if (encountersData) {
        setEncounters(encountersData)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      Alert.alert('Error', 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (profile) {
      fetchData()
    }
  }, [profile])

  const onRefresh = async () => {
    setRefreshing(true)
    await fetchData()
    setRefreshing(false)
  }

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut()
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out')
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
        return SEMANTIC_COLORS.info
      case 'transcribed':
        return SEMANTIC_COLORS.warning
      case 'uploaded':
        return SEMANTIC_COLORS.textSecondary
      default:
        return SEMANTIC_COLORS.textSecondary
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  const handleAddPatient = () => {
    navigation.navigate('AddPatient')
  }

  const handleNewEncounter = () => {
    navigation.navigate('NewEncounter')
  }

  const handleViewReports = () => {
    // Navigate to reports/analytics screen
    Alert.alert('Reports', 'Reports feature coming soon!')
  }

  const handlePatientPress = (patient: Patient) => {
    navigation.navigate('PatientDetails', { patientId: patient.id })
  }

  const handleEncounterPress = (encounter: Encounter) => {
    navigation.navigate('EncounterDetails', { encounterId: encounter.id })
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.nameText}>Dr. {profile?.full_name}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color={SEMANTIC_COLORS.error} />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="people" size={32} color={SEMANTIC_COLORS.primary} />
          <Text style={styles.statNumber}>{patients.length}</Text>
          <Text style={styles.statLabel}>Total Patients</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="medical" size={32} color={SEMANTIC_COLORS.success} />
          <Text style={styles.statNumber}>{encounters.length}</Text>
          <Text style={styles.statLabel}>Total Encounters</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={32} color={SEMANTIC_COLORS.info} />
          <Text style={styles.statNumber}>
            {encounters.filter(e => e.status === 'analyzed').length}
          </Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={handleAddPatient}>
            <Ionicons name="add-circle" size={24} color={SEMANTIC_COLORS.primary} />
            <Text style={styles.actionText}>Add Patient</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleNewEncounter}>
            <Ionicons name="mic" size={24} color={SEMANTIC_COLORS.success} />
            <Text style={styles.actionText}>New Encounter</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleViewReports}>
            <Ionicons name="analytics" size={24} color={SEMANTIC_COLORS.info} />
            <Text style={styles.actionText}>View Reports</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Encounters */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Encounters</Text>
        {encounters.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="medical-outline" size={48} color={SEMANTIC_COLORS.textTertiary} />
            <Text style={styles.emptyStateText}>No encounters yet</Text>
            <Text style={styles.emptyStateSubtext}>Start by creating a new encounter</Text>
          </View>
        ) : (
          <View style={styles.encountersList}>
            {encounters.slice(0, 5).map((encounter) => (
              <TouchableOpacity 
                key={encounter.id} 
                style={styles.encounterItem}
                onPress={() => handleEncounterPress(encounter)}
              >
                <View style={styles.encounterInfo}>
                  <Text style={styles.encounterDate}>
                    {formatDate(encounter.created_at)}
                  </Text>
                  <Text style={styles.encounterStatus}>
                    Status: {encounter.status}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusIndicator,
                    { backgroundColor: getStatusColor(encounter.status) },
                  ]}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Recent Patients */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Patients</Text>
        {patients.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color={SEMANTIC_COLORS.textTertiary} />
            <Text style={styles.emptyStateText}>No patients yet</Text>
            <Text style={styles.emptyStateSubtext}>Add your first patient to get started</Text>
          </View>
        ) : (
          <View style={styles.patientsList}>
            {patients.slice(0, 5).map((patient) => (
              <TouchableOpacity 
                key={patient.id} 
                style={styles.patientItem}
                onPress={() => handlePatientPress(patient)}
              >
                <View style={styles.patientInfo}>
                  <Text style={styles.patientName}>{patient.full_name}</Text>
                  <Text style={styles.patientDetails}>
                    {patient.date_of_birth ? `DOB: ${patient.date_of_birth}` : 'No DOB'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={SEMANTIC_COLORS.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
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
    fontSize: 16,
    color: SEMANTIC_COLORS.textSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
  },
  welcomeText: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textSecondary,
  },
  nameText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
  },
  logoutButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: SEMANTIC_COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 16,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textSecondary,
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textTertiary,
    marginTop: 8,
    textAlign: 'center',
  },
  encountersList: {
    gap: 12,
  },
  encounterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  encounterInfo: {
    flex: 1,
  },
  encounterDate: {
    fontSize: 16,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
  },
  encounterStatus: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    marginTop: 4,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  patientsList: {
    gap: 12,
  },
  patientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
  },
  patientDetails: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    marginTop: 4,
  },
})

export default DoctorDashboardScreen
