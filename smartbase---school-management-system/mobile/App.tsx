import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Provider as PaperProvider } from 'react-native-paper';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import StudentDashboard from './src/screens/student/StudentDashboard';
import TeacherDashboard from './src/screens/teacher/TeacherDashboard';
import ParentDashboard from './src/screens/parent/ParentDashboard';
import AttendanceScreen from './src/screens/student/AttendanceScreen';
import GradesScreen from './src/screens/student/GradesScreen';
// NotificationsScreen removed - use web NotificationsPage instead

// Services
import { initializeWebSocket } from './src/services/websocket';
import { AuthContext } from './src/context/AuthContext';

const Stack = createStackNavigator();

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      const userData = await AsyncStorage.getItem('user');
      
      if (token && userData) {
        setUser(JSON.parse(userData));
        initializeWebSocket(token);
      }
    } catch (error) {
      console.error('Error checking auth:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (userData: any, tokens: any) => {
    await AsyncStorage.setItem('accessToken', tokens.accessToken);
    await AsyncStorage.setItem('refreshToken', tokens.refreshToken);
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    initializeWebSocket(tokens.accessToken);
  };

  const signOut = async () => {
    await AsyncStorage.removeItem('accessToken');
    await AsyncStorage.removeItem('refreshToken');
    await AsyncStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return null; // Or loading screen
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      <PaperProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Stack.Navigator>
            {!user ? (
              <Stack.Screen 
                name="Login" 
                component={LoginScreen}
                options={{ headerShown: false }}
              />
            ) : (
              <>
                {user.role === 'student' && (
                  <>
                    <Stack.Screen 
                      name="StudentDashboard" 
                      component={StudentDashboard}
                      options={{ title: 'Dashboard' }}
                    />
                    <Stack.Screen 
                      name="Attendance" 
                      component={AttendanceScreen}
                    />
                    <Stack.Screen 
                      name="Grades" 
                      component={GradesScreen}
                    />
                  </>
                )}
                {user.role === 'teacher' && (
                  <Stack.Screen 
                    name="TeacherDashboard" 
                    component={TeacherDashboard}
                    options={{ title: 'Dashboard' }}
                  />
                )}
                {user.role === 'parent' && (
                  <Stack.Screen 
                    name="ParentDashboard" 
                    component={ParentDashboard}
                    options={{ title: 'Dashboard' }}
                  />
                )}
                {/* Notifications screen removed - integrate web NotificationsPage or create new mobile version */}
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </AuthContext.Provider>
  );
}
