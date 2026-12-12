import { Tabs } from 'expo-router';
import { Home, LayoutGrid, ShoppingBasket, Store, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import React from 'react';
import { getCartTotals, useCartStore } from '../../src/store/useCartStore';
import { useTheme } from '../../src/theme/useTheme';

export default function TabLayout() {
  const inset = useSafeAreaInsets();
  const rtl = useSettingsStore((s) => s.direction === 'rtl');
  const theme = useTheme();
  const items = useCartStore((s) => s.items);
  const { itemCount } = getCartTotals(items, 0, null);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarHideOnKeyboard: true,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          direction: rtl ? 'rtl' : 'ltr',
          marginHorizontal: 12,
          marginTop: 4,
          marginBottom: Math.max(inset.bottom, 8),
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 28,
          shadowColor: '#142f2d',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.15,
          shadowRadius: 9,
          elevation: 7,
          height: 68,
          paddingBottom: 5,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          flexShrink: 0,
          height: 22,
          lineHeight: 20,
          fontFamily: rtl ? 'Cairo' : 'FigtreeBold',
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: rtl ? 'الرئيسية' : 'Home',
          tabBarIcon: ({ color, size }) => <Home size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: rtl ? 'الأقسام' : 'Categories',
          tabBarIcon: ({ color, size }) => <LayoutGrid size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="shops"
        options={{
          title: rtl ? 'المتاجر' : 'Shops',
          tabBarIcon: ({ color, size }) => <Store size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: rtl ? 'السلة' : 'Basket',
          tabBarBadge: itemCount > 0 ? (itemCount > 99 ? '99+' : itemCount) : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.danger,
            color: '#FFFFFF',
            fontSize: 10,
            fontWeight: '700',
          },
          tabBarIcon: ({ color, size }) => <ShoppingBasket size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: rtl ? 'حسابي' : 'Account',
          tabBarIcon: ({ color, size }) => <User size={size - 2} color={color} />,
        }}
      />
    </Tabs>
  );
}
