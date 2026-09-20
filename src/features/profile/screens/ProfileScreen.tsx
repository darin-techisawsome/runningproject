import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { theme } from '@/components/ui/theme';
import { api } from '@/lib/api/client';
import { formatKm } from '@/lib/format';
import { useAuthStore } from '@/state/authStore';
import { AchievementCard } from '../components/AchievementCard';
import { RunSummaryRow } from '../components/RunSummaryRow';

export function ProfileScreen() {
  const userQuery = useQuery({ queryKey: ['currentUser'], queryFn: api.getCurrentUser });
  const achievementsQuery = useQuery({ queryKey: ['achievements'], queryFn: api.getAchievements });
  const runsQuery = useQuery({ queryKey: ['recentRuns'], queryFn: api.getRecentRuns });
  const signOut = useAuthStore((s) => s.signOut);
  const authUser = useAuthStore((s) => s.user);
  const guestMode = useAuthStore((s) => s.guestMode);

  if (userQuery.isLoading || !userQuery.data) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      </Screen>
    );
  }

  const user = userQuery.data;
  const accountLabel = authUser?.email ?? (guestMode ? 'Guest session' : `@${user.username}`);

  return (
    <Screen>
      <FlatList
        data={achievementsQuery.data ?? []}
        keyExtractor={(a) => a.id}
        renderItem={({ item }) => <AchievementCard achievement={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Avatar name={user.displayName} uri={user.avatarUrl} size={72} ringColor={theme.colors.accent} />
              <View style={styles.headerInfo}>
                <Text style={styles.name}>{user.displayName}</Text>
                <Text style={styles.username}>{accountLabel}</Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <Card accentColor={theme.colors.accent} style={styles.stat}>
                <Text style={styles.statValue}>{user.level}</Text>
                <Text style={styles.statLabel}>Level</Text>
              </Card>
              <Card accentColor={theme.colors.violet} style={styles.stat}>
                <Text style={styles.statValue}>{user.totalXp.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Total XP</Text>
              </Card>
              <Card accentColor={theme.colors.pacerBlue} style={styles.stat}>
                <Text style={styles.statValue}>{formatKm(user.lifetimeMeters, 0)}</Text>
                <Text style={styles.statLabel}>Lifetime</Text>
              </Card>
            </View>

            <Text style={styles.sectionTitle}>Recent runs</Text>
            <Card style={styles.runsCard}>
              {(runsQuery.data ?? []).map((run) => (
                <RunSummaryRow key={run.id} run={run} />
              ))}
            </Card>

            <Text style={styles.sectionTitle}>Achievements</Text>
          </View>
        }
        ListFooterComponent={<Button label="Sign out" variant="secondary" onPress={signOut} style={styles.signOut} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: theme.spacing(4), marginBottom: theme.spacing(5) },
  headerInfo: { marginLeft: theme.spacing(4), flexShrink: 1 },
  name: { color: theme.colors.text, fontFamily: theme.font.family.display, fontSize: theme.font.size.xxl, letterSpacing: 0.5 },
  username: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.sm, marginTop: theme.spacing(0.5) },
  statsRow: { flexDirection: 'row', gap: theme.spacing(2.5), marginBottom: theme.spacing(5) },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { color: theme.colors.text, fontFamily: theme.font.family.display, fontSize: theme.font.size.xxl },
  statLabel: {
    color: theme.colors.textMuted,
    fontFamily: theme.font.family.bodySemiBold,
    fontSize: theme.font.size.xs,
    marginTop: theme.spacing(1),
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  runsCard: { marginBottom: theme.spacing(5) },
  sectionTitle: {
    fontSize: theme.font.size.sm,
    fontFamily: theme.font.family.bodySemiBold,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing(2),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: { paddingBottom: theme.spacing(8) },
  signOut: { marginTop: theme.spacing(2) },
});
