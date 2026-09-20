import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { theme } from '@/components/ui/theme';
import { formatCountdown, formatKm } from '@/lib/format';
import type { CrewBattle } from '@/types/models';

export function ChallengeCard({ battle }: { battle: CrewBattle }) {
  const progress = battle.pooledMeters / battle.goalMeters;
  return (
    <Card style={styles.card}>
      <Text style={styles.title}>{battle.crew.name} — Weekly Crew Battle</Text>
      <ProgressBar
        progress={progress}
        valueLabel={`${formatKm(battle.pooledMeters)} / ${formatKm(battle.goalMeters, 0)}`}
        gradient
      />
      <Text style={styles.meta}>
        Rank #{battle.rank} of {battle.totalCrews} · ends in {formatCountdown(battle.endsAt)}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: theme.spacing(3) },
  title: { color: theme.colors.text, fontSize: theme.font.size.md, fontFamily: theme.font.family.bodyBold, marginBottom: theme.spacing(3) },
  meta: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.sm, marginTop: theme.spacing(2) },
});
