import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/ui/Avatar';
import { RoleBadge } from '@/components/ui/RoleBadge';
import { theme } from '@/components/ui/theme';
import { formatKm } from '@/lib/format';
import type { CrewMemberStat } from '@/types/models';

export function CrewMemberRow({ member, position }: { member: CrewMemberStat; position: number }) {
  const isCaptain = member.role === 'CAPTAIN';

  return (
    <View style={[styles.row, isCaptain && styles.captainRow]}>
      <Text style={styles.pos}>{position}</Text>
      <Avatar
        name={member.displayName}
        uri={member.avatarUrl}
        size={44}
        ringColor={isCaptain ? theme.colors.gold : undefined}
        style={styles.avatar}
      />
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {member.displayName}
          </Text>
          <RoleBadge role={member.role} />
        </View>
        <Text style={styles.meters}>{formatKm(member.meters)} this week</Text>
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
  captainRow: { borderColor: theme.colors.gold, borderWidth: 1.5 },
  pos: { width: 24, color: theme.colors.textMuted, fontFamily: theme.font.family.bodyBold, fontSize: theme.font.size.md },
  avatar: { marginHorizontal: theme.spacing(2.5) },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing(2) },
  name: { color: theme.colors.text, fontFamily: theme.font.family.bodyBold, fontSize: theme.font.size.md, flexShrink: 1 },
  meters: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.sm, marginTop: theme.spacing(0.5) },
});
