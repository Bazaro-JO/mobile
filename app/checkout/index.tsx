import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ArrowLeft, Banknote, CheckCircle2, CreditCard, Wallet } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { checkoutApi } from '../../src/api/endpoints';
import { useAuthStore } from '../../src/store/useAuthStore';
import { getCartTotals, useCartStore } from '../../src/store/useCartStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useTheme } from '../../src/theme/useTheme';
import { formatMoney } from '../../src/utils/currency';

type PaymentMethod = 'COD' | 'Stripe' | 'PayPal';

export default function CheckoutScreen() {
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);
  const { currency, rate, savedAddresses, saveAddress } = useSettingsStore();
  const { items, couponCode, couponDiscount, couponType, clearCart } = useCartStore();
  const { subtotal, itemCount, discountAmount, shipping, total } = getCartTotals(
    items,
    couponDiscount,
    couponType
  );

  const defaultAddr = savedAddresses[0];
  const [firstName, setFirstName] = useState(
    defaultAddr?.firstName || user?.firstName || ''
  );
  const [lastName, setLastName] = useState(
    defaultAddr?.lastName || user?.lastName || ''
  );
  const [email, setEmail] = useState(defaultAddr?.email || user?.email || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || user?.phone || '');
  const [address, setAddress] = useState(defaultAddr?.address || '');
  const [city, setCity] = useState(defaultAddr?.city || 'Amman');
  const [country, setCountry] = useState(defaultAddr?.country || 'Jordan');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [submitting, setSubmitting] = useState(false);

  const handlePlaceOrder = async () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      Alert.alert('Missing Details', 'Please fill in all required shipping fields.');
      return;
    }
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Add items to your cart before checking out.');
      return;
    }

    setSubmitting(true);
    try {
      saveAddress({
        id: 'default',
        label: 'Primary',
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
      });

      let paymentId: string | undefined;
      if (paymentMethod === 'Stripe') {
        const intent = await checkoutApi.createPaymentIntent({
          amount: total,
          currency,
        });
        paymentId = intent.client_secret;
      }

      const res = await checkoutApi.createOrder({
        items: items.map((i) => ({
          pid: i.pid,
          variantId: i.variantId,
          quantity: i.quantity,
          sku: i.sku,
          image: i.image,
          subtotal: (i.salePrice && i.salePrice < i.price ? i.salePrice : i.price) * i.quantity,
        })),
        user: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          country: country.trim(),
        },
        currency,
        conversionRate: rate,
        paymentMethod,
        paymentId,
        couponCode: couponCode || undefined,
        totalItems: itemCount,
        shipping,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      clearCart();
      Alert.alert(
        'Order Confirmed!',
        `Order #${res.orderNo || res.orderId} has been placed.`,
        [
          {
            text: 'View Order',
            onPress: () => router.replace(`/orders/${res.orderId}`),
          },
          {
            text: 'Continue Shopping',
            onPress: () => router.replace('/(tabs)'),
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('Checkout Failed', err?.message || 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  const methods: Array<{ key: PaymentMethod; label: string; sub: string; icon: any }> = [
    { key: 'COD', label: 'Cash on Delivery', sub: 'Pay in JOD upon arrival', icon: Banknote },
    { key: 'Stripe', label: 'Credit / Debit Card', sub: 'Secured by Stripe', icon: CreditCard },
    { key: 'PayPal', label: 'PayPal', sub: 'Pay with PayPal account', icon: Wallet },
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
        <Text style={[styles.headerTitle, { color: theme.text }]}>Checkout</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Shipping Address
          </Text>

          <View style={styles.row2}>
            <TextInput
              value={firstName}
              onChangeText={setFirstName}
              placeholder="First Name *"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, styles.half, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
            <TextInput
              value={lastName}
              onChangeText={setLastName}
              placeholder="Last Name *"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, styles.half, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
          </View>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email *"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
          />

          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Phone (e.g. +96279...) *"
            keyboardType="phone-pad"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
          />

          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="Street Address, Building, Apt *"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
          />

          <View style={styles.row2}>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="City *"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, styles.half, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
            <TextInput
              value={country}
              onChangeText={setCountry}
              placeholder="Country *"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, styles.half, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 8 }]}>
            Payment Method
          </Text>

          {methods.map((m) => {
            const active = paymentMethod === m.key;
            const Icon = m.icon;
            return (
              <Pressable
                key={m.key}
                onPress={() => setPaymentMethod(m.key)}
                style={[
                  styles.methodCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Icon size={20} color={active ? theme.primary : theme.textMuted} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.methodLabel, { color: theme.text }]}>
                    {m.label}
                  </Text>
                  <Text style={[styles.methodSub, { color: theme.textMuted }]}>
                    {m.sub}
                  </Text>
                </View>
                {active && <CheckCircle2 size={20} color={theme.primary} />}
              </Pressable>
            );
          })}

          {/* Order Summary */}
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.sumRow}>
              <Text style={{ color: theme.textMuted }}>Items ({itemCount})</Text>
              <Text style={{ color: theme.text, fontWeight: '700' }}>
                {formatMoney(subtotal, currency, rate)}
              </Text>
            </View>
            {discountAmount > 0 && (
              <View style={styles.sumRow}>
                <Text style={{ color: theme.success }}>Discount</Text>
                <Text style={{ color: theme.success, fontWeight: '700' }}>
                  -{formatMoney(discountAmount, currency, rate)}
                </Text>
              </View>
            )}
            <View style={styles.sumRow}>
              <Text style={{ color: theme.textMuted }}>Delivery</Text>
              <Text style={{ color: theme.text, fontWeight: '700' }}>
                {shipping === 0 ? 'FREE' : formatMoney(shipping, currency, rate)}
              </Text>
            </View>
            <View style={[styles.sumTotalRow, { borderTopColor: theme.border }]}>
              <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
              <Text style={[styles.totalVal, { color: theme.primary }]}>
                {formatMoney(total, currency, rate)}
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={[
          styles.bottomBar,
          { backgroundColor: theme.surface, borderTopColor: theme.border },
        ]}
      >
        <Pressable
          onPress={handlePlaceOrder}
          disabled={submitting}
          style={[
            styles.placeBtn,
            { backgroundColor: submitting ? theme.textMuted : theme.primary },
          ]}
        >
          <Text style={styles.placeBtnText}>
            {submitting
              ? 'Placing Order...'
              : `Place Order · ${formatMoney(total, currency, rate)}`}
          </Text>
        </Pressable>
      </View>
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
  headerTitle: { fontSize: 18, fontWeight: '800' },
  scroll: { padding: 16, gap: 10, paddingBottom: 100 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  row2: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  methodLabel: { fontSize: 14, fontWeight: '700' },
  methodSub: { fontSize: 12, marginTop: 2 },
  summaryCard: {
    marginTop: 6,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumTotalRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    marginTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: { fontSize: 16, fontWeight: '800' },
  totalVal: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
  },
  placeBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  placeBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
