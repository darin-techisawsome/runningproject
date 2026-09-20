import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/components/ui/theme';
import { useAuthStore } from '@/state/authStore';
import { useHomeFeed } from '../hooks/useHomeFeed';
import { MilestoneCard } from '../components/MilestoneCard';
import { TipCard } from '../components/TipCard';
import { ChallengeCard } from '../components/ChallengeCard';

export function HomeScreen() {
  const { user, milestones, tips, crewBattle, isLoading } = useHomeFeed();
  const goal = useAuthStore((s) => s.goal);

  if (isLoading || !user) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      </Screen>
    );
  }

  const showTipsFirst = goal === 'RESTARTING';

  return (
    <Screen>
      <FlatList
        data={milestones}
        keyExtractor={(m) => m.id}
        ListHeaderComponent={
          <View>
            <Text style={styles.greeting}>Hey {user.displayName.split(' ')[0]} 👋</Text>
            <Text style={styles.sub}>Level {user.level} · {user.totalXp.toLocaleString()} XP</Text>

            {showTipsFirst && tips[0] ? <TipCard tip={tips[0]} /> : null}
            {crewBattle ? <ChallengeCard battle={crewBattle} /> : null}
            {!showTipsFirst && tips[0] ? <TipCard tip={tips[0]} /> : null}

            <Text style={styles.sectionTitle}>Activity</Text>
          </View>
        }
        renderItem={({ item }) => <MilestoneCard event={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  greeting: { color: theme.colors.text, fontSize: theme.font.size.hero, fontFamily: theme.font.family.display, letterSpacing: 0.5, marginTop: theme.spacing(4) },
  sub: { color: theme.colors.textMuted, fontFamily: theme.font.family.bodyMedium, fontSize: theme.font.size.md, marginTop: theme.spacing(1), marginBottom: theme.spacing(5) },
  sectionTitle: {
    fontSize: theme.font.size.sm,
    fontFamily: theme.font.family.bodySemiBold,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing(2),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: { paddingBottom: theme.spacing(8) },
});
