import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/components/ui/theme';
import type { LeaderboardTier } from '@/lib/api/client';

const TIERS: { key: LeaderboardTier; label: string }[] = [
  { key: 'CREW', label: 'Crew' },
  { key: 'CLUB', label: 'Club' },
  { key: 'CITY', label: 'City' },
  { key: 'METRO', label: 'Metro' },
];

export function TierSwitcher({ value, onChange }: { value: LeaderboardTier; onChange: (t: LeaderboardTier) => void }) {
  return (
    <View style={styles.wrap}>
      {TIERS.map((t) => {
        const active = t.key === value;
        return (
          <Pressable key={t.key} onPress={() => onChange(t.key)} style={[styles.pill, active && styles.pillActive]}>
            <Text style={[styles.label, active && styles.labelActive]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.pill,
    padding: theme.spacing(1),
    marginBottom: theme.spacing(4),
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  pill: { flex: 1, paddingVertical: theme.spacing(2.5), borderRadius: theme.radius.pill, alignItems: 'center' },
  pillActive: { backgroundColor: theme.colors.accent },
  label: { color: theme.colors.textMuted, fontSize: theme.font.size.sm, fontFamily: theme.font.family.bodyBold },
  labelActive: { color: theme.colors.bg },
});
