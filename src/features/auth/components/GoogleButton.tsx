import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/components/ui/theme';

export function GoogleButton({ onPress, loading, disabled }: { onPress: () => void; loading?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.button, (disabled || loading) && styles.disabled, pressed && styles.pressed]}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.bg} />
      ) : (
        <>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>G</Text>
          </View>
          <Text style={styles.label}>Continue with Google</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F3EC',
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing(3.5),
    gap: theme.spacing(2.5),
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  badge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#0B0E1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#F5F3EC', fontSize: 12, fontFamily: theme.font.family.bodyBold },
  label: { color: '#0B0E1A', fontSize: theme.font.size.lg, fontFamily: theme.font.family.bodyBold },
});
