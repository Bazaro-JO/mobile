import { StyleSheet, Text, type TextProps } from 'react-native';
import { useSettingsStore } from '../store/useSettingsStore';

export function MarketText({ style, ...props }: TextProps) {
  const rtl = useSettingsStore((s) => s.direction === 'rtl');
  const weight = StyleSheet.flatten(style)?.fontWeight;
  const bold = weight === 'bold' || Number(weight) >= 600;
  return (
    <Text
      {...props}
      style={[
        style,
        {
          fontFamily: rtl ? 'Cairo' : bold ? 'FigtreeBold' : 'Figtree',
          writingDirection: rtl ? 'rtl' : 'ltr',
        },
      ]}
    />
  );
}
