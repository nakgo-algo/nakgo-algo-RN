import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../contexts/AuthContext'

import LoginScreen from '../screens/LoginScreen'
import MapScreen from '../screens/MapScreen'
import CheckScreen from '../screens/CheckScreen'
import CameraScreen from '../screens/CameraScreen'
import CommunityScreen from '../screens/CommunityScreen'
import ProfileScreen from '../screens/ProfileScreen'
import RegulationsScreen from '../screens/RegulationsScreen'
import FinesScreen from '../screens/FinesScreen'
import ReportScreen from '../screens/ReportScreen'

const Tab = createBottomTabNavigator()
const Stack = createNativeStackNavigator()

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0f172a',
          borderTopColor: '#1e293b',
          height: 85,
          paddingBottom: 25,
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#14b8a6',
        tabBarInactiveTintColor: '#64748b',
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'map'
          if (route.name === 'Map') iconName = 'map'
          else if (route.name === 'Check') iconName = 'checkmark-circle'
          else if (route.name === 'Camera') iconName = 'camera'
          else if (route.name === 'Community') iconName = 'chatbubbles'
          else if (route.name === 'Profile') iconName = 'person'
          return <Ionicons name={iconName} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="Map" component={MapScreen} options={{ tabBarLabel: '지도' }} />
      <Tab.Screen name="Check" component={CheckScreen} options={{ tabBarLabel: '위반판단' }} />
      <Tab.Screen name="Camera" component={CameraScreen} options={{ tabBarLabel: 'AI인식' }} />
      <Tab.Screen name="Community" component={CommunityScreen} options={{ tabBarLabel: '게시판' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: '프로필' }} />
    </Tab.Navigator>
  )
}

export default function AppNavigator() {
  const { isLoggedIn, isLoading } = useAuth()

  if (isLoading) return null

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isLoggedIn ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Regulations" component={RegulationsScreen} />
            <Stack.Screen name="Fines" component={FinesScreen} />
            <Stack.Screen name="Report" component={ReportScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}
