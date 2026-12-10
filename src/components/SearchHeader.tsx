import { router } from 'expo-router';
import { Search, ShoppingBag, SlidersHorizontal } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getCartTotals, useCartStore } from '../store/useCartStore';
import { useTheme } from '../theme/useTheme';

export function SearchHeader() {
  const theme = useTheme();
  const items = useCartStore((s) => s.items);
  const { itemCount } = getCartTotals(items, 0, null);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          <View style={[styles.logoPill, { backgroundColor: theme.primary }]}>
            <Text style={styles.logoText}>BAZARO</Text>
          </View>
          <Text style={[styles.countryTag, { color: theme.secondary }]}>JO</Text>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)/cart')}
          style={styles.cartBtn}
          hitSlop={8}
        >
          <ShoppingBag size={22} color={theme.text} />
          {itemCount > 0 && (
            <View style={[styles.badge, { backgroundColor: theme.danger }]}>
              <Text style={styles.badgeText}>{itemCount > 99 ? '99+' : itemCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <Pressable
        onPress={() => router.push('/search')}
        style={[
          styles.searchBar,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Search size={17} color={theme.textMuted} />
        <Text style={[styles.searchPlaceholder, { color: theme.textMuted }]}>
          Search products, brands, shops...
        </Text>
        <View style={[styles.filterPill, { backgroundColor: `${theme.primary}18` }]}>
          <SlidersHorizontal size={13} color={theme.primary} />
          <Text style={[styles.filterText, { color: theme.primary }]}>Filter</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  logoPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  countryTag: {
    fontSize: 13,
    fontWeight: '800',
  },
  cartBtn: {
    position: 'relative',
    padding: 4,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 13,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  filterText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
