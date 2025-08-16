import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SEMANTIC_COLORS } from '../../constants/colors'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../services/api/supabase'
import { Audio } from 'expo-av'
import * as FileSystem from 'expo-file-system'



const NewEncounterScreen = ({ navigation }: any) => {
  const { profile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [patientsLoading, setPatientsLoading] = useState(true)
  const [recording, setRecording] = useState<Audio.Recording | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingUri, setRecordingUri] = useState<string | null>(null)
  const [patients, setPatients] = useState<any[]>([])
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [showPatientSelector, setShowPatientSelector] = useState(false)
  const [formData, setFormData] = useState({
    notes: '',
  })

  useEffect(() => {
    console.log('Profile in NewEncounterScreen:', profile)
    if (profile) {
      fetchPatients()
    }
    setupAudio()
  }, [profile])

  const setupAudio = async () => {
    try {
      console.log('Setting up audio...')
      const permission = await Audio.requestPermissionsAsync()
      console.log('Audio permission:', permission)
      
      if (!permission.granted) {
        Alert.alert('Permission Required', 'Audio recording permission is required to record encounters')
        return
      }
      
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      })
      console.log('Audio setup complete')
    } catch (error) {
      console.error('Audio setup error:', error)
      Alert.alert('Error', 'Failed to setup audio recording')
    }
  }

  const fetchPatients = async () => {
    try {
      setPatientsLoading(true)
      console.log('Fetching patients for doctor:', profile?.id)
      
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('doctor_id', profile?.id)
        .order('full_name')

      if (error) {
        console.error('Supabase error:', error)
        Alert.alert('Error', 'Failed to fetch patients')
        return
      }

      console.log('Fetched patients:', data)
      if (data) {
        setPatients(data)
      }
    } catch (error) {
      console.error('Error fetching patients:', error)
      Alert.alert('Error', 'Failed to fetch patients')
    } finally {
      setPatientsLoading(false)
    }
  }

  const startRecording = async () => {
    if (!selectedPatient) {
      Alert.alert('Error', 'Please select a patient first')
      return
    }

    try {
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      )
      setRecording(recording)
      setIsRecording(true)
    } catch (error) {
      console.error('Recording error:', error)
      Alert.alert('Error', 'Failed to start recording')
    }
  }

  const stopRecording = async () => {
    if (!recording) return

    try {
      await recording.stopAndUnloadAsync()
      const uri = recording.getURI()
      setRecordingUri(uri)
      setRecording(null)
      setIsRecording(false)
    } catch (error) {
      Alert.alert('Error', 'Failed to stop recording')
    }
  }

  const handleSave = async () => {
    if (!selectedPatient) {
      Alert.alert('Error', 'Please select a patient')
      return
    }

    if (!recordingUri) {
      Alert.alert('Error', 'Please record an audio file')
      return
    }

    setLoading(true)

    try {
      console.log('Starting encounter creation...')
      console.log('Recording URI:', recordingUri)
      
      // First, create the encounter record
      const { data: encounter, error: encounterError } = await supabase
        .from('encounters')
        .insert({
          doctor_id: profile?.id,
          patient_id: selectedPatient.id,
          status: 'uploaded',
        })
        .select()
        .single()

      if (encounterError) {
        console.error('Encounter creation error:', encounterError)
        Alert.alert('Error', encounterError.message || 'Failed to create encounter')
        return
      }

      console.log('Encounter created:', encounter)

      // Upload the audio file
      const fileName = `encounter_${encounter.id}_${Date.now()}.m4a`
      const filePath = `encounters/${fileName}`

      console.log('Uploading file:', fileName)
      console.log('File path:', filePath)

      // Upload using FormData approach
      try {
        console.log('Reading file from URI:', recordingUri)
        
        const fileInfo = await FileSystem.getInfoAsync(recordingUri)
        console.log('File info:', fileInfo)
        
        if (!fileInfo.exists) {
          Alert.alert('Error', 'Audio file not found')
          return
        }

        // Read file as binary data
        const fileContent = await FileSystem.readAsStringAsync(recordingUri, {
          encoding: FileSystem.EncodingType.Base64,
        })

        console.log('File read successfully, size:', fileContent.length)

        // Convert base64 to binary array
        const binaryString = atob(fileContent)
        const uint8Array = new Uint8Array(binaryString.length)
        for (let i = 0; i < binaryString.length; i++) {
          uint8Array[i] = binaryString.charCodeAt(i)
        }

        console.log('Binary data created, size:', uint8Array.length);

        // Upload to storage
        const { error: uploadError } = await supabase.storage
          .from('audio')
          .upload(filePath, uint8Array, {
            contentType: 'audio/mp3'
          })

        if (uploadError) {
          console.error('Upload error:', uploadError)
          Alert.alert('Error', `Failed to upload audio file: ${uploadError.message}`)
          return
        }

        console.log('File uploaded successfully')
      } catch (fileError) {
        console.error('File reading error:', fileError)
        Alert.alert('Error', 'Failed to process audio file for upload')
        return
      }

      console.log('File uploaded successfully')

      // Update encounter with audio file path
      const { error: updateError } = await supabase
        .from('encounters')
        .update({
          storage_path: filePath,
          status: 'uploaded',
        })
        .eq('id', encounter.id)

      if (updateError) {
        Alert.alert('Error', 'Failed to update encounter')
        return
      }

      Alert.alert(
        'Success',
        'Encounter created successfully',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      )
    } catch (error) {
      console.error('Error saving encounter:', error)
      Alert.alert('Error', 'Failed to save encounter')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    Alert.alert(
      'Cancel',
      'Are you sure you want to cancel? All data will be lost.',
      [
        { text: 'Continue Editing', style: 'cancel' },
        {
          text: 'Cancel',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ]
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleCancel}>
          <Ionicons name="arrow-back" size={24} color={SEMANTIC_COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Encounter</Text>
        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Patient Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patient</Text>
          <TouchableOpacity
            style={styles.patientSelector}
            onPress={() => setShowPatientSelector(!showPatientSelector)}
          >
            {selectedPatient ? (
              <View style={styles.selectedPatient}>
                <View style={styles.patientAvatar}>
                  <Ionicons name="person" size={20} color={SEMANTIC_COLORS.textInverse} />
                </View>
                <Text style={styles.patientName}>{selectedPatient.full_name}</Text>
              </View>
            ) : (
              <Text style={styles.placeholderText}>Select a patient</Text>
            )}
            <Ionicons name="chevron-down" size={20} color={SEMANTIC_COLORS.textSecondary} />
          </TouchableOpacity>

          {showPatientSelector && (
            <View style={styles.patientList}>
              {patientsLoading ? (
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>Loading patients...</Text>
                </View>
              ) : patients.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No patients found</Text>
                  <Text style={styles.emptySubtext}>Add a patient first to create an encounter</Text>
                  <TouchableOpacity
                    style={styles.addPatientButton}
                    onPress={() => navigation.navigate('AddPatient')}
                  >
                    <Text style={styles.addPatientButtonText}>Add Patient</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                patients.map((patient) => (
                  <TouchableOpacity
                    key={patient.id}
                    style={styles.patientOption}
                    onPress={() => {
                      setSelectedPatient(patient)
                      setShowPatientSelector(false)
                    }}
                  >
                    <Text style={styles.patientOptionText}>{patient.full_name}</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}
        </View>

        {/* Recording Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Audio Recording</Text>
          
          <View style={styles.recordingContainer}>
            {!recordingUri ? (
              <TouchableOpacity
                style={[styles.recordButton, isRecording && styles.recordingButton]}
                onPress={isRecording ? stopRecording : startRecording}
                disabled={!selectedPatient}
              >
                <Ionicons
                  name={isRecording ? 'stop' : 'mic'}
                  size={32}
                  color={SEMANTIC_COLORS.textInverse}
                />
              </TouchableOpacity>
            ) : (
              <View style={styles.recordingComplete}>
                <Ionicons name="checkmark-circle" size={32} color={SEMANTIC_COLORS.success} />
                <Text style={styles.recordingCompleteText}>Recording Complete</Text>
                <TouchableOpacity
                  style={styles.rerecordButton}
                  onPress={() => setRecordingUri(null)}
                >
                  <Text style={styles.rerecordButtonText}>Re-record</Text>
                </TouchableOpacity>
              </View>
            )}
            
            <Text style={styles.recordingInstructions}>
              {!selectedPatient
                ? 'Select a patient to start recording'
                : !recordingUri
                ? 'Tap to start recording the encounter'
                : 'Recording saved successfully'}
            </Text>
          </View>
        </View>

        {/* Notes Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Additional Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              placeholder="Enter additional notes"
              multiline
              numberOfLines={4}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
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
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
  },
  saveButton: {
    backgroundColor: SEMANTIC_COLORS.info,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveButtonDisabled: {
    backgroundColor: SEMANTIC_COLORS.textDisabled,
  },
  saveButtonText: {
    color: SEMANTIC_COLORS.textInverse,
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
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
  patientSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  selectedPatient: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  patientAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: SEMANTIC_COLORS.info,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  patientName: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textPrimary,
    fontWeight: '600',
  },
  placeholderText: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textTertiary,
  },
  patientList: {
    marginTop: 8,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  patientOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: SEMANTIC_COLORS.borderLight,
  },
  patientOptionText: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textPrimary,
  },
  recordingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: SEMANTIC_COLORS.info,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  recordingButton: {
    backgroundColor: SEMANTIC_COLORS.error,
  },
  recordingComplete: {
    alignItems: 'center',
    marginBottom: 16,
  },
  recordingCompleteText: {
    fontSize: 16,
    color: SEMANTIC_COLORS.success,
    fontWeight: '600',
    marginTop: 8,
  },
  rerecordButton: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
  },
  rerecordButtonText: {
    color: SEMANTIC_COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  recordingInstructions: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: SEMANTIC_COLORS.textPrimary,
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  addPatientButton: {
    backgroundColor: SEMANTIC_COLORS.info,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  addPatientButtonText: {
    color: SEMANTIC_COLORS.textInverse,
    fontSize: 14,
    fontWeight: '600',
  },
})

export default NewEncounterScreen
