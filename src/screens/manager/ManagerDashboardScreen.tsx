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
import { Profile, Patient, Encounter } from '../../types'

interface DashboardStats {
  totalDoctors: number
  totalPatients: number
  totalEncounters: number
  completedEncounters: number
  pendingEncounters: number
}

interface RecentDoctor {
  id: string
  full_name: string
  email: string
  patients_count: number
  encounters_count: number
}

const ManagerDashboardScreen = () => {
  const { signOut } = useAuth()
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [stats, setStats] = useState<DashboardStats>({
    totalDoctors: 0,
    totalPatients: 0,
    totalEncounters: 0,
    completedEncounters: 0,
    pendingEncounters: 0,
  })
  const [recentDoctors, setRecentDoctors] = useState<RecentDoctor[]>([])
  const [recentEncounters, setRecentEncounters] = useState<Encounter[]>([])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      // Fetch statistics
      const [
        { count: doctorsCount },
        { count: patientsCount },
        { count: encountersCount },
        { count: completedEncounters },
        { count: pendingEncounters },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'doctor'),
        supabase.from('patients').select('*', { count: 'exact', head: true }),
        supabase.from('encounters').select('*', { count: 'exact', head: true }),
        supabase.from('encounters').select('*', { count: 'exact', head: true }).eq('status', 'analyzed'),
        supabase.from('encounters').select('*', { count: 'exact', head: true }).in('status', ['uploaded', 'transcribed', 'parsed']),
      ])

      setStats({
        totalDoctors: doctorsCount || 0,
        totalPatients: patientsCount || 0,
        totalEncounters: encountersCount || 0,
        completedEncounters: completedEncounters || 0,
        pendingEncounters: pendingEncounters || 0,
      })

      // Fetch recent doctors with their stats
      const { data: doctors } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('role', 'doctor')
        .order('created_at', { ascending: false })
        .limit(5)

      if (doctors) {
        const doctorsWithStats = await Promise.all(
          doctors.map(async (doctor) => {
            const [patientsResult, encountersResult] = await Promise.all([
              supabase.from('patients').select('*', { count: 'exact', head: true }).eq('doctor_id', doctor.id),
              supabase.from('encounters').select('*', { count: 'exact', head: true }).eq('doctor_id', doctor.id),
            ])

            return {
              id: doctor.id,
              full_name: doctor.full_name,
              email: doctor.email,
              patients_count: patientsResult.count || 0,
              encounters_count: encountersResult.count || 0,
            }
          })
        )

        setRecentDoctors(doctorsWithStats)
      }

      // Fetch recent encounters
      const { data: encounters } = await supabase
        .from('encounters')
        .select(`
          *,
          patients:patient_id (full_name, date_of_birth),
          doctors:doctor_id (full_name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(10)

      if (encounters) {
        setRecentEncounters(encounters)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      Alert.alert('Error', 'Failed to load dashboard data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchDashboardData()
  }

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut()
            } catch (error) {
              console.error('Error signing out:', error)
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
        return SEMANTIC_COLORS.warning
      case 'transcribed':
        return SEMANTIC_COLORS.info
      case 'uploaded':
        return SEMANTIC_COLORS.error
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
        <ActivityIndicator size="large" color={SEMANTIC_COLORS.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Manager Dashboard</Text>
          <Text style={styles.headerSubtitle}>Analytics & Management</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color={SEMANTIC_COLORS.error} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="people" size={24} color={SEMANTIC_COLORS.primary} />
            <Text style={styles.statNumber}>{stats.totalDoctors}</Text>
            <Text style={styles.statLabel}>Doctors</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="person" size={24} color={SEMANTIC_COLORS.info} />
            <Text style={styles.statNumber}>{stats.totalPatients}</Text>
            <Text style={styles.statLabel}>Patients</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="document-text" size={24} color={SEMANTIC_COLORS.warning} />
            <Text style={styles.statNumber}>{stats.totalEncounters}</Text>
            <Text style={styles.statLabel}>Encounters</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="checkmark-circle" size={24} color={SEMANTIC_COLORS.success} />
            <Text style={styles.statNumber}>{stats.completedEncounters}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        {/* Recent Doctors */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Doctors</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {recentDoctors.map((doctor) => (
            <View key={doctor.id} style={styles.doctorCard}>
              <View style={styles.doctorInfo}>
                <Ionicons name="medical" size={20} color={SEMANTIC_COLORS.primary} />
                <View style={styles.doctorDetails}>
                  <Text style={styles.doctorName}>{doctor.full_name}</Text>
                  <Text style={styles.doctorEmail}>{doctor.email}</Text>
                </View>
              </View>
              <View style={styles.doctorStats}>
                <Text style={styles.doctorStatText}>{doctor.patients_count} patients</Text>
                <Text style={styles.doctorStatText}>{doctor.encounters_count} encounters</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Recent Encounters */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Encounters</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {recentEncounters.map((encounter) => (
            <View key={encounter.id} style={styles.encounterCard}>
              <View style={styles.encounterHeader}>
                <Text style={styles.encounterPatient}>
                  {(encounter.patients as any)?.full_name || 'Unknown Patient'}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(encounter.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(encounter.status)}</Text>
                </View>
              </View>
              <Text style={styles.encounterDoctor}>
                Dr. {(encounter.doctors as any)?.full_name || 'Unknown Doctor'}
              </Text>
              <Text style={styles.encounterDate}>
                {new Date(encounter.created_at).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="add-circle" size={24} color={SEMANTIC_COLORS.primary} />
              <Text style={styles.actionText}>Add Doctor</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="analytics" size={24} color={SEMANTIC_COLORS.info} />
              <Text style={styles.actionText}>View Reports</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="settings" size={24} color={SEMANTIC_COLORS.warning} />
              <Text style={styles.actionText}>Settings</Text>
            </TouchableOpacity>
          </View>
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
  headerSubtitle: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    marginTop: 4,
  },
  logoutButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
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
  },
  section: {
    padding: 16,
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
  viewAllText: {
    fontSize: 14,
    color: SEMANTIC_COLORS.primary,
    fontWeight: '600',
  },
  doctorCard: {
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  doctorDetails: {
    marginLeft: 12,
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
  },
  doctorEmail: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
  },
  doctorStats: {
    flexDirection: 'row',
    gap: 16,
  },
  doctorStatText: {
    fontSize: 12,
    color: SEMANTIC_COLORS.textTertiary,
  },
  encounterCard: {
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  encounterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  encounterPatient: {
    fontSize: 16,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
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
  encounterDoctor: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    marginBottom: 4,
  },
  encounterDate: {
    fontSize: 12,
    color: SEMANTIC_COLORS.textTertiary,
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
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  actionText: {
    fontSize: 12,
    color: SEMANTIC_COLORS.textPrimary,
    marginTop: 8,
    fontWeight: '600',
  },
})

export default ManagerDashboardScreen
