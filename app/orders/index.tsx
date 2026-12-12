import { useMoney } from '../../src/i18n/useMoney';
import { MarketText as Text } from '../../src/components/MarketText';
import { useCopy } from '../../src/i18n/useCopy';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ArrowLeft, Package } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { userApi } from '../../src/api/endpoints';
import type { Order } from '../../src/api/types';
import { EmptyState } from '../../src/components/EmptyState';
import { useTheme } from '../../src/theme/useTheme';

export default function OrdersScreen() {
  const theme = useTheme();
  const t = useCopy();
  const formatMoney = useMoney();
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['orders', 'history'],
    queryFn: () => userApi.getOrders(1, 25),
  });

  const orders: Order[] = data?.data || [];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>{t("My Orders")}</Text>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : orders.length === 0 ? (
        <EmptyState
          title={t("No orders yet")}
          description={t("Your completed Bazaro-JO orders will appear here.")}
          icon={<Package size={38} color={theme.primary} />}
          actionLabel={t("Browse Products")}
          onAction={() => router.replace('/(tabs)')}
        />
      ) : (
        <FlashList
          data={orders}
          keyExtractor={(item) => item._id}
          refreshing={isRefetching}
          onRefresh={refetch}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/orders/${item._id}`)}
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.topRow}>
                <Text style={[styles.orderNo, { color: theme.text }]}>
                  Order #{item.orderNo}
                </Text>
                <View style={[styles.statusPill, { backgroundColor: `${theme.primary}18` }]}>
                  <Text style={[styles.statusText, { color: theme.primary }]}>
                    {item.status?.toUpperCase() || 'PENDING'}
                  </Text>
                </View>
              </View>
              <Text style={[styles.meta, { color: theme.textMuted }]}>
                {new Date(item.createdAt).toLocaleDateString()} · {item.items?.length || 0} items · {item.paymentMethod}
              </Text>
              <Text style={[styles.total, { color: theme.primary }]}>
                {formatMoney(item.total, item.currency || 'JOD', 1)}
              </Text>
            </Pressable>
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
  headerTitle: { fontSize: 18, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16 },
  card: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    gap: 6,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderNo: { fontSize: 15, fontWeight: '700' },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: '700' },
  meta: { fontSize: 12 },
  total: { fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'], marginTop: 2 },
});
