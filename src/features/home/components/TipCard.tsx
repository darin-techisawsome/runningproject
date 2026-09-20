import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { theme } from '@/components/ui/theme';

export function TipCard({ tip }: { tip: string }) {
  return (
    <Card accentColor={theme.colors.accent} style={styles.card}>
      <Text style={styles.label}>GETTING STARTED</Text>
      <Text style={styles.tip}>{tip}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: theme.spacing(3), backgroundColor: theme.colors.accentMuted },
  label: {
    color: theme.colors.accent,
    fontFamily: theme.font.family.bodyHeavy,
    fontSize: theme.font.size.xs,
    letterSpacing: 0.6,
    marginBottom: theme.spacing(1.5),
  },
  tip: { color: theme.colors.text, fontFamily: theme.font.family.bodyMedium, fontSize: theme.font.size.md, lineHeight: 20 },
});
