import { MarketText as Text } from '../../src/components/MarketText';
import { useCopy } from '../../src/i18n/useCopy';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { ArrowLeft, Clock, Search, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalogApi } from '../../src/api/endpoints';
import type { Product } from '../../src/api/types';
import { EmptyState } from '../../src/components/EmptyState';
import { ProductCard } from '../../src/components/ProductCard';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useTheme } from '../../src/theme/useTheme';

export default function SearchScreen() {
  const theme = useTheme();
  const t = useCopy();
  const { recentSearches, addRecentSearch, clearRecentSearches } = useSettingsStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const clean = query.trim();
    if (!clean) return;
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await catalogApi.searchProducts({ query: clean });
        if (!active) return;
        setResults(data);
        setSearched(true);
        addRecentSearch(clean);
      } catch {
        if (!active) return;
        setSearched(true);
        setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 320);

    return () => {active = false; clearTimeout(timer);};
  }, [query, addRecentSearch]);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <View style={[styles.topBar, { borderBottomColor: theme.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={22} color={theme.text} />
        </Pressable>
        <View
          style={[
            styles.inputWrap,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Search size={16} color={theme.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("Search products, SKU, brands...")}
            placeholderTextColor={theme.textMuted}
            autoFocus
            returnKeyType="search"
            style={[styles.input, { color: theme.text }]}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <X size={16} color={theme.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {!query.trim() ? (
        <View style={styles.recentWrap}>
          <View style={styles.recentHeader}>
            <Text style={[styles.recentTitle, { color: theme.text }]}>{t("Recent Searches")}</Text>
            {recentSearches.length > 0 && (
              <Pressable onPress={clearRecentSearches}>
                <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '600' }}>{t("Clear")}</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.chipRow}>
            {recentSearches.map((item) => (
              <Pressable
                key={item}
                onPress={() => setQuery(item)}
                style={[
                  styles.chip,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <Clock size={12} color={theme.textMuted} />
                <Text style={[styles.chipText, { color: theme.text }]}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : searched && results.length === 0 ? (
        <EmptyState
          title={t("No matching products")}
          description={t('Try another search')}
          icon={<Search size={36} color={theme.textMuted} />}
        />
      ) : (
        <FlashList
          data={results}
          numColumns={2}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingVertical: 12 }}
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  input: { flex: 1, fontSize: 14 },
  recentWrap: { padding: 16 },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  recentTitle: { fontSize: 15, fontWeight: '700' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
