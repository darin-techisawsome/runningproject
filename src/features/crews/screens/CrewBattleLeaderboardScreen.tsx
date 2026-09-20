import React, { useMemo } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '@/components/ui/Screen';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { theme } from '@/components/ui/theme';
import { formatCountdown, formatKm } from '@/lib/format';
import { useCrewBattle } from '../hooks/useCrewBattle';
import { useRealtimeChannel } from '@/lib/realtime/useRealtimeChannel';
import { CrewMemberRow } from '../components/CrewMemberRow';

export function CrewBattleLeaderboardScreen() {
  const { data, isLoading } = useCrewBattle();
  useRealtimeChannel(`crew:${data?.crew.id ?? 'unknown'}`);

  const sortedMembers = useMemo(
    () => [...(data?.members ?? [])].sort((a, b) => b.meters - a.meters),
    [data?.members],
  );

  if (isLoading || !data) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      </Screen>
    );
  }

  const { crew, pooledMeters, goalMeters, rank, totalCrews, endsAt } = data;

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.crewName}>{crew.name}</Text>
        <LinearGradient colors={theme.gradient.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.rankPill}>
          <Text style={styles.rankText}>
            #{rank} / {totalCrews}
          </Text>
        </LinearGradient>
      </View>

      <View style={styles.progressCard}>
        <ProgressBar
          progress={pooledMeters / goalMeters}
          label="Crew Weekly Pool"
          valueLabel={`${formatKm(pooledMeters)} / ${formatKm(goalMeters, 0)}`}
          gradient
          height={16}
        />
        <Text style={styles.endsIn}>Battle ends in {formatCountdown(endsAt)}</Text>
      </View>

      <Text style={styles.sectionTitle}>Contributions</Text>
      <FlatList
        data={sortedMembers}
        keyExtractor={(m) => m.userId}
        renderItem={({ item, index }) => <CrewMemberRow member={item} position={index + 1} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: theme.spacing(4),
    marginBottom: theme.spacing(4),
  },
  crewName: { fontSize: theme.font.size.hero, fontFamily: theme.font.family.display, letterSpacing: 0.5, color: theme.colors.text },
  rankPill: { paddingHorizontal: theme.spacing(3), paddingVertical: theme.spacing(1.5), borderRadius: theme.radius.pill },
  rankText: { color: theme.colors.bg, fontFamily: theme.font.family.bodyHeavy, fontSize: theme.font.size.sm },
  progressCard: { backgroundColor: theme.colors.surface, borderRadius: theme.radius.md, padding: theme.spacing(4), marginBottom: theme.spacing(3), borderWidth: 1, borderColor: theme.colors.border },
  endsIn: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.xs, marginTop: theme.spacing(2) },
  sectionTitle: {
    fontSize: theme.font.size.sm,
    fontFamily: theme.font.family.bodySemiBold,
    color: theme.colors.textMuted,
    marginTop: theme.spacing(2),
    marginBottom: theme.spacing(2),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: { paddingBottom: theme.spacing(8) },
});
