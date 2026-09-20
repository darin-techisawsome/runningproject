import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { theme } from '@/components/ui/theme';
import type { Achievement, AchievementCategory } from '@/types/models';

const CATEGORY_ICON: Record<AchievementCategory, string> = {
  SOCIAL: '🤝',
  DISTANCE: '🏃',
  CONSISTENCY: '📅',
  CLUB: '🏛️',
};

const CATEGORY_COLOR: Record<AchievementCategory, string> = {
  SOCIAL: theme.colors.violet,
  DISTANCE: theme.colors.accent,
  CONSISTENCY: theme.colors.pacerBlue,
  CLUB: theme.colors.gold,
};

export function AchievementCard({ achievement }: { achievement: Achievement }) {
  const done = achievement.progress >= 1;
  const accentColor = CATEGORY_COLOR[achievement.category];
  return (
    <Card accentColor={accentColor} style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.icon}>{CATEGORY_ICON[achievement.category]}</Text>
        <View style={styles.info}>
          <Text style={styles.title}>{achievement.title}</Text>
          <Text style={styles.desc}>{achievement.description}</Text>
          {!done && <ProgressBar progress={achievement.progress} color={accentColor} height={8} />}
          {done && <Text style={[styles.doneLabel, { color: accentColor }]}>Completed</Text>}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: theme.spacing(3) },
  row: { flexDirection: 'row', gap: theme.spacing(3) },
  icon: { fontSize: 24 },
  info: { flex: 1 },
  title: { color: theme.colors.text, fontFamily: theme.font.family.bodyBold, fontSize: theme.font.size.md, marginBottom: theme.spacing(1) },
  desc: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.sm, marginBottom: theme.spacing(2) },
  doneLabel: { fontFamily: theme.font.family.bodyBold, fontSize: theme.font.size.xs },
});
