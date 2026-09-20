import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { theme } from '@/components/ui/theme';
import { useAuthStore } from '@/state/authStore';
import type { AuthStackParamList } from '@/navigation/types';
import type { RunnerGoal } from '@/types/models';

type Props = NativeStackScreenProps<AuthStackParamList, 'GoalSelect'>;

const GOALS: { key: RunnerGoal; title: string; description: string; accent: string }[] = [
  { key: 'COMPETITIVE', title: 'Competitive', description: 'Crew battles, rivalries, and leaderboards.', accent: theme.colors.accent },
  { key: 'SOCIAL', title: 'Social', description: 'Community, connections, and group runs.', accent: theme.colors.violet },
  { key: 'RESTARTING', title: 'Re-starting', description: 'A chill on-ramp back into running.', accent: theme.colors.pacerBlue },
];

export function GoalSelectScreen(_props: Props) {
  const [selected, setSelected] = useState<RunnerGoal | null>(null);
  const setGoal = useAuthStore((s) => s.setGoal);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);

  const handleContinue = () => {
    if (!selected) return;
    setGoal(selected);
    completeOnboarding();
  };

  return (
    <Screen>
      <Text style={styles.heading}>What brings you to CrewRun?</Text>
      <Text style={styles.sub}>We'll tailor your home feed and club recommendations.</Text>

      <View style={styles.list}>
        {GOALS.map((g) => (
          <Pressable key={g.key} onPress={() => setSelected(g.key)}>
            <Card accentColor={g.accent} highlighted={selected === g.key} style={styles.option}>
              <Text style={styles.optionTitle}>{g.title}</Text>
              <Text style={styles.optionDesc}>{g.description}</Text>
            </Card>
          </Pressable>
        ))}
      </View>

      <Button label="Continue" onPress={handleContinue} disabled={!selected} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    color: theme.colors.text,
    fontFamily: theme.font.family.display,
    fontSize: theme.font.size.hero,
    letterSpacing: 0.5,
    marginTop: theme.spacing(4),
  },
  sub: {
    color: theme.colors.textMuted,
    fontFamily: theme.font.family.body,
    fontSize: theme.font.size.md,
    marginTop: theme.spacing(2),
    marginBottom: theme.spacing(6),
  },
  list: { flex: 1, gap: theme.spacing(3) },
  option: { marginBottom: theme.spacing(3) },
  optionTitle: { color: theme.colors.text, fontFamily: theme.font.family.bodyBold, fontSize: theme.font.size.lg, marginBottom: theme.spacing(1) },
  optionDesc: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.sm },
});
