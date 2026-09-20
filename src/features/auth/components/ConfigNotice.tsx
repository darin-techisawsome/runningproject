import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { theme } from '@/components/ui/theme';

export function ConfigNotice() {
  return (
    <Card accentColor={theme.colors.gold} style={styles.card}>
      <Text style={styles.title}>Auth backend not connected yet</Text>
      <Text style={styles.body}>
        Add your Firebase config values to .env, then restart the dev server. Until then, use Guest mode below to
        explore the app.
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: theme.spacing(4), backgroundColor: theme.colors.surfaceAlt },
  title: {
    color: theme.colors.gold,
    fontFamily: theme.font.family.bodyBold,
    fontSize: theme.font.size.sm,
    marginBottom: theme.spacing(1.5),
  },
  body: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.xs, lineHeight: 18 },
});
