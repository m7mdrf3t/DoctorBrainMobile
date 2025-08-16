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

interface AdminStats {
  totalUsers: number
  totalDoctors: number
  totalManagers: number
  totalPatients: number
  totalEncounters: number
  systemHealth: 'good' | 'warning' | 'error'
}

const AdminDashboardScreen = () => {
  const { signOut } = useAuth()
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalDoctors: 0,
    totalManagers: 0,
    totalPatients: 0,
    totalEncounters: 0,
    systemHealth: 'good',
  })

  const fetchAdminData = async () => {
    try {
      setLoading(true)

      // Fetch user statistics
      const [
        { count: totalUsers },
        { count: totalDoctors },
        { count: totalManagers },
        { count: totalPatients },
        { count: totalEncounters },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'doctor'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'manager'),
        supabase.from('patients').select('*', { count: 'exact', head: true }),
        supabase.from('encounters').select('*', { count: 'exact', head: true }),
      ])

      setStats({
        totalUsers: totalUsers || 0,
        totalDoctors: totalDoctors || 0,
        totalManagers: totalManagers || 0,
        totalPatients: totalPatients || 0,
        totalEncounters: totalEncounters || 0,
        systemHealth: 'good', // This would be determined by system monitoring
      })
    } catch (error) {
      console.error('Error fetching admin data:', error)
      Alert.alert('Error', 'Failed to load admin dashboard data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchAdminData()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchAdminData()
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

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'good':
        return SEMANTIC_COLORS.success
      case 'warning':
        return SEMANTIC_COLORS.warning
      case 'error':
        return SEMANTIC_COLORS.error
      default:
        return SEMANTIC_COLORS.textSecondary
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={SEMANTIC_COLORS.primary} />
        <Text style={styles.loadingText}>Loading admin dashboard...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>System Administration</Text>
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
        {/* System Health */}
        <View style={styles.healthContainer}>
          <View style={styles.healthCard}>
            <View style={styles.healthHeader}>
              <Ionicons name="server" size={24} color={getHealthColor(stats.systemHealth)} />
              <Text style={styles.healthTitle}>System Health</Text>
            </View>
            <View style={[styles.healthIndicator, { backgroundColor: getHealthColor(stats.systemHealth) }]}>
              <Text style={styles.healthText}>{stats.systemHealth.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="people" size={24} color={SEMANTIC_COLORS.primary} />
            <Text style={styles.statNumber}>{stats.totalUsers}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="medical" size={24} color={SEMANTIC_COLORS.info} />
            <Text style={styles.statNumber}>{stats.totalDoctors}</Text>
            <Text style={styles.statLabel}>Doctors</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="analytics" size={24} color={SEMANTIC_COLORS.warning} />
            <Text style={styles.statNumber}>{stats.totalManagers}</Text>
            <Text style={styles.statLabel}>Managers</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="person" size={24} color={SEMANTIC_COLORS.success} />
            <Text style={styles.statNumber}>{stats.totalPatients}</Text>
            <Text style={styles.statLabel}>Patients</Text>
          </View>
        </View>

        {/* Admin Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Administrative Actions</Text>
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="person-add" size={24} color={SEMANTIC_COLORS.primary} />
              <Text style={styles.actionText}>Add User</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="shield-checkmark" size={24} color={SEMANTIC_COLORS.info} />
              <Text style={styles.actionText}>Security</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="settings" size={24} color={SEMANTIC_COLORS.warning} />
              <Text style={styles.actionText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* System Monitoring */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Monitoring</Text>
          <View style={styles.monitoringContainer}>
            <View style={styles.monitoringItem}>
              <Ionicons name="server" size={20} color={SEMANTIC_COLORS.success} />
              <Text style={styles.monitoringText}>Database: Online</Text>
            </View>
            <View style={styles.monitoringItem}>
              <Ionicons name="cloud" size={20} color={SEMANTIC_COLORS.success} />
              <Text style={styles.monitoringText}>Storage: Online</Text>
            </View>
            <View style={styles.monitoringItem}>
              <Ionicons name="analytics" size={20} color={SEMANTIC_COLORS.success} />
              <Text style={styles.monitoringText}>AI Service: Online</Text>
            </View>
          </View>
        </View>

        {/* Quick Reports */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Reports</Text>
          <View style={styles.reportsContainer}>
            <TouchableOpacity style={styles.reportButton}>
              <Ionicons name="document-text" size={20} color={SEMANTIC_COLORS.primary} />
              <Text style={styles.reportText}>User Activity</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.reportButton}>
              <Ionicons name="trending-up" size={20} color={SEMANTIC_COLORS.info} />
              <Text style={styles.reportText}>System Usage</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.reportButton}>
              <Ionicons name="warning" size={20} color={SEMANTIC_COLORS.warning} />
              <Text style={styles.reportText}>Error Logs</Text>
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
  healthContainer: {
    padding: 16,
  },
  healthCard: {
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  healthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  healthTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
    marginLeft: 8,
  },
  healthIndicator: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  healthText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textInverse,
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
  sectionTitle: {
    fontSize: 18,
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
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  actionText: {
    fontSize: 12,
    color: SEMANTIC_COLORS.textPrimary,
    marginTop: 8,
    fontWeight: '600',
  },
  monitoringContainer: {
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  monitoringItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  monitoringText: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textPrimary,
    marginLeft: 12,
  },
  reportsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  reportButton: {
    flex: 1,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  reportText: {
    fontSize: 12,
    color: SEMANTIC_COLORS.textPrimary,
    marginTop: 8,
    fontWeight: '600',
  },
})

export default AdminDashboardScreen
