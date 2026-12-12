import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalogApi } from '../../src/api/endpoints';
import type { Category, ChildCategory, SubCategory } from '../../src/api/types';
import { MarketText as Text } from '../../src/components/MarketText';
import { SearchHeader } from '../../src/components/SearchHeader';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useTheme } from '../../src/theme/useTheme';

const arabicDepartments: Record<string, string> = {
  'electronics-gaming': 'الإلكترونيات والألعاب',
  'fashion-streetwear': 'الأزياء',
  'dead-sea-beauty': 'العناية والجمال',
  'coffee-roasteries': 'القهوة والمحامص',
  'home-crafts-decor': 'المنزل والحرف',
  'arabic-sweets-gifts': 'الحلويات والهدايا',
};

export default function CategoriesScreen() {
  const theme = useTheme();
  const rtl = useSettingsStore((s) => s.direction === 'rtl');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: categories = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['categories', 'all'],
    queryFn: catalogApi.getAllCategories,
  });
  const active = categories.find((category) => category._id === selectedId) || categories[0];
  const nameOf = (category: Category) =>
    rtl ? arabicDepartments[category.slug] || category.name : category.name;
  const browse = (category: Category, sub?: SubCategory, child?: ChildCategory) => {
    router.push({
      pathname: '/products',
      params: {
        category: category.slug,
        ...(sub ? { subcategory: sub.slug } : {}),
        ...(child ? { childcategory: child.slug } : {}),
        title: rtl && (child || sub) ? 'المنتجات' : child?.name || sub?.name || nameOf(category),
      },
    });
  };
  const Arrow = rtl ? ArrowLeft : ArrowRight;

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: theme.background }]}>
      <SearchHeader />
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator color={theme.primary} size="large" /></View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={{ color: theme.text }}>{rtl ? 'تعذر تحميل الأقسام' : 'Could not load categories'}</Text>
          <Pressable onPress={() => refetch()} style={[styles.retry, { backgroundColor: theme.primary }]}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>{rtl ? 'إعادة المحاولة' : 'Try again'}</Text>
          </Pressable>
        </View>
      ) : !active ? (
        <View style={styles.center}><Text style={{ color: theme.textMuted }}>{rtl ? 'لا توجد أقسام حالياً' : 'No categories available'}</Text></View>
      ) : (
        <>
          <View style={[styles.selector, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorContent}>
              {categories.map((category) => {
                const selected = category._id === active._id;
                return (
                  <Pressable key={category._id} accessibilityRole="button" accessibilityState={{ selected }}
                    onPress={() => setSelectedId(category._id)}
                    style={[styles.pill, { backgroundColor: selected ? theme.primary : theme.surfaceMuted }]}>
                    <Text style={[styles.pillText, { color: selected ? '#fff' : theme.text }]}>{nameOf(category)}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
          <ScrollView key={active._id} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Pressable onPress={() => browse(active)} style={[styles.hero, { backgroundColor: theme.primaryDark }]}>
              {active.cover?.url ? <Image source={{ uri: active.cover.url }} contentFit="cover" style={StyleSheet.absoluteFill} /> : null}
              <View style={styles.heroShade} />
              <View style={styles.heroCopy}>
                <Text style={styles.heroEyebrow}>{rtl ? 'تسوّق حسب القسم' : 'SHOP BY DEPARTMENT'}</Text>
                <Text style={styles.heroTitle}>{nameOf(active)}</Text>
                <View style={styles.heroAction}>
                  <Text style={styles.heroActionText}>{rtl ? 'عرض كل المنتجات' : 'Shop all'}</Text>
                  <Arrow color="#fff" size={17} />
                </View>
              </View>
            </Pressable>
            {(active.subCategories || []).map((sub) => (
              <View key={sub._id} style={styles.section}>
                <Pressable onPress={() => browse(active, sub)} style={styles.sectionHeading}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>{sub.name}</Text>
                  <View style={styles.sectionLink}><Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700' }}>{rtl ? 'عرض الكل' : 'See all'}</Text><Arrow color={theme.primary} size={15} /></View>
                </Pressable>
                {sub.childCategories?.length ? (
                  <View style={styles.grid}>
                    {sub.childCategories.map((child) => (
                      <Pressable key={child._id} onPress={() => browse(active, sub, child)} style={styles.tile}>
                        <View style={[styles.tileImage, { backgroundColor: theme.surfaceMuted }]}>
                          {child.cover?.url ? <Image source={{ uri: child.cover.url }} contentFit="cover" style={StyleSheet.absoluteFill} /> : <LayoutGrid color={theme.primary} size={24} strokeWidth={1.5} />}
                        </View>
                        <Text style={[styles.tileLabel, { color: theme.text }]} numberOfLines={2}>{child.name}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : (
                  <Pressable onPress={() => browse(active, sub)} style={[styles.subRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <View style={[styles.subImage, { backgroundColor: theme.surfaceMuted }]}>
                      {sub.cover?.url ? <Image source={{ uri: sub.cover.url }} contentFit="cover" style={StyleSheet.absoluteFill} /> : <LayoutGrid size={21} color={theme.primary} />}
                    </View>
                    <Text style={[styles.subRowText, { color: theme.text }]}>{sub.name}</Text><Arrow size={18} color={theme.primary} />
                  </Pressable>
                )}
              </View>
            ))}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 20 },
  retry: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 9 },
  selector: { borderBottomWidth: StyleSheet.hairlineWidth },
  selectorContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  pill: { borderRadius: 22, minHeight: 40, justifyContent: 'center', paddingHorizontal: 15 },
  pillText: { fontSize: 13, fontWeight: '700' },
  content: { padding: 16, paddingBottom: 32 },
  hero: { minHeight: 162, borderRadius: 14, overflow: 'hidden', justifyContent: 'flex-end' },
  heroShade: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0, 35, 33, 0.6)' },
  heroCopy: { padding: 18, alignItems: 'flex-start', gap: 5 },
  heroEyebrow: { color: '#e5cda4', fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  heroTitle: { color: '#fff', fontSize: 23, lineHeight: 33, fontWeight: '800' },
  heroAction: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 4 },
  heroActionText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  section: { marginTop: 24 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', flexShrink: 1 },
  sectionLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '31%', flexGrow: 0, gap: 7 },
  tileImage: { aspectRatio: 1, borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  tileLabel: { fontSize: 12, fontWeight: '600', lineHeight: 18 },
  subRow: { borderWidth: 1, borderRadius: 10, flexDirection: 'row', alignItems: 'center', padding: 9, gap: 12 },
  subImage: { width: 52, height: 52, borderRadius: 7, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  subRowText: { flex: 1, fontSize: 14, fontWeight: '600' },
});
