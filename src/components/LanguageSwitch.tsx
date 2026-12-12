import { Pressable } from 'react-native';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTheme } from '../theme/useTheme';
import { MarketText } from './MarketText';

export function LanguageSwitch() {
  const rtl = useSettingsStore((s) => s.direction === 'rtl');
  const setDirection = useSettingsStore((s) => s.setDirection);
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => setDirection(rtl ? 'ltr' : 'rtl')}
      style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}
    >
      <MarketText style={{ color: theme.text, fontWeight: '600' }}>
        {rtl ? 'English' : 'عربي'}
      </MarketText>
    </Pressable>
  );
}
