import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import RankingScreen from '../screens/RankingScreen';
import MyListsScreen from '../screens/MyListsScreen';
import TiebreakerScreen from '../screens/TiebreakerScreen';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            backgroundColor: '#2a2440',
            borderTopColor: '#6d28d9',
            borderTopWidth: 2,
          },
          tabBarActiveTintColor: '#a78bfa',
          tabBarInactiveTintColor: '#6b7280',
          headerStyle: {
            backgroundColor: '#2a2440',
          },
          headerTintColor: '#f0e7ff',
        }}
      >
        <Tab.Screen
          name="Rank"
          component={RankingScreen}
          options={{
            tabBarLabel: 'Rank Movies',
            headerShown: false,
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 24, color }}>{'\u2B50'}</Text>
            ),
          }}
        />
        <Tab.Screen
          name="MyLists"
          component={MyListsScreen}
          options={{
            tabBarLabel: 'My Lists',
            headerShown: false,
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 24, color }}>{'\uD83D\uDCCB'}</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Tiebreaker"
          component={TiebreakerScreen}
          options={{
            tabBarLabel: 'Tiebreaker',
            headerShown: false,
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 24, color }}>{'\uD83C\uDFC6'}</Text>
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
