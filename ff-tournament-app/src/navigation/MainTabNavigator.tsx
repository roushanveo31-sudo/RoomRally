import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import TournamentsScreen from '../screens/TournamentsScreen';
import MyTicketsScreen from '../screens/MyTicketsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import GlobalChatScreen from '../screens/GlobalChatScreen';

export type MainTabParamList = {
  Tournaments: undefined;
  GlobalChat: undefined;
  MyTickets: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        // Add styling here, e.g., dark theme
        headerShown: false,
      }}>
      <Tab.Screen name="Tournaments" component={TournamentsScreen} />
      <Tab.Screen name="GlobalChat" component={GlobalChatScreen} />
      <Tab.Screen name="MyTickets" component={MyTicketsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;