import { FlashList } from '@shopify/flash-list';
import { useQueries } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Sparkles, Truck, ShieldCheck, Zap } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { homeApi } from '../../src/api/endpoints';
import type { Category, Product } from '../../src/api/types';
import { ProductCard } from '../../src/components/ProductCard';
import { ProductSkeleton } from '../../src/components/ProductSkeleton';
import { SearchHeader } from '../../src/components/SearchHeader';
import { SectionHeader } from '../../src/components/SectionHeader';
import { useTheme } from '../../src/theme/useTheme';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const theme = useTheme();
  const [selectedCat, setSelectedCat] = useState<string>('all');

  const results = useQueries({
    queries: [
      { queryKey: ['home', 'banners'], queryFn: homeApi.getBanners },
      { queryKey: ['home', 'categories'], queryFn: homeApi.getCategories },
      { queryKey: ['home', 'featured'], queryFn: homeApi.getFeaturedProducts },
      { queryKey: ['home', 'best-selling'], queryFn: homeApi.getBestSellingProducts },
      { queryKey: ['home', 'top'], queryFn: homeApi.getTopProducts },
      { queryKey: ['home', 'brands'], queryFn: homeApi.getBrands },
    ],
  });

  const [bannersQ, categoriesQ, featuredQ, bestSellingQ, topQ, brandsQ] = results;
  const isRefetching = results.some((r) => r.isRefetching);
  const isLoading = featuredQ.isLoading && bestSellingQ.isLoading;

  const categories: Category[] = categoriesQ.data || [];
  const featured: Product[] = featuredQ.data || [];
  const bestSelling: Product[] = bestSellingQ.data || [];
  const topProducts: Product[] = topQ.data || [];
  const banners = bannersQ.data || [];
  const brands = brandsQ.data || [];

  const gridProducts = useMemo(() => {
    const combined = [...featured, ...bestSelling, ...topProducts];
    const seen = new Set<string>();
    const unique: Product[] = [];
    for (const item of combined) {
      if (item?._id && !seen.has(item._id)) {
        seen.add(item._id);
        unique.push(item);
      }
    }
    if (selectedCat === 'all') return unique;
    return unique.filter(
      (p) =>
        p.category?.slug === selectedCat ||
        p.category?._id === selectedCat
    );
  }, [featured, bestSelling, topProducts, selectedCat]);

  const onRefresh = () => {
    results.forEach((r) => r.refetch());
  };

  const renderHeader = () => (
    <View>
      {/* Quick Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillRow}
      >
        <Pressable
          onPress={() => setSelectedCat('all')}
          style={[
            styles.pill,
            {
              backgroundColor: selectedCat === 'all' ? theme.primary : theme.surface,
              borderColor: selectedCat === 'all' ? theme.primary : theme.border,
            },
          ]}
        >
          <Text
            style={[
              styles.pillText,
              { color: selectedCat === 'all' ? '#FFFFFF' : theme.text },
            ]}
          >
            All Deals
          </Text>
        </Pressable>
        {categories.slice(0, 10).map((cat) => {
          const active = selectedCat === cat.slug;
          return (
            <Pressable
              key={cat._id}
              onPress={() => setSelectedCat(cat.slug)}
              style={[
                styles.pill,
                {
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: active ? '#FFFFFF' : theme.text },
                ]}
              >
                {cat.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Hero Banner Carousel */}
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.bannerScroll}
      >
        {banners.length > 0 ? (
          banners.map((b, idx) => (
            <Pressable
              key={b._id || idx}
              onPress={() => router.push('/products')}
              style={[styles.bannerCard, { width: width - 32 }]}
            >
              {b.image?.url ? (
                <Image
                  source={{ uri: b.image.url }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                />
              ) : (
                <LinearGradient
                  colors={[theme.primary, theme.primaryDark, theme.secondary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
              )}
              <View style={styles.bannerOverlay}>
                <View style={styles.bannerBadge}>
                  <Zap size={12} color="#FFFFFF" />
                  <Text style={styles.bannerBadgeText}>BAZARO JORDAN</Text>
                </View>
                <Text style={styles.bannerTitle} numberOfLines={2}>
                  {b.title || 'Discover Top Local & Global Brands'}
                </Text>
                <Text style={styles.bannerSub}>Shop Now · Fast Delivery Across Jordan</Text>
              </View>
            </Pressable>
          ))
        ) : (
          <Pressable
            onPress={() => router.push('/products')}
            style={[styles.bannerCard, { width: width - 32 }]}
          >
            <LinearGradient
              colors={[theme.primary, theme.primaryDark, theme.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.bannerOverlay}>
              <View style={styles.bannerBadge}>
                <Sparkles size={12} color="#FFFFFF" />
                <Text style={styles.bannerBadgeText}>NEW ARRIVALS · JORDAN</Text>
              </View>
              <Text style={styles.bannerTitle}>
                Shop Curated Fashion, Tech & Lifestyle
              </Text>
              <Text style={styles.bannerSub}>
                Pay with Cash on Delivery, Stripe, or PayPal
              </Text>
            </View>
          </Pressable>
        )}
      </ScrollView>

      {/* Value Props Strip */}
      <View
        style={[
          styles.trustStrip,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.trustItem}>
          <Truck size={15} color={theme.primary} />
          <Text style={[styles.trustText, { color: theme.text }]}>Fast JO Delivery</Text>
        </View>
        <View style={styles.trustItem}>
          <ShieldCheck size={15} color={theme.secondary} />
          <Text style={[styles.trustText, { color: theme.text }]}>Verified Shops</Text>
        </View>
        <View style={styles.trustItem}>
          <Zap size={15} color={theme.primary} />
          <Text style={[styles.trustText, { color: theme.text }]}>COD & Card</Text>
        </View>
      </View>

      {/* Visual Category Bubbles */}
      {categories.length > 0 && (
        <>
          <SectionHeader
            title="Shop by Category"
            onSeeAll={() => router.push('/(tabs)/categories')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catScroll}
          >
            {categories.slice(0, 10).map((cat) => (
              <Pressable
                key={cat._id}
                onPress={() =>
                  router.push({ pathname: '/products', params: { category: cat.slug } })
                }
                style={styles.catBubble}
              >
                <View
                  style={[
                    styles.catImgWrap,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  {cat.cover?.url ? (
                    <Image
                      source={{ uri: cat.cover.url }}
                      style={styles.catImg}
                      contentFit="cover"
                    />
                  ) : (
                    <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 16 }}>
                      {cat.name.slice(0, 2).toUpperCase()}
                    </Text>
                  )}
                </View>
                <Text
                  style={[styles.catLabel, { color: theme.text }]}
                  numberOfLines={2}
                >
                  {cat.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}

      {/* Featured Horizontal Carousel */}
      {featured.length > 0 && (
        <>
          <SectionHeader
            title="Flash & Featured"
            subtitle="Handpicked deals in JOD"
            onSeeAll={() =>
              router.push({ pathname: '/products', params: { isFeatured: 'true' } })
            }
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalProducts}
          >
            {featured.slice(0, 8).map((item) => (
              <View key={item._id} style={{ width: 165 }}>
                <ProductCard product={item} />
              </View>
            ))}
          </ScrollView>
        </>
      )}

      {/* Brands Strip */}
      {brands.length > 0 && (
        <>
          <SectionHeader title="Top Brands" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.brandScroll}
          >
            {brands.slice(0, 10).map((b) => (
              <Pressable
                key={b._id}
                onPress={() =>
                  router.push({ pathname: '/products', params: { brand: b.slug } })
                }
                style={[
                  styles.brandChip,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <Text style={[styles.brandName, { color: theme.text }]}>{b.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}

      <SectionHeader
        title="Recommended For You"
        subtitle="Best-selling & top-rated"
        onSeeAll={() => router.push('/products')}
      />
    </View>
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <SearchHeader />

      {isLoading ? (
        <ScrollView contentContainerStyle={styles.skeletonGrid}>
          {renderHeader()}
          <View style={styles.skelRow}>
            <ProductSkeleton />
            <ProductSkeleton />
          </View>
          <View style={styles.skelRow}>
            <ProductSkeleton />
            <ProductSkeleton />
          </View>
        </ScrollView>
      ) : (
        <FlashList
          data={gridProducts}
          numColumns={2}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              tintColor={theme.primary}
            />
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
  safe: {
    flex: 1,
  },
  pillRow: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  bannerScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  bannerCard: {
    height: 156,
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  bannerOverlay: {
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  bannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 6,
  },
  bannerBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 23,
  },
  bannerSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    marginTop: 4,
  },
  trustStrip: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  trustText: {
    fontSize: 11,
    fontWeight: '600',
  },
  catScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  catBubble: {
    width: 72,
    alignItems: 'center',
    gap: 6,
  },
  catImgWrap: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catImg: {
    width: '100%',
    height: '100%',
  },
  catLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  horizontalProducts: {
    paddingHorizontal: 16,
    gap: 10,
  },
  brandScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  brandChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  brandName: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 24,
  },
  skeletonGrid: {
    paddingBottom: 24,
  },
  skelRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
});
