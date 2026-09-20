import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from './theme';

type Props = {
  progress: number; // 0..1
  label?: string;
  valueLabel?: string;
  color?: string;
  height?: number;
  /** Use the signature brand gradient instead of a flat color fill. */
  gradient?: boolean;
};

export function ProgressBar({ progress, label, valueLabel, color = theme.colors.accent, height = 14, gradient }: Props) {
  const clamped = Math.max(0, Math.min(progress, 1));
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(clamped, { duration: 600 });
  }, [clamped]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));

  return (
    <View>
      {(label || valueLabel) && (
        <View style={styles.labelRow}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {valueLabel ? <Text style={styles.value}>{valueLabel}</Text> : null}
        </View>
      )}
      <View style={[styles.track, { height, borderRadius: height / 2 }]}>
        <Animated.View style={[styles.fillWrap, { borderRadius: height / 2 }, fillStyle]}>
          {gradient ? (
            <LinearGradient
              colors={theme.gradient.brand}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.fillInner}
            />
          ) : (
            <View style={[styles.fillInner, { backgroundColor: color }]} />
          )}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing(2),
  },
  label: { color: theme.colors.textMuted, fontFamily: theme.font.family.bodyMedium, fontSize: theme.font.size.sm },
  value: { color: theme.colors.text, fontFamily: theme.font.family.bodyHeavy, fontSize: theme.font.size.md },
  track: { backgroundColor: theme.colors.bg, overflow: 'hidden' },
  fillWrap: { height: '100%', overflow: 'hidden' },
  fillInner: { flex: 1 },
});
