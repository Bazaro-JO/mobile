import { LanguageSwitch } from './LanguageSwitch';
import { MarketText as Text } from './MarketText';
import { router } from 'expo-router';
import { ShoppingBasket, Search } from 'lucide-react-native';
import { Image, Pressable, View } from 'react-native';
import { useCartStore } from '../store/useCartStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTheme } from '../theme/useTheme';

export function SearchHeader() {
  const theme = useTheme();
  const rtl = useSettingsStore((s) => s.direction === 'rtl');
  const count = useCartStore((s) => s.items.reduce((sum, item) => sum + item.quantity, 0));
  return (
    <View
      style={{ backgroundColor: theme.surface, paddingHorizontal: 16, paddingBottom: 10, gap: 8 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <View style={{ backgroundColor: 'white', borderRadius: 6, padding: 4 }}>
            <Image
              accessibilityLabel="Bazaro"
              source={require('../../assets/images/bazaro.png')}
              resizeMode="contain"
              style={{ width: 105, height: 35 }}
            />
          </View>
        </View>
        <LanguageSwitch />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={rtl ? 'السلة' : 'Basket'}
          onPress={() => router.push('/(tabs)/cart')}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <ShoppingBasket color={theme.text} size={25} />
          {count > 0 && (
            <Text
              style={{
                position: 'absolute',
                end: 0,
                top: 0,
                backgroundColor: theme.primaryDark,
                color: 'white',
                borderRadius: 9,
                paddingHorizontal: 4,
                fontSize: 11,
              }}
            >
              {count}
            </Text>
          )}
        </Pressable>
      </View>
      <Pressable
        onPress={() => router.push('/search')}
        style={{
          minHeight: 44,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: 10,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 9,
          paddingHorizontal: 12,
        }}
      >
        <Search size={18} color={theme.textMuted} />
        <Text style={{ color: theme.textMuted }}>
          {rtl ? 'ابحث عن منتج أو متجر' : 'Search products and shops'}
        </Text>
      </Pressable>
    </View>
  );
}
