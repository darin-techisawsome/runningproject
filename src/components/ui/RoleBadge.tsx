import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from './theme';
import type { CrewRole } from '@/types/models';

const ROLE_STYLE: Record<CrewRole, { bg: string; icon: string }> = {
  CAPTAIN: { bg: theme.colors.gold, icon: '★' },
  PACER: { bg: theme.colors.pacerBlue, icon: '⚡' },
  WILDCARD: { bg: theme.colors.wildPurple, icon: '✦' },
};

export function RoleBadge({ role }: { role: CrewRole }) {
  const r = ROLE_STYLE[role];
  return (
    <View style={[styles.badge, { backgroundColor: r.bg }]}>
      <Text style={styles.text}>
        {r.icon} {role}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: theme.spacing(2), paddingVertical: theme.spacing(0.5), borderRadius: 6 },
  text: { color: theme.colors.bg, fontSize: theme.font.size.xs, fontFamily: theme.font.family.bodyHeavy, letterSpacing: 0.4 },
});
