import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { theme } from '@/components/ui/theme';
import type { MainTabParamList } from './types';
import { HomeScreen } from '@/features/home/screens/HomeScreen';
import { MapScreen } from '@/features/map/screens/MapScreen';
import { CrewBattleLeaderboardScreen } from '@/features/crews/screens/CrewBattleLeaderboardScreen';
import { LeaderboardScreen } from '@/features/leaderboard/screens/LeaderboardScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const ICONS: Record<keyof MainTabParamList, string> = {
  Home: '🏠',
  Map: '🗺️',
  Crews: '⚔️',
  Leaderboards: '🏆',
  Profile: '👤',
};

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border },
        tabBarLabelStyle: { fontFamily: theme.font.family.bodySemiBold, fontSize: theme.font.size.xs },
        tabBarIcon: () => <Text style={{ fontSize: 18 }}>{ICONS[route.name as keyof MainTabParamList]}</Text>,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Map" component={MapScreen} options={{ title: 'Track' }} />
      <Tab.Screen name="Crews" component={CrewBattleLeaderboardScreen} options={{ title: 'Crews' }} />
      <Tab.Screen name="Leaderboards" component={LeaderboardScreen} options={{ title: 'Ranks' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
