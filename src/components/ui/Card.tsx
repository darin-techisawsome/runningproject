import React, { PropsWithChildren } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { theme } from './theme';

type Props = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  highlighted?: boolean;
  /** Signature left accent bar — used for role/rarity/category coding instead of a full border. */
  accentColor?: string;
}>;

export function Card({ children, style, highlighted, accentColor }: Props) {
  return (
    <View
      style={[
        styles.card,
        highlighted && styles.highlighted,
        accentColor ? { borderLeftWidth: 3, borderLeftColor: accentColor } : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing(4),
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  highlighted: {
    borderColor: theme.colors.accent,
  },
});
