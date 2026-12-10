import { useColorScheme } from 'react-native';
import { useSettingsStore } from '../store/useSettingsStore';
import { AppTheme, darkTheme, lightTheme } from './tokens';

export function useTheme(): AppTheme {
  const systemScheme = useColorScheme();
  const themeMode = useSettingsStore((s) => s.themeMode);
  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
  return isDark ? darkTheme : lightTheme;
}
