import { useMoney } from '../i18n/useMoney';
import { MarketText as Text } from './MarketText';
import { useCopy } from '../i18n/useCopy';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Heart, Plus, Star } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { userApi } from '../api/endpoints';
import type { Product } from '../api/types';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTheme } from '../theme/useTheme';
import { calcDiscountPercent } from '../utils/currency';

interface Props {
  product: Product;
  width?: number;
}

export function ProductCard({ product, width }: Props) {
  const theme = useTheme();
  const t = useCopy();
  const formatMoney = useMoney();
  const currency = useSettingsStore((s) => s.currency);
  const rate = useSettingsStore((s) => s.rate);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const wishlistIds = useAuthStore((s) => s.wishlistIds);
  const toggleWishlistIdLocal = useAuthStore((s) => s.toggleWishlistIdLocal);
  const addItem = useCartStore((s) => s.addItem);

  const isWishlisted = wishlistIds.includes(product._id);
  const effectivePrice =
    product.salePrice && product.salePrice < product.price
      ? product.salePrice
      : product.price;
  const discount = calcDiscountPercent(product.price, product.salePrice);
  const imageUrl = product.images?.[0]?.url;

  const handleToggleWishlist = async () => {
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

  const handleQuickAdd = () => {
    if (product.type === 'variable' || product.stockQuantity == null) {
      router.push(`/product/${product.slug}`);
      return;
    }
    if (product.stockQuantity <= 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addItem({
      pid: product._id,
      name: product.name,
      slug: product.slug,
      shopName: product.shop?.name || product.shop?.title || 'Bazaro',
      sku: product.sku,
      image: imageUrl,
      price: product.price,
      salePrice: product.salePrice,
      quantity: 1,
      stock: product.stockQuantity,
    });
  };

  return (
    <Pressable
      onPress={() => router.push(`/product/${product.slug}`)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          width: width ?? '100%',
          opacity: pressed ? 0.94 : 1,
        },
      ]}
    >
      <View style={[styles.imageWrap, { backgroundColor: theme.surfaceMuted }]}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={{ color: theme.textMuted, fontSize: 12 }}>{t("No Image")}</Text>
          </View>
        )}

        {discount > 0 && (
          <View style={[styles.discountBadge, { backgroundColor: theme.danger }]}>
            <Text style={styles.discountText}>-{discount}%</Text>
          </View>
        )}

        <Pressable
          onPress={handleToggleWishlist}
          hitSlop={8}
          style={styles.heartBtn}
        >
          <Heart
            size={16}
            color={isWishlisted ? theme.danger : '#FFFFFF'}
            fill={isWishlisted ? theme.danger : 'rgba(0,0,0,0.25)'}
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        <Text style={[styles.shopName, { color: theme.textMuted }]} numberOfLines={1}>
          {product.shop?.name || product.shop?.title || 'Bazaro Store'}
        </Text>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.metaRow}>
          {product.averageRating != null && product.averageRating > 0 && <View style={styles.ratingWrap}>
            <Star size={12} color={theme.secondary} fill={theme.secondary} />
            <Text style={[styles.ratingText, { color: theme.textMuted }]}>
              {product.averageRating.toFixed(1)}
            </Text>
          </View>}
          {product.colors && product.colors.length > 0 && (
            <View style={styles.swatches}>
              {product.colors.slice(0, 3).map((c, idx) => (
                <View
                  key={`${c}-${idx}`}
                  style={[styles.swatch, { backgroundColor: c, borderColor: theme.border }]}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.priceRow}>
          <View style={styles.priceCol}>
            <Text style={[styles.price, { color: theme.primary }]}>
              {formatMoney(effectivePrice, currency, rate)}
            </Text>
            {discount > 0 && (
              <Text style={[styles.oldPrice, { color: theme.textMuted }]}>
                {formatMoney(product.price, currency, rate)}
              </Text>
            )}
          </View>

          <Pressable
            accessibilityLabel={product.type === 'variable' ? t("Select option") : t("Add to basket")}
            disabled={product.stockQuantity === 0 && product.type !== 'variable'}
            onPress={handleQuickAdd}
            hitSlop={6}
            style={({ pressed }) => [
              styles.addBtn,
              {
                backgroundColor: theme.primary,
                transform: [{ scale: pressed ? 0.9 : 1 }],
              },
            ]}
          >
            <Plus size={16} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 0.85,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 10,
    gap: 4,
  },
  shopName: {
    fontSize: 11,
    fontWeight: '500',
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 17,
    minHeight: 34,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  ratingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
  },
  swatches: {
    flexDirection: 'row',
    gap: 3,
  },
  swatch: {
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  priceCol: {
    flex: 1,
    minWidth: 0,
  },
  price: {
    fontSize: 14,
    lineHeight: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  oldPrice: {
    fontSize: 11,
    lineHeight: 20,
    textDecorationLine: 'line-through',
    fontVariant: ['tabular-nums'],
  },
  addBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
