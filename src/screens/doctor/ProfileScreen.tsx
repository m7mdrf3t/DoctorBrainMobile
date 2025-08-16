import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Switch,
} from 'react-native'
import { SEMANTIC_COLORS } from '../../constants/colors'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../hooks/useAuth'
import * as LocalAuthentication from 'expo-local-authentication'

const ProfileScreen = () => {
  const { profile, signOut, updateProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [biometricEnabled, setBiometricEnabled] = useState(false)
  const [formData, setFormData] = useState({
    fullName: profile?.full_name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
  })

  const handleSave = async () => {
    try {
      const { error } = await updateProfile({
        full_name: formData.fullName,
        phone: formData.phone,
      })

      if (error) {
        Alert.alert('Error', error.message || 'Failed to update profile')
      } else {
        Alert.alert('Success', 'Profile updated successfully')
        setIsEditing(false)
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile')
    }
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
              Alert.alert('Error', 'Failed to sign out')
            }
          },
        },
      ]
    )
  }

  const toggleBiometric = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync()
      const isEnrolled = await LocalAuthentication.isEnrolledAsync()

      if (!hasHardware || !isEnrolled) {
        Alert.alert('Biometric Not Available', 'Biometric authentication is not available on this device')
        return
      }

      setBiometricEnabled(!biometricEnabled)
    } catch (error) {
      Alert.alert('Error', 'Failed to configure biometric authentication')
    }
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.profileImage}>
          <Ionicons name="person" size={40} color={SEMANTIC_COLORS.textInverse} />
        </View>
        <Text style={styles.name}>{profile?.full_name}</Text>
        <Text style={styles.role}>Doctor</Text>
      </View>

      {/* Profile Information */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditing(!isEditing)}
          >
            <Ionicons
              name={isEditing ? 'close' : 'create-outline'}
              size={20}
              color={SEMANTIC_COLORS.info}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
            <Text style={styles.infoLabel}>Full Name</Text>
          </View>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={formData.fullName}
              onChangeText={(text) => setFormData({ ...formData, fullName: text })}
              placeholder="Enter full name"
            />
          ) : (
            <Text style={styles.infoValue}>{profile?.full_name}</Text>
          )}
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
            <Text style={styles.infoLabel}>Email</Text>
          </View>
          <Text style={styles.infoValue}>{profile?.email}</Text>
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
            <Text style={styles.infoLabel}>Phone</Text>
          </View>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              placeholder="Enter phone number"
              keyboardType="phone-pad"
            />
          ) : (
            <Text style={styles.infoValue}>{profile?.phone || 'Not provided'}</Text>
          )}
        </View>

        {isEditing && (
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Settings</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="finger-print" size={20} color={SEMANTIC_COLORS.textSecondary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Biometric Authentication</Text>
              <Text style={styles.settingDescription}>Use fingerprint or face ID to sign in</Text>
            </View>
          </View>
          <Switch
            value={biometricEnabled}
            onValueChange={toggleBiometric}
            trackColor={{ false: SEMANTIC_COLORS.borderMain, true: SEMANTIC_COLORS.info }}
            thumbColor={biometricEnabled ? SEMANTIC_COLORS.textInverse : SEMANTIC_COLORS.textSecondary}
          />
        </View>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="notifications-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Notifications</Text>
              <Text style={styles.settingDescription}>Manage notification preferences</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={SEMANTIC_COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="shield-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Privacy & Security</Text>
              <Text style={styles.settingDescription}>Manage your privacy settings</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={SEMANTIC_COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Account Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="help-circle-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Help & Support</Text>
              <Text style={styles.settingDescription}>Get help and contact support</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={SEMANTIC_COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="document-text-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Terms of Service</Text>
              <Text style={styles.settingDescription}>Read our terms and conditions</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={SEMANTIC_COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="information-circle-outline" size={20} color={SEMANTIC_COLORS.textSecondary} />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>About</Text>
              <Text style={styles.settingDescription}>App version and information</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={SEMANTIC_COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={SEMANTIC_COLORS.error} />
          <Text style={styles.logoutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
  },
  header: {
    alignItems: 'center',
    padding: 40,
    paddingTop: 60,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: SEMANTIC_COLORS.info,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 4,
  },
  role: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textSecondary,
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
  editButton: {
    padding: 8,
  },
  infoContainer: {
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
    marginLeft: 8,
  },
  infoValue: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textPrimary,
    marginLeft: 28,
  },
  input: {
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.borderMain,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: SEMANTIC_COLORS.textPrimary,
    marginLeft: 28,
    backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
  },
  saveButton: {
    backgroundColor: SEMANTIC_COLORS.info,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    color: SEMANTIC_COLORS.textInverse,
    fontSize: 16,
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: SEMANTIC_COLORS.borderLight,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: SEMANTIC_COLORS.textPrimary,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: SEMANTIC_COLORS.textSecondary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: SEMANTIC_COLORS.backgroundSecondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: SEMANTIC_COLORS.error,
  },
  logoutButtonText: {
    color: SEMANTIC_COLORS.error,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
})

export default ProfileScreen
