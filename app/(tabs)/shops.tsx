import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { BadgeCheck, Star, Store } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { shopApi } from '../../src/api/endpoints';
import type { Shop } from '../../src/api/types';
import { EmptyState } from '../../src/components/EmptyState';
import { SearchHeader } from '../../src/components/SearchHeader';
import { useTheme } from '../../src/theme/useTheme';

export default function ShopsScreen() {
  const theme = useTheme();
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['shops', 'list'],
    queryFn: () => shopApi.getShops(1, 30),
  });

  const shops: Shop[] = data?.data || [];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <SearchHeader />
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Verified Shops</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Explore independent brands & sellers on Bazaro-JO
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : shops.length === 0 ? (
        <EmptyState
          title="No shops available"
          description="Check back soon for verified Bazaro-JO storefronts."
          icon={<Store size={36} color={theme.primary} />}
          actionLabel="Retry"
          onAction={refetch}
        />
      ) : (
        <FlashList
          data={shops}
          keyExtractor={(item) => item._id}
          refreshing={isRefetching}
          onRefresh={refetch}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const shopName = item.name || item.title || 'Bazaro Shop';
            return (
              <Pressable
                onPress={() => router.push(`/shop/${item.slug}`)}
                style={({ pressed }) => [
                  styles.card,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    opacity: pressed ? 0.92 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.logoBox,
                    { backgroundColor: theme.surfaceMuted },
                  ]}
                >
                  {item.logo?.url ? (
                    <Image
                      source={{ uri: item.logo.url }}
                      style={styles.logoImg}
                      contentFit="cover"
                    />
                  ) : (
                    <Text style={[styles.initials, { color: theme.primary }]}>
                      {shopName.slice(0, 2).toUpperCase()}
                    </Text>
                  )}
                </View>

                <View style={styles.info}>
                  <View style={styles.nameRow}>
                    <Text style={[styles.shopName, { color: theme.text }]} numberOfLines={1}>
                      {shopName}
                    </Text>
                    <BadgeCheck size={15} color={theme.primary} />
                  </View>
                  <Text style={[styles.desc, { color: theme.textMuted }]} numberOfLines={2}>
                    {item.description || 'Curated products with fast delivery across Jordan.'}
                  </Text>
                </View>

                <View style={styles.ratingBox}>
                  <Star size={14} color={theme.secondary} fill={theme.secondary} />
                  <Text style={[styles.ratingVal, { color: theme.text }]}>
                    {(item.rating ?? 4.8).toFixed(1)}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12 },
  title: { fontSize: 20, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  logoBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImg: { width: '100%', height: '100%' },
  initials: { fontSize: 18, fontWeight: '800' },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  shopName: { fontSize: 15, fontWeight: '700' },
  desc: { fontSize: 12, marginTop: 3, lineHeight: 16 },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ratingVal: { fontSize: 13, fontWeight: '700' },
});
