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
import { Encounter, Patient } from '../../types'

interface EncounterWithPatient extends Encounter {
  patients: Patient
}

const EncountersScreen = ({ navigation }: any) => {
  const { profile } = useAuth()
  const [encounters, setEncounters] = useState<EncounterWithPatient[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchEncounters = async () => {
    try {
      setLoading(true)

      const { data: encountersData } = await supabase
        .from('encounters')
        .select(`
          *,
          patients:patient_id (*)
        `)
        .eq('doctor_id', profile?.id)
        .order('created_at', { ascending: false })

      if (encountersData) {
        setEncounters(encountersData)
      }
    } catch (error) {
      console.error('Error fetching encounters:', error)
      Alert.alert('Error', 'Failed to load encounters')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (profile) {
      fetchEncounters()
    }
  }, [profile])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchEncounters()
  }

  const handleNewEncounter = () => {
    navigation.navigate('NewEncounter')
  }

  const handleEncounterPress = (encounter: EncounterWithPatient) => {
    navigation.navigate('EncounterDetails', { encounterId: encounter.id })
  }

  const handleProcessEncounter = async (encounter: EncounterWithPatient) => {
    if (encounter.status === 'analyzed') {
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

  const filteredEncounters = encounters.filter(encounter =>
    encounter.patients?.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    encounter.status.toLowerCase().includes(searchQuery.toLowerCase())
  )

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
        <Text style={styles.loadingText}>Loading encounters...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Encounters</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleNewEncounter}>
          <Ionicons name="add" size={24} color={SEMANTIC_COLORS.textInverse} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={SEMANTIC_COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search encounters..."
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
        {filteredEncounters.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="medical-outline" size={64} color={SEMANTIC_COLORS.textTertiary} />
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'No encounters found' : 'No encounters yet'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Start by creating a new encounter'}
            </Text>
            {!searchQuery && (
              <TouchableOpacity style={styles.addFirstButton} onPress={handleNewEncounter}>
                <Text style={styles.addFirstButtonText}>Create First Encounter</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.encountersList}>
            {filteredEncounters.map((encounter) => (
              <TouchableOpacity
                key={encounter.id}
                style={styles.encounterCard}
                onPress={() => handleEncounterPress(encounter)}
              >
                <View style={styles.encounterHeader}>
                  <View style={styles.encounterInfo}>
                    <View style={styles.patientAvatar}>
                      <Ionicons name="person" size={20} color={SEMANTIC_COLORS.textInverse} />
                    </View>
                    <View style={styles.encounterDetails}>
                      <Text style={styles.patientName}>
                        {encounter.patients?.full_name || 'Unknown Patient'}
                      </Text>
                      <Text style={styles.encounterDate}>
                        {formatDate(encounter.created_at)}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(encounter.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(encounter.status)}</Text>
                  </View>
                </View>

                <View style={styles.encounterActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleProcessEncounter(encounter)}
                  >
                    <Ionicons name="play" size={16} color={SEMANTIC_COLORS.info} />
                    <Text style={styles.actionText}>Process</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEncounterPress(encounter)}
                  >
                    <Ionicons name="eye" size={16} color={SEMANTIC_COLORS.textSecondary} />
                    <Text style={styles.actionText}>View</Text>
                  </TouchableOpacity>
                </View>

                {encounter.status === 'analyzed' && (
                  <View style={styles.completedIndicator}>
                    <Ionicons name="checkmark-circle" size={16} color={SEMANTIC_COLORS.success} />
                    <Text style={styles.completedText}>Analysis Complete</Text>
                  </View>
                )}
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
  encountersList: {
    padding: 16,
  },
  encounterCard: {
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  encounterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  encounterInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  patientAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: SEMANTIC_COLORS.info,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  encounterDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 2,
  },
  encounterDate: {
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
  encounterActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
    borderRadius: 6,
  },
  actionText: {
    fontSize: 12,
    color: SEMANTIC_COLORS.textSecondary,
    fontWeight: '600',
  },
  completedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    padding: 8,
    backgroundColor: SEMANTIC_COLORS.success + '20',
    borderRadius: 6,
  },
  completedText: {
    fontSize: 12,
    color: SEMANTIC_COLORS.success,
    fontWeight: '600',
  },
})

export default EncountersScreen
