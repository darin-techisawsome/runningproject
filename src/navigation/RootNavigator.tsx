import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { theme } from '@/components/ui/theme';
import { useAuthStore } from '@/state/authStore';
import { useAuthBootstrap } from '@/state/useAuthBootstrap';
import type { AuthStackParamList } from './types';
import { WelcomeScreen } from '@/features/onboarding/screens/WelcomeScreen';
import { SignInScreen } from '@/features/auth/screens/SignInScreen';
import { SignUpScreen } from '@/features/auth/screens/SignUpScreen';
import { GoalSelectScreen } from '@/features/onboarding/screens/GoalSelectScreen';
import { MainTabs } from './MainTabs';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: theme.colors.bg,
    card: theme.colors.surface,
    text: theme.colors.text,
    border: theme.colors.border,
    primary: theme.colors.accent,
  },
};

export function RootNavigator() {
  useAuthBootstrap();

  const initializing = useAuthStore((s) => s.initializing);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const hasOnboarded = useAuthStore((s) => s.hasOnboarded);

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.bg }}>
        <ActivityIndicator color={theme.colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {isAuthenticated && hasOnboarded ? (
        <MainTabs />
      ) : isAuthenticated ? (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="GoalSelect" component={GoalSelectScreen} />
        </AuthStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
          <AuthStack.Screen name="SignIn" component={SignInScreen} />
          <AuthStack.Screen name="SignUp" component={SignUpScreen} />
          <AuthStack.Screen name="GoalSelect" component={GoalSelectScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}
