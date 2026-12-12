export const brandColors = {
  primary: '#0E8984',
  primaryLight: '#3FB5AF',
  primaryDark: '#0A6B67',
  secondary: '#B68F55',
  secondaryLight: '#D1B07F',
  secondaryDark: '#8A6A3B',
  success: '#26C196',
  warning: '#F9A600',
  danger: '#E5342F',
  info: '#33B5E6',
};

export interface AppTheme {
  isDark: boolean;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  secondaryLight: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  cardShadow: string;
}

export const lightTheme: AppTheme = {
  isDark: false,
  primary: brandColors.primary,
  primaryLight: brandColors.primaryLight,
  primaryDark: brandColors.primaryDark,
  secondary: brandColors.secondary,
  secondaryLight: brandColors.secondaryLight,
  background: '#F5F6F8',
  surface: '#FFFFFF',
  surfaceMuted: '#EAF0F0',
  border: '#E1E8E8',
  text: '#111818',
  textMuted: '#5C6B6B',
  success: brandColors.success,
  warning: brandColors.warning,
  danger: brandColors.danger,
  info: brandColors.info,
  cardShadow: 'rgba(14, 137, 132, 0.08)',
};

export const darkTheme: AppTheme = {
  isDark: true,
  primary: '#14A39D',
  primaryLight: brandColors.primaryLight,
  primaryDark: brandColors.primaryDark,
  secondary: brandColors.secondaryLight,
  secondaryLight: brandColors.secondaryLight,
  background: '#0F141A',
  surface: '#161C24',
  surfaceMuted: '#1E2727',
  border: '#263232',
  text: '#F2F6F6',
  textMuted: '#96A6A6',
  success: brandColors.success,
  warning: brandColors.warning,
  danger: '#F0544F',
  info: brandColors.info,
  cardShadow: 'rgba(0, 0, 0, 0.35)',
};
