import { useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalogApi, userApi } from '../../src/api/endpoints';
import type { ProductVariant } from '../../src/api/types';
import { ProductCard } from '../../src/components/ProductCard';
import { SectionHeader } from '../../src/components/SectionHeader';
import { useAuthStore } from '../../src/store/useAuthStore';
import { getCartTotals, useCartStore } from '../../src/store/useCartStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useTheme } from '../../src/theme/useTheme';
import { calcDiscountPercent, formatMoney } from '../../src/utils/currency';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const theme = useTheme();
  const currency = useSettingsStore((s) => s.currency);
  const rate = useSettingsStore((s) => s.rate);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const wishlistIds = useAuthStore((s) => s.wishlistIds);
  const toggleWishlistIdLocal = useAuthStore((s) => s.toggleWishlistIdLocal);

  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const { itemCount } = getCartTotals(items, 0, null);

  const { data: detail, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => catalogApi.getProductBySlug(String(slug)),
    enabled: Boolean(slug),
  });

  const product = detail?.data;
  const variants: ProductVariant[] = product?.variants || [];
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

  useEffect(() => {
    if (variants.length > 0 && !selectedVariant) {
      setSelectedVariant(variants[0]);
    }
  }, [variants, selectedVariant]);

  const { data: related = [] } = useQuery({
    queryKey: ['related-products', product?._id],
    queryFn: () => catalogApi.getRelatedProducts(product!._id),
    enabled: Boolean(product?._id),
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['reviews', product?._id],
    queryFn: () => userApi.getReviews(product!._id),
    enabled: Boolean(product?._id),
  });

  if (isLoading || !product) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeAreaView>
    );
  }

  const gallery =
    selectedVariant?.images && selectedVariant.images.length > 0
      ? selectedVariant.images
      : product.images || [];
  const basePrice = selectedVariant?.price ?? product.price;
  const salePrice = selectedVariant?.salePrice ?? product.salePrice;
  const effectivePrice = salePrice && salePrice < basePrice ? salePrice : basePrice;
  const discount = calcDiscountPercent(basePrice, salePrice);
  const stock = selectedVariant?.stockQuantity ?? product.stockQuantity ?? 99;
  const isWishlisted = wishlistIds.includes(product._id);

  const handleWishlist = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!isAuthenticated) {
      router.push('/(auth)/sign-in');
      return;
    }
    toggleWishlistIdLocal(product._id);
    try {
      await userApi.toggleWishlist(product._id);
    } catch {
      toggleWishlistIdLocal(product._id);
    }
  };

  const handleAddToCart = (buyNow = false) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addItem({
      pid: product._id,
      variantId: selectedVariant?._id,
      name: product.name,
      slug: product.slug,
      shopName: product.shop?.name || product.shop?.title || 'Bazaro Store',
      variantLabel: selectedVariant?.variant || selectedVariant?.name,
      sku: selectedVariant?.sku || product.sku,
      image: gallery?.[0]?.url,
      price: basePrice,
      salePrice,
      quantity: 1,
      stock,
    });
    if (buyNow) {
      router.push('/(tabs)/cart');
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Image Gallery */}
        <View style={styles.galleryWrap}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
            {gallery.length > 0 ? (
              gallery.map((img, i) => (
                <Image
                  key={img._id || i}
                  source={{ uri: img.url }}
                  style={{ width, height: 370 }}
                  contentFit="cover"
                />
              ))
            ) : (
              <View
                style={{
                  width,
                  height: 370,
                  backgroundColor: theme.surfaceMuted,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: theme.textMuted }}>No Image</Text>
              </View>
            )}
          </ScrollView>

          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color="#FFFFFF" />
          </Pressable>

          <Pressable onPress={handleWishlist} style={styles.wishBtn}>
            <Heart
              size={20}
              color={isWishlisted ? theme.danger : '#FFFFFF'}
              fill={isWishlisted ? theme.danger : 'transparent'}
            />
          </Pressable>
        </View>

        <View style={styles.body}>
          {/* Shop & Rating */}
          <View style={styles.topMeta}>
            {product.shop ? (
              <Pressable
                onPress={() => router.push(`/shop/${product.shop!.slug}`)}
                style={[styles.shopPill, { backgroundColor: `${theme.primary}18` }]}
              >
                <Store size={13} color={theme.primary} />
                <Text style={[styles.shopText, { color: theme.primary }]}>
                  {product.shop.name || product.shop.title}
                </Text>
              </Pressable>
            ) : null}

            <View style={styles.ratingRow}>
              <Star size={14} color={theme.secondary} fill={theme.secondary} />
              <Text style={[styles.ratingText, { color: theme.text }]}>
                {(detail?.totalRating || product.averageRating || 4.8).toFixed(1)} (
                {detail?.totalReviews ?? product.totalReviews ?? 0})
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{product.name}</Text>

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: theme.primary }]}>
              {formatMoney(effectivePrice, currency, rate)}
            </Text>
            {discount > 0 && (
              <>
                <Text style={[styles.oldPrice, { color: theme.textMuted }]}>
                  {formatMoney(basePrice, currency, rate)}
                </Text>
                <View style={[styles.discountPill, { backgroundColor: theme.danger }]}>
                  <Text style={styles.discountText}>-{discount}%</Text>
                </View>
              </>
            )}
          </View>

          {/* Variant Selector */}
          {variants.length > 0 && (
            <View style={styles.variantSection}>
              <Text style={[styles.sectionLabel, { color: theme.text }]}>
                Select Option:{' '}
                <Text style={{ color: theme.primary }}>
                  {selectedVariant?.variant || selectedVariant?.name}
                </Text>
              </Text>
              <View style={styles.variantGrid}>
                {variants.map((v) => {
                  const active = selectedVariant?._id === v._id;
                  return (
                    <Pressable
                      key={v._id}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setSelectedVariant(v);
                      }}
                      style={[
                        styles.variantChip,
                        {
                          backgroundColor: active ? `${theme.primary}15` : theme.surface,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.variantLabel,
                          {
                            color: active ? theme.primary : theme.text,
                            fontWeight: active ? '700' : '500',
                          },
                        ]}
                      >
                        {v.variant || v.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {/* Trust Badges */}
          <View
            style={[
              styles.trustCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.trustCol}>
              <Truck size={18} color={theme.primary} />
              <Text style={[styles.trustLabel, { color: theme.text }]}>Fast Delivery</Text>
            </View>
            <View style={styles.trustCol}>
              <ShieldCheck size={18} color={theme.secondary} />
              <Text style={[styles.trustLabel, { color: theme.text }]}>COD & Stripe</Text>
            </View>
            <View style={styles.trustCol}>
              <RotateCcw size={18} color={theme.primary} />
              <Text style={[styles.trustLabel, { color: theme.text }]}>Easy Returns</Text>
            </View>
          </View>

          {/* Description */}
          {product.description ? (
            <View style={styles.descBox}>
              <Text style={[styles.sectionLabel, { color: theme.text }]}>
                Product Details
              </Text>
              <Text style={[styles.descText, { color: theme.textMuted }]}>
                {product.description.replace(/<[^>]+>/g, '')}
              </Text>
            </View>
          ) : null}

          {/* Reviews Preview */}
          {(reviewsData?.reviews || []).length > 0 && (
            <View style={styles.descBox}>
              <Text style={[styles.sectionLabel, { color: theme.text }]}>
                Customer Reviews ({reviewsData?.reviews.length})
              </Text>
              {(reviewsData?.reviews || []).slice(0, 3).map((r) => (
                <View
                  key={r._id}
                  style={[
                    styles.reviewCard,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <View style={styles.reviewHeader}>
                    <Text style={[styles.reviewAuthor, { color: theme.text }]}>
                      {r.user?.firstName || 'Customer'}
                    </Text>
                    <Text style={{ color: theme.secondary, fontSize: 12, fontWeight: '700' }}>
                      ★ {r.rating}
                    </Text>
                  </View>
                  <Text style={[styles.reviewBody, { color: theme.textMuted }]}>
                    {r.review}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Related Products */}
        {related.length > 0 && (
          <>
            <SectionHeader title="You May Also Like" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
            >
              {related.map((item) => (
                <View key={item._id} style={{ width: 160 }}>
                  <ProductCard product={item} />
                </View>
              ))}
            </ScrollView>
          </>
        )}
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View
        style={[
          styles.stickyBar,
          { backgroundColor: theme.surface, borderTopColor: theme.border },
        ]}
      >
        <Pressable
          onPress={() => router.push('/(tabs)/cart')}
          style={styles.cartIconBtn}
        >
          <ShoppingBag size={21} color={theme.text} />
          {itemCount > 0 && (
            <View style={[styles.cartBadge, { backgroundColor: theme.danger }]}>
              <Text style={styles.cartBadgeText}>{itemCount}</Text>
            </View>
          )}
        </Pressable>

        <Pressable
          onPress={() => handleAddToCart(false)}
          disabled={stock <= 0}
          style={[
            styles.ctaBtn,
            { backgroundColor: stock <= 0 ? theme.textMuted : theme.primary },
          ]}
        >
          <Text style={styles.ctaText}>
            {stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleAddToCart(true)}
          disabled={stock <= 0}
          style={[
            styles.ctaBtn,
            { backgroundColor: stock <= 0 ? theme.textMuted : theme.secondary },
          ]}
        >
          <Text style={styles.ctaText}>Buy Now</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 100 },
  galleryWrap: { position: 'relative' },
  backBtn: {
    position: 'absolute',
    top: 14,
    left: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wishBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: 16, gap: 12 },
  topMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shopPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  shopText: { fontSize: 12, fontWeight: '700' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 13, fontWeight: '600' },
  title: { fontSize: 20, fontWeight: '800', lineHeight: 26 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  price: { fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  oldPrice: {
    fontSize: 14,
    textDecorationLine: 'line-through',
    fontVariant: ['tabular-nums'],
  },
  discountPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  discountText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  variantSection: { gap: 8, marginTop: 4 },
  sectionLabel: { fontSize: 14, fontWeight: '700' },
  variantGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  variantChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  variantLabel: { fontSize: 13 },
  trustCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 4,
  },
  trustCol: { alignItems: 'center', gap: 5 },
  trustLabel: { fontSize: 11, fontWeight: '600' },
  descBox: { gap: 8, marginTop: 6 },
  descText: { fontSize: 13, lineHeight: 20 },
  reviewCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  reviewAuthor: { fontSize: 13, fontWeight: '700' },
  reviewBody: { fontSize: 12, lineHeight: 18 },
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  cartIconBtn: { padding: 8, position: 'relative' },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  ctaBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  ctaText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
