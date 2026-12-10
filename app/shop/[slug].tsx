import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, BadgeCheck, Star } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalogApi, shopApi } from '../../src/api/endpoints';
import { ProductCard } from '../../src/components/ProductCard';
import { useTheme } from '../../src/theme/useTheme';

export default function ShopDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const theme = useTheme();

  const { data: shop, isLoading: shopLoading } = useQuery({
    queryKey: ['shop', slug],
    queryFn: () => shopApi.getShopBySlug(String(slug)),
    enabled: Boolean(slug),
  });

  const { data: productsRes, isLoading: productsLoading } = useQuery({
    queryKey: ['shop-products', slug],
    queryFn: () => catalogApi.getProducts({ shop: String(slug), limit: 30 }),
    enabled: Boolean(slug),
  });

  const shopName = shop?.name || shop?.title || 'Shop';
  const products = productsRes?.data || [];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
          {shopName}
        </Text>
      </View>

      {shopLoading || productsLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <FlashList
          data={products}
          numColumns={2}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={
            <View
              style={[
                styles.shopCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={[styles.logoWrap, { backgroundColor: theme.surfaceMuted }]}>
                {shop?.logo?.url ? (
                  <Image
                    source={{ uri: shop.logo.url }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                  />
                ) : (
                  <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 18 }}>
                    {shopName.slice(0, 2).toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Text style={[styles.shopName, { color: theme.text }]}>{shopName}</Text>
                  <BadgeCheck size={16} color={theme.primary} />
                </View>
                <Text style={[styles.shopDesc, { color: theme.textMuted }]} numberOfLines={2}>
                  {shop?.description || 'Verified vendor on Bazaro-JO'}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Star size={14} color={theme.secondary} fill={theme.secondary} />
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>
                  {(shop?.rating ?? 4.8).toFixed(1)}
                </Text>
              </View>
            </View>
          }
          renderItem={({ item, index }) => (
            <View
              style={{
                flex: 1,
                paddingLeft: index % 2 === 0 ? 16 : 5,
                paddingRight: index % 2 === 0 ? 5 : 16,
                paddingBottom: 10,
              }}
            >
              <ProductCard product={item} />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  shopCard: {
    margin: 16,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopName: { fontSize: 16, fontWeight: '700' },
  shopDesc: { fontSize: 12, marginTop: 2 },
});
