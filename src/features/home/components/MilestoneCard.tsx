import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { theme } from '@/components/ui/theme';
import { formatRelativeTime } from '@/lib/format';
import type { MilestoneEvent } from '@/types/models';

export function MilestoneCard({ event }: { event: MilestoneEvent }) {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.icon}>{event.type === 'MILESTONE' ? '🎉' : 'ℹ️'}</Text>
        <View style={styles.textWrap}>
          <Text style={styles.body}>{event.body}</Text>
          <Text style={styles.time}>{formatRelativeTime(event.createdAt)}</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: theme.spacing(3) },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing(3) },
  icon: { fontSize: 20 },
  textWrap: { flex: 1 },
  body: { color: theme.colors.text, fontSize: theme.font.size.md, fontFamily: theme.font.family.bodyMedium },
  time: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.xs, marginTop: theme.spacing(1) },
});
