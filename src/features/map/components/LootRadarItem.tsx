import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { theme } from '@/components/ui/theme';
import { formatCountdown } from '@/lib/format';
import type { LootBox, LootRarity } from '@/types/models';

export const RARITY_COLOR: Record<LootRarity, string> = {
  COMMON: theme.colors.common,
  RARE: theme.colors.rare,
  EPIC: theme.colors.epic,
  LEGENDARY: theme.colors.legendary,
};

const TYPE_ICON: Record<LootBox['type'], string> = {
  COSMETIC: '🎨',
  XP_BOOST: '⚡',
  CHALLENGE_TOKEN: '🎟️',
};

export const CLAIM_RADIUS_M = 30;

export function LootRadarItem({ loot, onClaim }: { loot: LootBox; onClaim: (id: string) => void }) {
  const inRange = loot.distanceMeters <= CLAIM_RADIUS_M;
  const color = RARITY_COLOR[loot.rarity];

  return (
    <Card accentColor={color} style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.icon}>{TYPE_ICON[loot.type]}</Text>
        <View style={styles.info}>
          <Text style={[styles.rarity, { color }]}>{loot.rarity}</Text>
          <Text style={styles.meta}>
            {loot.distanceMeters < 1000
              ? `${Math.round(loot.distanceMeters)} m away`
              : `${(loot.distanceMeters / 1000).toFixed(1)} km away`}
            {' · expires in '}
            {formatCountdown(loot.expiresAt)}
          </Text>
          {loot.benefitsClubId ? <Text style={styles.clubBenefit}>Benefits your club</Text> : null}
        </View>
        <Button
          label={inRange ? 'Claim' : 'Locked'}
          variant={inRange ? 'primary' : 'secondary'}
          disabled={!inRange}
          onPress={() => onClaim(loot.id)}
          style={styles.claimBtn}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: theme.spacing(3) },
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing(3) },
  icon: { fontSize: 24 },
  info: { flex: 1 },
  rarity: { fontSize: theme.font.size.sm, fontFamily: theme.font.family.bodyHeavy, letterSpacing: 0.5 },
  meta: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.xs, marginTop: theme.spacing(1) },
  clubBenefit: { color: theme.colors.accent, fontSize: theme.font.size.xs, marginTop: theme.spacing(1), fontFamily: theme.font.family.bodyMedium },
  claimBtn: { paddingHorizontal: theme.spacing(4), paddingVertical: theme.spacing(2) },
});
