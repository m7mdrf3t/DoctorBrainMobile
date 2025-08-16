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
import { supabase } from '../../services/api/supabase'
import { Profile } from '../../types'

interface DoctorWithStats extends Profile {
  patients_count: number
  encounters_count: number
  last_active: string
}

const DoctorsScreen = () => {
  const [doctors, setDoctors] = useState<DoctorWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchDoctors = async () => {
    try {
      setLoading(true)

      const { data: doctorsData } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'doctor')
        .order('created_at', { ascending: false })

      if (doctorsData) {
        const doctorsWithStats = await Promise.all(
          doctorsData.map(async (doctor) => {
            const [patientsResult, encountersResult] = await Promise.all([
              supabase.from('patients').select('*', { count: 'exact', head: true }).eq('doctor_id', doctor.id),
              supabase.from('encounters').select('*', { count: 'exact', head: true }).eq('doctor_id', doctor.id),
            ])

            return {
              ...doctor,
              patients_count: patientsResult.count || 0,
              encounters_count: encountersResult.count || 0,
              last_active: doctor.updated_at || doctor.created_at,
            }
          })
        )

        setDoctors(doctorsWithStats)
      }
    } catch (error) {
      console.error('Error fetching doctors:', error)
      Alert.alert('Error', 'Failed to load doctors')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDoctors()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchDoctors()
  }

  const handleAddDoctor = () => {
    Alert.alert('Add Doctor', 'This feature will be implemented soon')
  }

  const handleEditDoctor = (doctor: DoctorWithStats) => {
    Alert.alert('Edit Doctor', `Edit ${doctor.full_name} - This feature will be implemented soon`)
  }

  const handleDeleteDoctor = (doctor: DoctorWithStats) => {
    Alert.alert(
      'Delete Doctor',
      `Are you sure you want to delete ${doctor.full_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Not Implemented', 'Delete functionality will be implemented soon')
          },
        },
      ]
    )
  }

  const filteredDoctors = doctors.filter(doctor =>
    doctor.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={SEMANTIC_COLORS.primary} />
        <Text style={styles.loadingText}>Loading doctors...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Manage Doctors</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddDoctor}>
          <Ionicons name="add" size={24} color={SEMANTIC_COLORS.textInverse} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={SEMANTIC_COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search doctors..."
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
        {filteredDoctors.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color={SEMANTIC_COLORS.textTertiary} />
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'No doctors found' : 'No doctors yet'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Add your first doctor to get started'}
            </Text>
          </View>
        ) : (
          <View style={styles.doctorsList}>
            {filteredDoctors.map((doctor) => (
              <View key={doctor.id} style={styles.doctorCard}>
                <View style={styles.doctorHeader}>
                  <View style={styles.doctorInfo}>
                    <Ionicons name="medical" size={24} color={SEMANTIC_COLORS.primary} />
                    <View style={styles.doctorDetails}>
                      <Text style={styles.doctorName}>{doctor.full_name}</Text>
                      <Text style={styles.doctorEmail}>{doctor.email}</Text>
                      <Text style={styles.doctorPhone}>{doctor.phone || 'No phone'}</Text>
                    </View>
                  </View>
                  <View style={styles.doctorActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleEditDoctor(doctor)}
                    >
                      <Ionicons name="create-outline" size={20} color={SEMANTIC_COLORS.info} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDeleteDoctor(doctor)}
                    >
                      <Ionicons name="trash-outline" size={20} color={SEMANTIC_COLORS.error} />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.doctorStats}>
                  <View style={styles.statItem}>
                    <Ionicons name="people" size={16} color={SEMANTIC_COLORS.info} />
                    <Text style={styles.statText}>{doctor.patients_count} patients</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Ionicons name="document-text" size={16} color={SEMANTIC_COLORS.warning} />
                    <Text style={styles.statText}>{doctor.encounters_count} encounters</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Ionicons name="time" size={16} color={SEMANTIC_COLORS.textSecondary} />
                    <Text style={styles.statText}>
                      {new Date(doctor.last_active).toLocaleDateString()}
                    </Text>
                  </View>
                </View>

                <View style={styles.doctorStatus}>
                  <View style={[styles.statusIndicator, { backgroundColor: SEMANTIC_COLORS.success }]} />
                  <Text style={styles.statusText}>Active</Text>
                </View>
              </View>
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
    backgroundColor: SEMANTIC_COLORS.primary,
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
  doctorsList: {
    padding: 16,
  },
  doctorCard: {
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  doctorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  doctorInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  doctorDetails: {
    marginLeft: 12,
    flex: 1,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
  },
  doctorEmail: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    marginTop: 2,
  },
  doctorPhone: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textTertiary,
    marginTop: 2,
  },
  doctorActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  doctorStats: {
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
  doctorStatus: {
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

export default DoctorsScreen
