import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { useAuth } from '../hooks/useAuth'
import { SEMANTIC_COLORS } from '../constants/colors'

// Import screens (we'll create these next)
import LoadingScreen from '../screens/shared/LoadingScreen'
import SignInScreen from '../screens/auth/SignInScreen'
import SignUpScreen from '../screens/auth/SignUpScreen'
import DoctorDashboardScreen from '../screens/doctor/DoctorDashboardScreen'
import PatientsScreen from '../screens/doctor/PatientsScreen'
import EncountersScreen from '../screens/doctor/EncountersScreen'
import ProfileScreen from '../screens/doctor/ProfileScreen'
import AddPatientScreen from '../screens/doctor/AddPatientScreen'
import NewEncounterScreen from '../screens/doctor/NewEncounterScreen'
import PatientDetailsScreen from '../screens/doctor/PatientDetailsScreen'
import EncounterDetailsScreen from '../screens/doctor/EncounterDetailsScreen'
import ManagerDashboardScreen from '../screens/manager/ManagerDashboardScreen'
import DoctorsScreen from '../screens/manager/DoctorsScreen'
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen'

// Import icons
import { Ionicons } from '@expo/vector-icons'

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

// Doctor Stack Navigator
const DoctorStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="DoctorTabs" component={DoctorTabNavigator} />
      <Stack.Screen name="AddPatient" component={AddPatientScreen} />
      <Stack.Screen name="NewEncounter" component={NewEncounterScreen} />
      <Stack.Screen name="PatientDetails" component={PatientDetailsScreen} />
      <Stack.Screen name="EncounterDetails" component={EncounterDetailsScreen} />
    </Stack.Navigator>
  )
}

// Doctor Tab Navigator
const DoctorTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline'
          } else if (route.name === 'Patients') {
            iconName = focused ? 'people' : 'people-outline'
          } else if (route.name === 'Encounters') {
            iconName = focused ? 'medical' : 'medical-outline'
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline'
          } else {
            iconName = 'help-outline'
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
        tabBarActiveTintColor: SEMANTIC_COLORS.info,
        tabBarInactiveTintColor: SEMANTIC_COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
          borderTopColor: SEMANTIC_COLORS.borderLight,
        },
        headerStyle: {
          backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
        },
        headerTintColor: SEMANTIC_COLORS.textPrimary,
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DoctorDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen 
        name="Patients" 
        component={PatientsScreen}
        options={{ title: 'Patients' }}
      />
      <Tab.Screen 
        name="Encounters" 
        component={EncountersScreen}
        options={{ title: 'Encounters' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  )
}

// Manager Tab Navigator
const ManagerTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline'
          } else if (route.name === 'Doctors') {
            iconName = focused ? 'people' : 'people-outline'
          } else if (route.name === 'Analytics') {
            iconName = focused ? 'analytics' : 'analytics-outline'
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline'
          } else {
            iconName = 'help-outline'
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
        tabBarActiveTintColor: SEMANTIC_COLORS.info,
        tabBarInactiveTintColor: SEMANTIC_COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
          borderTopColor: SEMANTIC_COLORS.borderLight,
        },
        headerStyle: {
          backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
        },
        headerTintColor: SEMANTIC_COLORS.textPrimary,
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={ManagerDashboardScreen}
        options={{ title: 'Manager Dashboard' }}
      />
      <Tab.Screen 
        name="Doctors" 
        component={DoctorsScreen}
        options={{ title: 'Manage Doctors' }}
      />
      <Tab.Screen 
        name="Analytics" 
        component={ManagerDashboardScreen} // Placeholder
        options={{ title: 'Analytics' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ManagerDashboardScreen} // Placeholder
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  )
}

// Admin Tab Navigator
const AdminTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline'
          } else if (route.name === 'Users') {
            iconName = focused ? 'people-circle' : 'people-circle-outline'
          } else if (route.name === 'System') {
            iconName = focused ? 'settings' : 'settings-outline'
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline'
          } else {
            iconName = 'help-outline'
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
        tabBarActiveTintColor: SEMANTIC_COLORS.info,
        tabBarInactiveTintColor: SEMANTIC_COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
          borderTopColor: SEMANTIC_COLORS.borderLight,
        },
        headerStyle: {
          backgroundColor: SEMANTIC_COLORS.backgroundPrimary,
        },
        headerTintColor: SEMANTIC_COLORS.textPrimary,
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={AdminDashboardScreen}
        options={{ title: 'Admin Dashboard' }}
      />
      <Tab.Screen 
        name="Users" 
        component={AdminDashboardScreen} // Placeholder
        options={{ title: 'User Management' }}
      />
      <Tab.Screen 
        name="System" 
        component={AdminDashboardScreen} // Placeholder
        options={{ title: 'System Settings' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={AdminDashboardScreen} // Placeholder
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  )
}

// Main App Navigator
const AppNavigator = () => {
  const { loading, isAuthenticated, profile } = useAuth()

  if (loading) {
    return <LoadingScreen />
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!isAuthenticated ? (
          // Auth Stack
          <>
            <Stack.Screen name="SignIn" component={SignInScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
          </>
        ) : (
          // Main App Stack - Always render at least one screen
          <>
            {profile?.role === 'doctor' ? (
              <Stack.Screen name="DoctorApp" component={DoctorStackNavigator} />
            ) : profile?.role === 'manager' ? (
              <Stack.Screen name="ManagerApp" component={ManagerTabNavigator} />
            ) : profile?.role === 'admin' ? (
              <Stack.Screen name="AdminApp" component={AdminTabNavigator} />
            ) : (
              // Fallback for unknown roles or no profile
              <Stack.Screen name="DoctorApp" component={DoctorTabNavigator} />
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default AppNavigator
