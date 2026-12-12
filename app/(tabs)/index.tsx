import { MarketText as Text } from '../../src/components/MarketText';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { LayoutGrid } from 'lucide-react-native';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalogApi, homeApi } from '../../src/api/endpoints';
import { SearchHeader } from '../../src/components/SearchHeader';
import { SectionHeader } from '../../src/components/SectionHeader';
import { ProductCard } from '../../src/components/ProductCard';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useTheme } from '../../src/theme/useTheme';

const departments: Record<string, string> = {
  'electronics-gaming': 'الإلكترونيات والألعاب',
  'fashion-streetwear': 'الأزياء',
  'dead-sea-beauty': 'العناية والجمال',
  'coffee-roasteries': 'القهوة والمحامص',
  'home-crafts-decor': 'المنزل والحرف',
  'arabic-sweets-gifts': 'الحلويات والهدايا',
};

export default function HomeScreen() {
  const theme = useTheme();
  const ar = useSettingsStore((s) => s.direction === 'rtl');
  const categories = useQuery({ queryKey: ['home', 'categories'], queryFn: homeApi.getCategories });
  const shelf = useQuery({
    queryKey: ['products', 'jobedu'],
    queryFn: () => catalogApi.getProducts({ shop: 'jobedu', limit: 6 }),
  });
  const featured = useQuery({
    queryKey: ['home', 'featured'],
    queryFn: homeApi.getFeaturedProducts,
  });
  const best = useQuery({
    queryKey: ['home', 'best-selling'],
    queryFn: homeApi.getBestSellingProducts,
  });
  const picks = shelf.data?.data || [];
  const hero = picks.find((p) => p.images?.[0]?.url);
  const products = Array.from(
    new Map(
      [...picks, ...(featured.data || []), ...(best.data || [])].map((p) => [p._id, p]),
    ).values(),
  );
  const queries = [categories, shelf, featured, best];
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.surface }}>
      <SearchHeader />
      <FlashList
        data={products}
        numColumns={2}
        keyExtractor={(p) => p._id}
        refreshControl={
          <RefreshControl
            refreshing={queries.some((q) => q.isRefetching)}
            onRefresh={() => queries.forEach((q) => q.refetch())}
          />
        }
        ListHeaderComponent={
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 10, gap: 8 }}
            >
              {categories.data?.map((c) => (
                <Pressable
                  key={c._id}
                  onPress={() =>
                    router.push({
                      pathname: '/products',
                      params: { category: c.slug, title: c.name },
                    })
                  }
                  style={{ width: 72, alignItems: 'center', gap: 5 }}
                >
                  {c.cover?.url ? (
                    <Image
                      source={c.cover.url}
                      contentFit="cover"
                      style={{ width: 68, height: 52, borderRadius: 9, backgroundColor: theme.surfaceMuted }}
                    />
                  ) : (
                    <View style={{ width: 68, height: 52, borderRadius: 9, backgroundColor: theme.surfaceMuted, alignItems: 'center', justifyContent: 'center' }}>
                      <LayoutGrid color={theme.primary} size={22} />
                    </View>
                  )}
                  <Text
                    numberOfLines={2}
                    style={{ color: theme.text, fontSize: 12, textAlign: 'center' }}
                  >
                    {ar ? departments[c.slug] || c.name : c.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            {hero && (
              <Pressable
                onPress={() => router.push('/shop/jobedu')}
                style={{
                  backgroundColor: theme.primaryDark,
                  height: 168,
                  justifyContent: 'flex-end',
                }}
              >
                <Image
                  source={require('../../assets/images/jobedu-editorial.png')}
                  contentFit="cover"
                  style={{ position: 'absolute', inset: 0 }}
                />
                <View
                  style={{
                    alignSelf: 'flex-start',
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    margin: 12,
                    backgroundColor: 'rgba(15,35,32,0.62)',
                    borderRadius: 8,
                  }}
                >
                  <Text style={{ color: '#eed7b3', fontSize: 12 }}>
                    {ar ? 'أزياء من عمّان' : 'Amman streetwear'}
                  </Text>
                  <Text style={{ fontSize: 26, color: 'white', fontWeight: '800' }}>
                    {ar ? 'جوبدو' : 'Jobedu'}
                  </Text>
                  <Text style={{ color: 'white', fontSize: 13 }}>
                    {ar ? 'تسوّق المجموعة ←' : 'Shop collection →'}
                  </Text>
                </View>
              </Pressable>
            )}
            <SectionHeader
              title={ar ? 'من السوق' : 'From the market'}
              onSeeAll={() => router.push('/products')}
            />
          </View>
        }
        ListEmptyComponent={
          <Text style={{ padding: 20, color: theme.textMuted }}>
            {queries.some((q) => q.isLoading)
              ? ar
                ? 'جارٍ التحميل…'
                : 'Loading…'
              : ar
                ? 'اسحب للتحديث'
                : 'Pull to refresh the market'}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={{ flex: 1, paddingHorizontal: 5, paddingBottom: 10 }}>
            <ProductCard product={item} />
          </View>
        )}
      />
    </SafeAreaView>
  );
}
