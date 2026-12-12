import { LanguageSwitch } from '../../src/components/LanguageSwitch';
import { MarketText as Text } from '../../src/components/MarketText';
import { useCopy } from '../../src/i18n/useCopy';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import {
  ChevronRight,
  Coins,
  Heart,
  LogOut,
  Moon,
  Package,
  Sun,
  User as UserIcon,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { settingsApi } from '../../src/api/endpoints';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useTheme } from '../../src/theme/useTheme';

export default function AccountScreen() {
  const theme = useTheme();
  const t = useCopy();
  const { user, isAuthenticated, signOut, wishlistIds } = useAuthStore();
  const { direction, themeMode, setThemeMode, currency, setCurrency } = useSettingsStore();

  const { data: currencies = [] } = useQuery({
    queryKey: ['currencies'],
    queryFn: settingsApi.getCurrencies,
  });

  const cycleTheme = () => {
    const next =
      themeMode === 'system' ? 'light' : themeMode === 'light' ? 'dark' : 'system';
    setThemeMode(next);
  };

  const cycleCurrency = () => {
    if (currencies.length === 0) return;
    const idx = currencies.findIndex((c) => c.code === currency);
    const next = currencies[(idx + 1) % currencies.length];
    if (next) setCurrency(next.code, next.rate || 1);
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between"}}><Text style={[styles.pageTitle, { color: theme.text }]}>{t("Account")}</Text><LanguageSwitch/></View>

        {/* Profile / Sign In Card */}
        <View
          style={[
            styles.profileCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          {isAuthenticated && user ? (
            <View style={styles.profileRow}>
              <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
                <Text style={styles.avatarText}>
                  {`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()}
                </Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={[styles.userName, { color: theme.text }]}>
                  {user.firstName} {user.lastName}
                </Text>
                <Text style={[styles.userEmail, { color: theme.textMuted }]}>
                  {user.email}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.guestBox}>
              <View style={[styles.avatar, { backgroundColor: theme.surfaceMuted }]}>
                <UserIcon size={24} color={theme.primary} />
              </View>
              <View style={styles.profileInfo}>
                <Text style={[styles.userName, { color: theme.text }]}>{t("Welcome to Bazaro-JO")}</Text>
                <Text style={[styles.userEmail, { color: theme.textMuted }]}>{t("Sign in to track orders & sync your wishlist")}</Text>
              </View>
              <Pressable
                onPress={() => router.push('/(auth)/sign-in')}
                style={[styles.signInBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={styles.signInText}>{t("Sign In")}</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Shopping Actions */}
        <View
          style={[
            styles.menuGroup,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Pressable
            onPress={() =>
              isAuthenticated
                ? router.push('/orders')
                : router.push('/(auth)/sign-in')
            }
            style={[styles.menuItem, { borderBottomColor: theme.border }]}
          >
            <View style={styles.menuLeft}>
              <Package size={19} color={theme.primary} />
              <View>
                <Text style={[styles.menuLabel, { color: theme.text }]}>{t("My Orders")}</Text>
                <Text style={[styles.menuSub, { color: theme.textMuted }]}>{t("Track shipments & order history")}</Text>
              </View>
            </View>
            <ChevronRight size={18} color={theme.textMuted} />
          </Pressable>

          <Pressable
            onPress={() =>
              isAuthenticated
                ? router.push('/wishlist')
                : router.push('/(auth)/sign-in')
            }
            style={styles.menuItemLast}
          >
            <View style={styles.menuLeft}>
              <Heart size={19} color={theme.danger} />
              <View>
                <Text style={[styles.menuLabel, { color: theme.text }]}>{t("Wishlist")}</Text>
                <Text style={[styles.menuSub, { color: theme.textMuted }]}>
                  {wishlistIds.length} {direction === 'rtl' ? 'منتجات محفوظة' : 'saved items'}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={theme.textMuted} />
          </Pressable>
        </View>

        {/* App Preferences */}
        <View
          style={[
            styles.menuGroup,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Pressable
            onPress={cycleTheme}
            style={[styles.menuItem, { borderBottomColor: theme.border }]}
          >
            <View style={styles.menuLeft}>
              {theme.isDark ? (
                <Moon size={19} color={theme.secondary} />
              ) : (
                <Sun size={19} color={theme.secondary} />
              )}
              <View>
                <Text style={[styles.menuLabel, { color: theme.text }]}>{t("Appearance")}</Text>
                <Text style={[styles.menuSub, { color: theme.textMuted }]}>
                  {direction === 'rtl' ? ({system:'حسب الجهاز',dark:'داكن',light:'فاتح'})[themeMode] : themeMode.toUpperCase()}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={theme.textMuted} />
          </Pressable>

          <Pressable onPress={cycleCurrency} style={styles.menuItemLast}>
            <View style={styles.menuLeft}>
              <Coins size={19} color={theme.primary} />
              <View>
                <Text style={[styles.menuLabel, { color: theme.text }]}>{t("Currency")}</Text>
                <Text style={[styles.menuSub, { color: theme.textMuted }]}>
                  {currency}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={theme.textMuted} />
          </Pressable>
        </View>

        {isAuthenticated && (
          <Pressable
            onPress={signOut}
            style={[
              styles.logoutBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <LogOut size={18} color={theme.danger} />
            <Text style={[styles.logoutText, { color: theme.danger }]}>{t("Sign Out")}</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 16 },
  pageTitle: { fontSize: 22, fontWeight: '800' },
  profileCard: { padding: 16, borderRadius: 18, borderWidth: 1 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  guestBox: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  profileInfo: { flex: 1 },
  userName: { fontSize: 16, fontWeight: '700' },
  userEmail: { fontSize: 12, marginTop: 2 },
  signInBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  signInText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  menuGroup: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  menuItemLast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuLabel: { fontSize: 14, fontWeight: '700' },
  menuSub: { fontSize: 12, marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
  },
  logoutText: { fontSize: 14, fontWeight: '700' },
});
