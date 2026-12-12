import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '../api/endpoints';
import { useColorScheme } from 'react-native';
import { useSettingsStore } from '../store/useSettingsStore';
import { AppTheme, darkTheme, lightTheme } from './tokens';

export function useTheme(): AppTheme {
  const systemScheme = useColorScheme();
  const themeMode = useSettingsStore((s) => s.themeMode);
  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
  const { data } = useQuery({
    queryKey: ['branding'],
    queryFn: settingsApi.getBranding,
    staleTime: 3600000,
  });
  const base = isDark ? darkTheme : lightTheme;
  const palette = data?.theme?.palette;
  if (!palette) return base;
  return {
    ...base,
    primary: palette.primary || base.primary,
    secondary: palette.secondary || base.secondary,
    surface: (isDark ? palette.paperDark : palette.paperLight) || base.surface,
    background: (isDark ? palette.defaultDark : palette.defaultLight) || base.background,
  };
}
