import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '@/components/ui/theme';
import { formatKm, formatPoints } from '@/lib/format';
import type { LeaderboardEntry } from '@/types/models';

export function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
  return (
    <View style={[styles.row, entry.isSelf && styles.selfRow]}>
      <Text style={[styles.rank, entry.rank <= 3 && styles.topRank]}>{entry.rank}</Text>
      <Text style={styles.name} numberOfLines={1}>
        {entry.name}
      </Text>
      <View style={styles.stats}>
        <Text style={styles.meters}>{formatKm(entry.meters, 0)}</Text>
        <Text style={styles.points}>{formatPoints(entry.points)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing(3),
    paddingHorizontal: theme.spacing(3),
    marginBottom: theme.spacing(2),
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selfRow: { borderColor: theme.colors.accent },
  rank: { width: 28, color: theme.colors.textMuted, fontFamily: theme.font.family.display, fontSize: theme.font.size.xl },
  topRank: { color: theme.colors.gold },
  name: { flex: 1, color: theme.colors.text, fontFamily: theme.font.family.bodyMedium, fontSize: theme.font.size.md },
  stats: { alignItems: 'flex-end' },
  meters: { color: theme.colors.text, fontFamily: theme.font.family.bodyBold, fontSize: theme.font.size.md },
  points: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.xs, marginTop: theme.spacing(0.5) },
});
