import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { theme } from '@/components/ui/theme';

export function DeviceUnsupportedNotice() {
  return (
    <Screen>
      <Card accentColor={theme.colors.danger} style={styles.card}>
        <Text style={styles.title}>Phone required</Text>
        <Text style={styles.body}>
          GPS tracking and active run navigation are only available on mobile phones.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: theme.spacing(8) },
  title: {
    color: theme.colors.danger,
    fontFamily: theme.font.family.bodyBold,
    fontSize: theme.font.size.sm,
    marginBottom: theme.spacing(1.5),
  },
  body: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.xs, lineHeight: 18 },
});
