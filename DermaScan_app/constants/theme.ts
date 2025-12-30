/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#141514';
const tintColorDark = '#D0F861';

export const Colors = {
  light: {
    text: '#141514',
    textSecondary: '#64748b',
    background: '#F8F9F7', // Off-white background
    tint: tintColorLight,
    icon: '#141514',
    tabIconDefault: '#94a3b8',
    tabIconSelected: tintColorLight,
    surface: '#ffffff',
    surfaceHighlight: '#f1f5f9',
    primary: '#D0F861', // Lime Green
    primaryForeground: '#141514',
    secondary: '#8961F8', // Purple
    secondaryForeground: '#ffffff',
    accent: '#61F8D5', // Teal
    accentForeground: '#141514',
    muted: '#94a3b8',
    border: '#e2e8f0',
    error: '#ef4444',
    success: '#22c55e',
    warning: '#f59e0b',
    info: '#3b82f6',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
  dark: {
    text: '#F8F9F7',
    textSecondary: '#94a3b8',
    background: '#141514', // Dark background
    tint: tintColorDark,
    icon: '#D0F861',
    tabIconDefault: '#64748b',
    tabIconSelected: tintColorDark,
    surface: '#1e293b',
    surfaceHighlight: '#334155',
    primary: '#D0F861', // Lime Green
    primaryForeground: '#141514',
    secondary: '#8961F8', // Purple
    secondaryForeground: '#ffffff',
    accent: '#61F8D5', // Teal
    accentForeground: '#141514',
    muted: '#64748b',
    border: '#334155',
    error: '#f87171',
    success: '#4ade80',
    warning: '#fbbf24',
    info: '#60a5fa',
    overlay: 'rgba(0, 0, 0, 0.7)',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
};

export const Typography = {
  h1: { fontSize: 32, fontWeight: '700', lineHeight: 40, letterSpacing: -0.5 },
  h2: { fontSize: 24, fontWeight: '700', lineHeight: 32, letterSpacing: -0.5 },
  h3: { fontSize: 20, fontWeight: '600', lineHeight: 28 },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  bodyBold: { fontSize: 16, fontWeight: '600', lineHeight: 24 },
  small: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
} as const;

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'Georgia',
    mono: 'Menlo',
  },
  android: {
    sans: 'Roboto',
    serif: 'serif',
    mono: 'monospace',
  },
  default: {
    sans: 'System',
    serif: 'serif',
    mono: 'monospace',
  },
});
