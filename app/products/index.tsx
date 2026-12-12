import { MarketText as Text } from '../../src/components/MarketText';
import { useCopy } from '../../src/i18n/useCopy';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ArrowUpDown } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalogApi } from '../../src/api/endpoints';
import { EmptyState } from '../../src/components/EmptyState';
import { ProductCard } from '../../src/components/ProductCard';
import { useTheme } from '../../src/theme/useTheme';

type SortKey = 'newest' | 'top' | 'price_asc' | 'price_desc';

export default function ProductsScreen() {
  const theme = useTheme();
  const t = useCopy();
  const params = useLocalSearchParams<{
    category?: string;
    subcategory?: string;
    childcategory?: string;
    brand?: string;
    shop?: string;
    isFeatured?: string;
    title?: string;
  }>();

  const [sort, setSort] = useState<SortKey>('newest');

  const sortParams = useMemo(() => {
    if (sort === 'top') return { top: '-1' };
    if (sort === 'price_asc') return { price: '1' };
    if (sort === 'price_desc') return { price: '-1' };
    return { date: '-1' };
  }, [sort]);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } =
    useInfiniteQuery({
      queryKey: ['products', params, sort],
      initialPageParam: 1,
      queryFn: ({ pageParam }) =>
        catalogApi.getProducts({
          page: pageParam,
          limit: 16,
          category: params.category,
          subcategory: params.subcategory,
          childcategory: params.childcategory,
          brand: params.brand,
          shop: params.shop,
          isFeatured: params.isFeatured,
          ...sortParams,
        }),
      getNextPageParam: (lastPage, allPages) => {
        const loaded = allPages.reduce((sum, p) => sum + p.data.length, 0);
        return loaded < (lastPage.total || 0) ? allPages.length + 1 : undefined;
      },
    });

  const products = useMemo(
    () => data?.pages.flatMap((p) => p.data) || [],
    [data]
  );

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: 'newest', label: t("Newest") },
    { key: 'top', label: t("Top Rated") },
    { key: 'price_asc', label: t("Price: Low \u2192 High") },
    { key: 'price_desc', label: t("Price: High \u2192 Low") },
  ];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
          {params.title || t("All Products")}
        </Text>
      </View>

      <View style={styles.sortBar}>
        <ArrowUpDown size={14} color={theme.textMuted} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {sortOptions.map((opt) => {
            const active = sort === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setSort(opt.key)}
                style={[
                  styles.sortChip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sortText,
                    { color: active ? '#FFFFFF' : theme.text },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : products.length === 0 ? (
        <EmptyState
          title={t("No products found")}
          description={t("Try clearing filters or browsing another category.")}
          actionLabel={t("Refresh")}
          onAction={refetch}
        />
      ) : (
        <FlashList
          data={products}
          numColumns={2}
          keyExtractor={(item) => item._id}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ paddingTop: 6, paddingBottom: 24 }}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator style={{ marginVertical: 16 }} color={theme.primary} />
            ) : null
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
  title: { fontSize: 18, fontWeight: '800', flex: 1 },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  sortText: { fontSize: 12, fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
