import React from 'react';
import { Image, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { theme } from './theme';

type Props = {
  uri?: string;
  name: string;
  size?: number;
  ringColor?: string;
  style?: StyleProp<ViewStyle>;
};

export function Avatar({ uri, name, size = 44, ringColor, style }: Props) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <View
      style={[
        styles.wrap,
        dimension,
        ringColor ? { borderWidth: 2, borderColor: ringColor } : null,
        style,
      ]}
    >
      {uri ? (
        <Image source={{ uri }} style={[dimension]} />
      ) : (
        <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: theme.colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    color: theme.colors.textMuted,
    fontFamily: theme.font.family.bodyBold,
  },
});
