import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { View, ActivityIndicator } from 'react-native';

// Screen Imports
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import MainTabNavigator from './MainTabNavigator';
import AdminLoginScreen from '../screens/AdminLoginScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import CreateTournamentScreen from '../screens/CreateTournamentScreen';
import TournamentDetailScreen from '../screens/TournamentDetailScreen';
import TournamentChatScreen from '../screens/TournamentChatScreen';
import AnnounceWinnerScreen from '../screens/AnnounceWinnerScreen';
import WinningsScreen from '../screens/WinningsScreen';

// Define the parameter list for each route
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: undefined;
  TournamentDetail: { tournamentId: number };
  TournamentChat: { tournamentId: number };
  Winnings: undefined;
  AdminLogin: undefined;
  AdminDashboard: undefined;
  CreateTournament: undefined;
  AnnounceWinner: { tournamentId: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Define screen stacks for different auth states
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
    <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
  </Stack.Navigator>
);

const AppStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Main" component={MainTabNavigator} />
    <Stack.Screen name="TournamentDetail" component={TournamentDetailScreen} />
    <Stack.Screen name="TournamentChat" component={TournamentChatScreen} />
    <Stack.Screen name="Winnings" component={WinningsScreen} />
  </Stack.Navigator>
);

// TODO: Implement a proper admin stack and admin auth state
const AdminStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
    <Stack.Screen name="CreateTournament" component={CreateTournamentScreen} />
    <Stack.Screen name="AnnounceWinner" component={AnnounceWinnerScreen} />
  </Stack.Navigator>
);


const AppNavigator = () => {
  const { user, loading } = useAuth(); // Use 'user' from our custom context

  // TODO: Add separate logic for admin session
  const adminSession = null;

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <AppStack /> : adminSession ? <AdminStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default AppNavigator;