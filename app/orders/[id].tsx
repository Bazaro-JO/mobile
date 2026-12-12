import { useMoney } from '../../src/i18n/useMoney';
import { MarketText as Text } from '../../src/components/MarketText';
import { useCopy } from '../../src/i18n/useCopy';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { userApi } from '../../src/api/endpoints';
import { useTheme } from '../../src/theme/useTheme';

export default function OrderDetailScreen() {
  const { id, confirmed } = useLocalSearchParams<{ id: string; confirmed?: string }>();
  const theme = useTheme();
  const t = useCopy();
  const formatMoney = useMoney();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => userApi.getOrderById(String(id)),
    enabled: Boolean(id),
  });

  if (isLoading || !order) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {confirmed === '1' ? t('Order Confirmed!') : t('Order')} #{order.orderNo}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.label, { color: theme.textMuted }]}>{t("Status")}</Text>
          <Text style={[styles.statusBig, { color: theme.primary }]}>
            {order.status?.toUpperCase()}
          </Text>
          <Text style={[styles.label, { color: theme.textMuted, marginTop: 6 }]}>
            Payment: {order.paymentMethod} · {new Date(order.createdAt).toLocaleString()}
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>{t("Items")}</Text>
        {(order.items || []).map((item, idx) => (
          <View
            key={item._id || idx}
            style={[
              styles.itemRow,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={styles.itemImg}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.itemImg, { backgroundColor: theme.surfaceMuted }]} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                Qty: {item.quantity} · Status: {(item.status || order.status || 'pending').toUpperCase()}
              </Text>
              <Text style={{ color: theme.primary, fontWeight: '700', marginTop: 4 }}>
                {formatMoney(item.subtotal || (item.price || 0) * item.quantity, order.currency || 'JOD', 1)}
              </Text>
            </View>
          </View>
        ))}

        {order.user && (
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 4 }]}>{t("Delivery Address")}</Text>
            <Text style={{ color: theme.text, fontSize: 13, fontWeight: '600' }}>
              {order.user.firstName} {order.user.lastName}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 13 }}>
              {order.user.address}, {order.user.city}, {order.user.country}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 13 }}>
              {order.user.phone}
            </Text>
          </View>
        )}

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.sumRow}>
            <Text style={{ color: theme.textMuted }}>{t("Subtotal")}</Text>
            <Text style={{ color: theme.text, fontWeight: '700' }}>
              {formatMoney(order.subTotal, order.currency || 'JOD', 1)}
            </Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={{ color: theme.textMuted }}>{t("Shipping")}</Text>
            <Text style={{ color: theme.text, fontWeight: '700' }}>
              {formatMoney(order.shipping, order.currency || 'JOD', 1)}
            </Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>{t("Total")}</Text>
            <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 16 }}>
              {formatMoney(order.total, order.currency || 'JOD', 1)}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 18, fontWeight: '800' },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { padding: 14, borderRadius: 16, borderWidth: 1, gap: 6 },
  label: { fontSize: 12 },
  statusBig: { fontSize: 18, fontWeight: '800' },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  itemRow: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  itemImg: { width: 64, height: 64, borderRadius: 10 },
  itemName: { fontSize: 14, fontWeight: '700' },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
});
