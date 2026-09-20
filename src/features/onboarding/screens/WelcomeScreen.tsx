import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { theme } from '@/components/ui/theme';
import type { AuthStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <Screen edges={['top', 'bottom']} style={styles.screen}>
      <View style={styles.hero}>
        <LinearGradient
          colors={theme.gradient.brand}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.badge}
        >
          <Text style={styles.badgeText}>CREW BATTLES · LOOT DROPS · RIVALRIES</Text>
        </LinearGradient>

        <Text style={styles.title}>CREWRUN</Text>
        <Text style={styles.subtitle}>
          Pool kilometers with your crew, chase GPS loot across the city, and climb from your block to your metro.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button label="Create account" onPress={() => navigation.navigate('SignUp')} />
        <Button label="I have an account" variant="secondary" onPress={() => navigation.navigate('SignIn')} style={styles.secondaryBtn} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { justifyContent: 'space-between' },
  hero: { flex: 1, justifyContent: 'center' },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing(3),
    paddingVertical: theme.spacing(1.5),
    borderRadius: theme.radius.pill,
    marginBottom: theme.spacing(5),
  },
  badgeText: {
    color: theme.colors.bg,
    fontFamily: theme.font.family.bodyHeavy,
    fontSize: theme.font.size.xs,
    letterSpacing: 0.5,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.font.family.display,
    fontSize: 72,
    lineHeight: 72,
    letterSpacing: 1,
    marginBottom: theme.spacing(4),
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontFamily: theme.font.family.body,
    fontSize: theme.font.size.lg,
    lineHeight: 24,
  },
  actions: { paddingBottom: theme.spacing(4) },
  secondaryBtn: { marginTop: theme.spacing(3) },
});
