import { LanguageSwitch } from '../../src/components/LanguageSwitch';
import { useMoney } from '../../src/i18n/useMoney';
import { MarketText as Text } from '../../src/components/MarketText';
import { useCopy } from '../../src/i18n/useCopy';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { checkoutApi } from '../../src/api/endpoints';
import { EmptyState } from '../../src/components/EmptyState';
import { getCartTotals, useCartStore } from '../../src/store/useCartStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useTheme } from '../../src/theme/useTheme';

export default function CartScreen() {
  const theme = useTheme();
  const t = useCopy();
  const formatMoney = useMoney();
  const currency = useSettingsStore((s) => s.currency);
  const rate = useSettingsStore((s) => s.rate);
  const {
    items,
    couponCode,
    couponDiscount,
    couponType,
    updateQuantity,
    removeItem,
    applyCoupon,
    clearCoupon,
  } = useCartStore();

  const [codeInput, setCodeInput] = useState(couponCode || '');
  const [applying, setApplying] = useState(false);

  const { subtotal, itemCount, discountAmount, shipping, total } = getCartTotals(
    items,
    couponDiscount,
    couponType
  );

  const handleApplyCoupon = async () => {
    const clean = codeInput.trim();
    if (!clean) return;
    setApplying(true);
    try {
      const res = await checkoutApi.validateCoupon(clean);
      applyCoupon(res.code || clean, res.discount, res.type || 'percent');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err: any) {
      Alert.alert(t("Invalid Coupon"), err?.message || t("Could not apply coupon code."));
    } finally {
      setApplying(false);
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {t("Basket")} ({itemCount})
        </Text><View style={{flex:1}}/><LanguageSwitch/>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <EmptyState
            title={t("Your cart is empty")}
            description={t("Explore flash deals, electronics, fashion, and local Jordanian shops.")}
            icon={<ShoppingBag size={42} color={theme.primary} />}
            actionLabel={t("Start Shopping")}
            onAction={() => router.push('/(tabs)')}
          />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {Array.from(new Set(items.map(item => item.shopName))).map(shopName => (
              <View key={shopName} style={{gap:8}}>
                <Text style={{color:theme.text,fontWeight:'700'}}>{shopName}</Text>
                {items.filter(item => item.shopName === shopName).map((item) => {
              const unitPrice =
                item.salePrice && item.salePrice < item.price ? item.salePrice : item.price;
              return (
                <View
                  key={item.key}
                  style={[
                    styles.itemCard,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Pressable
                    onPress={() => router.push(`/product/${item.slug}`)}
                    style={[styles.imgWrap, { backgroundColor: theme.surfaceMuted }]}
                  >
                    {item.image ? (
                      <Image
                        source={{ uri: item.image }}
                        style={styles.img}
                        contentFit="cover"
                      />
                    ) : (
                      <ShoppingBag size={22} color={theme.textMuted} />
                    )}
                  </Pressable>

                  <View style={styles.itemInfo}>
                    <Text
                      style={[styles.itemName, { color: theme.text }]}
                      numberOfLines={2}
                    >
                      {item.name}
                    </Text>
                    {item.variantLabel ? (
                      <Text style={[styles.variantText, { color: theme.textMuted }]}>
                        {item.variantLabel}
                      </Text>
                    ) : null}

                    <View style={styles.itemBottom}>
                      <Text style={[styles.itemPrice, { color: theme.primary }]}>
                        {formatMoney(unitPrice, currency, rate)}
                      </Text>

                      <View style={styles.qtyRow}>
                        <Pressable
                          onPress={() => {
                            Haptics.selectionAsync();
                            updateQuantity(item.key, item.quantity - 1);
                          }}
                          style={[styles.qtyBtn, { borderColor: theme.border }]}
                        >
                          <Minus size={14} color={theme.text} />
                        </Pressable>
                        <Text style={[styles.qtyText, { color: theme.text }]}>
                          {item.quantity}
                        </Text>
                        <Pressable
                          onPress={() => {
                            Haptics.selectionAsync();
                            updateQuantity(item.key, item.quantity + 1);
                          }}
                          style={[styles.qtyBtn, { borderColor: theme.border }]}
                        >
                          <Plus size={14} color={theme.text} />
                        </Pressable>
                        <Pressable
                          onPress={() => removeItem(item.key)}
                          hitSlop={8}
                          style={styles.trashBtn}
                        >
                          <Trash2 size={16} color={theme.danger} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              );
                })}
              </View>
            ))}

            {/* Coupon Box */}
            <View
              style={[
                styles.couponBox,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Tag size={17} color={theme.secondary} />
              <TextInput
                value={codeInput}
                onChangeText={setCodeInput}
                placeholder={t("Enter promo code")}
                placeholderTextColor={theme.textMuted}
                autoCapitalize="characters"
                style={[styles.couponInput, { color: theme.text }]}
              />
              {couponCode ? (
                <Pressable
                  onPress={() => {
                    clearCoupon();
                    setCodeInput('');
                  }}
                  style={[styles.couponBtn, { backgroundColor: theme.surfaceMuted }]}
                >
                  <Text style={[styles.couponBtnText, { color: theme.text }]}>{t("Remove")}</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={handleApplyCoupon}
                  disabled={applying}
                  style={[styles.couponBtn, { backgroundColor: theme.secondary }]}
                >
                  <Text style={[styles.couponBtnText, { color: '#FFFFFF' }]}>
                    {applying ? '...' : t("Apply")}
                  </Text>
                </Pressable>
              )}
            </View>

            {/* Summary */}
            <View
              style={[
                styles.summaryBox,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.sumRow}>
                <Text style={[styles.sumLabel, { color: theme.textMuted }]}>{t("Subtotal")}</Text>
                <Text style={[styles.sumVal, { color: theme.text }]}>
                  {formatMoney(subtotal, currency, rate)}
                </Text>
              </View>
              {discountAmount > 0 && (
                <View style={styles.sumRow}>
                  <Text style={[styles.sumLabel, { color: theme.success }]}>
                    {t("Coupon")} ({couponCode})
                  </Text>
                  <Text style={[styles.sumVal, { color: theme.success }]}>
                    -{formatMoney(discountAmount, currency, rate)}
                  </Text>
                </View>
              )}
              <View style={styles.sumRow}>
                <Text style={[styles.sumLabel, { color: theme.textMuted }]}>{t("Shipping (Free over 50 JOD)")}</Text>
                <Text style={[styles.sumVal, { color: theme.text }]}>
                  {shipping === 0 ? t("FREE") : formatMoney(shipping, currency, rate)}
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Sticky Checkout Bar */}
          <View
            style={[
              styles.bottomBar,
              { backgroundColor: theme.surface, borderTopColor: theme.border },
            ]}
          >
            <View>
              <Text style={[styles.totalLabel, { color: theme.textMuted }]}>{t("Total")}</Text>
              <Text style={[styles.totalVal, { color: theme.primary }]}>
                {formatMoney(total, currency, rate)}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/checkout')}
              style={[styles.checkoutBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.checkoutText}>{t("Proceed to Checkout")}</Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 19, fontWeight: '800' },
  emptyWrap: { flex: 1, justifyContent: 'center' },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 110 },
  itemCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  imgWrap: {
    width: 82,
    height: 92,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: { width: '100%', height: '100%' },
  itemInfo: { flex: 1, justifyContent: 'space-between' },
  shopText: { fontSize: 11, fontWeight: '600' },
  itemName: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  variantText: { fontSize: 12, marginTop: 2 },
  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  itemPrice: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { fontSize: 13, fontWeight: '700', minWidth: 16, textAlign: 'center' },
  trashBtn: { marginLeft: 4 },
  couponBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  couponInput: { flex: 1, fontSize: 13, fontWeight: '600' },
  couponBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  couponBtnText: { fontSize: 12, fontWeight: '700' },
  summaryBox: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumLabel: { fontSize: 13 },
  sumVal: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: { fontSize: 11, fontWeight: '600' },
  totalVal: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  checkoutBtn: {
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 14,
  },
  checkoutText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
