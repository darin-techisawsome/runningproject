import React, { PropsWithChildren } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { theme } from './theme';

type Props = PropsWithChildren<{
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  scroll?: boolean;
}>;

export function Screen({ children, edges = ['top', 'bottom'], style }: Props) {
  return (
    <SafeAreaView edges={edges} style={[styles.container, style]}>
      <View style={styles.inner}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  inner: { flex: 1, paddingHorizontal: theme.spacing(4) },
});
