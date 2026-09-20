import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '@/components/ui/theme';
import { formatDuration, formatKm, formatPace, formatRelativeTime } from '@/lib/format';
import type { RunSummary } from '@/types/models';

export function RunSummaryRow({ run }: { run: RunSummary }) {
  return (
    <View style={styles.row}>
      <View>
        <Text style={styles.distance}>{formatKm(run.distanceMeters)}</Text>
        <Text style={styles.time}>{formatRelativeTime(run.startedAt)}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.meta}>{formatDuration(run.durationSec)} · {formatPace(run.avgPaceSecPerKm)}</Text>
        <Text style={styles.points}>+{run.points} pts</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing(3),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  distance: { color: theme.colors.text, fontFamily: theme.font.family.bodyBold, fontSize: theme.font.size.md },
  time: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.xs, marginTop: theme.spacing(0.5) },
  right: { alignItems: 'flex-end' },
  meta: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.sm },
  points: { color: theme.colors.accent, fontFamily: theme.font.family.bodyBold, fontSize: theme.font.size.sm, marginTop: theme.spacing(0.5) },
});
