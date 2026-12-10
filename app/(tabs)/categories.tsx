import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalogApi } from '../../src/api/endpoints';
import type { Category } from '../../src/api/types';
import { SearchHeader } from '../../src/components/SearchHeader';
import { useTheme } from '../../src/theme/useTheme';

export default function CategoriesScreen() {
  const theme = useTheme();
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories', 'all'],
    queryFn: catalogApi.getAllCategories,
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (categories.length > 0 && !selectedId) {
      setSelectedId(categories[0]._id);
    }
  }, [categories, selectedId]);

  const activeCategory: Category | undefined =
    categories.find((c) => c._id === selectedId) || categories[0];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <SearchHeader />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <View style={styles.splitContainer}>
          {/* Left Vertical Category Rail */}
          <ScrollView
            style={[
              styles.leftRail,
              {
                backgroundColor: theme.surfaceMuted,
                borderRightColor: theme.border,
              },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {categories.map((cat) => {
              const active = cat._id === activeCategory?._id;
              return (
                <Pressable
                  key={cat._id}
                  onPress={() => setSelectedId(cat._id)}
                  style={[
                    styles.railItem,
                    {
                      backgroundColor: active ? theme.surface : 'transparent',
                      borderLeftColor: active ? theme.primary : 'transparent',
                      borderBottomColor: theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.railText,
                      {
                        color: active ? theme.primary : theme.textMuted,
                        fontWeight: active ? '700' : '500',
                      },
                    ]}
                    numberOfLines={2}
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Right Subcategory & Childcategory Grid */}
          <ScrollView
            style={styles.rightPane}
            contentContainerStyle={styles.rightContent}
            showsVerticalScrollIndicator={false}
          >
            {activeCategory && (
              <>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/products',
                      params: { category: activeCategory.slug, title: activeCategory.name },
                    })
                  }
                  style={[
                    styles.allCatBanner,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <View>
                    <Text style={[styles.catTitle, { color: theme.text }]}>
                      {activeCategory.name}
                    </Text>
                    <Text style={[styles.catSub, { color: theme.primary }]}>
                      Browse all products
                    </Text>
                  </View>
                  <ChevronRight size={18} color={theme.primary} />
                </Pressable>

                {(activeCategory.subCategories || []).length > 0 ? (
                  (activeCategory.subCategories || []).map((sub) => (
                    <View key={sub._id} style={styles.subSection}>
                      <Pressable
                        onPress={() =>
                          router.push({
                            pathname: '/products',
                            params: {
                              category: activeCategory.slug,
                              subcategory: sub.slug,
                              title: sub.name,
                            },
                          })
                        }
                        style={styles.subHeader}
                      >
                        <Text style={[styles.subTitle, { color: theme.text }]}>
                          {sub.name}
                        </Text>
                        <Text style={[styles.seeAll, { color: theme.primary }]}>
                          View ›
                        </Text>
                      </Pressable>

                      <View style={styles.childGrid}>
                        {(sub.childCategories || []).length > 0 ? (
                          (sub.childCategories || []).map((child) => (
                            <Pressable
                              key={child._id}
                              onPress={() =>
                                router.push({
                                  pathname: '/products',
                                  params: {
                                    category: activeCategory.slug,
                                    subcategory: sub.slug,
                                    childcategory: child.slug,
                                    title: child.name,
                                  },
                                })
                              }
                              style={[
                                styles.childCard,
                                {
                                  backgroundColor: theme.surface,
                                  borderColor: theme.border,
                                },
                              ]}
                            >
                              <View
                                style={[
                                  styles.childImgWrap,
                                  { backgroundColor: theme.surfaceMuted },
                                ]}
                              >
                                {child.cover?.url ? (
                                  <Image
                                    source={{ uri: child.cover.url }}
                                    style={styles.childImg}
                                    contentFit="cover"
                                  />
                                ) : (
                                  <Text
                                    style={{
                                      color: theme.primary,
                                      fontWeight: '700',
                                      fontSize: 13,
                                    }}
                                  >
                                    {child.name.slice(0, 2).toUpperCase()}
                                  </Text>
                                )}
                              </View>
                              <Text
                                style={[styles.childName, { color: theme.text }]}
                                numberOfLines={2}
                              >
                                {child.name}
                              </Text>
                            </Pressable>
                          ))
                        ) : (
                          <Pressable
                            onPress={() =>
                              router.push({
                                pathname: '/products',
                                params: {
                                  category: activeCategory.slug,
                                  subcategory: sub.slug,
                                  title: sub.name,
                                },
                              })
                            }
                            style={[
                              styles.childCard,
                              {
                                backgroundColor: theme.surface,
                                borderColor: theme.border,
                              },
                            ]}
                          >
                            <View
                              style={[
                                styles.childImgWrap,
                                { backgroundColor: theme.surfaceMuted },
                              ]}
                            >
                              {sub.cover?.url ? (
                                <Image
                                  source={{ uri: sub.cover.url }}
                                  style={styles.childImg}
                                  contentFit="cover"
                                />
                              ) : (
                                <Text style={{ color: theme.primary, fontWeight: '700' }}>
                                  {sub.name.slice(0, 2).toUpperCase()}
                                </Text>
                              )}
                            </View>
                            <Text
                              style={[styles.childName, { color: theme.text }]}
                              numberOfLines={2}
                            >
                              Shop {sub.name}
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    </View>
                  ))
                ) : (
                  <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 12 }}>
                    Tap above to browse all products in {activeCategory.name}.
                  </Text>
                )}
              </>
            )}
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  splitContainer: { flex: 1, flexDirection: 'row' },
  leftRail: { width: 102, borderRightWidth: 1 },
  railItem: {
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderLeftWidth: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  railText: { fontSize: 12, lineHeight: 16 },
  rightPane: { flex: 1 },
  rightContent: { padding: 14, paddingBottom: 32 },
  allCatBanner: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  catTitle: { fontSize: 16, fontWeight: '700' },
  catSub: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  subSection: { marginBottom: 18 },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  subTitle: { fontSize: 14, fontWeight: '700' },
  seeAll: { fontSize: 12, fontWeight: '600' },
  childGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  childCard: {
    width: '47%',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  childImgWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  childImg: { width: '100%', height: '100%' },
  childName: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
});
