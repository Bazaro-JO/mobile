import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/useTheme';

export function ProductSkeleton() {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={[styles.image, { backgroundColor: theme.surfaceMuted }]} />
      <View style={styles.body}>
        <View style={[styles.lineShort, { backgroundColor: theme.surfaceMuted }]} />
        <View style={[styles.lineLong, { backgroundColor: theme.surfaceMuted }]} />
        <View style={[styles.linePrice, { backgroundColor: theme.surfaceMuted }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    flex: 1,
  },
  image: {
    width: '100%',
    aspectRatio: 0.85,
  },
  body: {
    padding: 10,
    gap: 8,
  },
  lineShort: {
    height: 10,
    width: '45%',
    borderRadius: 4,
  },
  lineLong: {
    height: 14,
    width: '88%',
    borderRadius: 4,
  },
  linePrice: {
    height: 16,
    width: '55%',
    borderRadius: 4,
    marginTop: 4,
  },
});
