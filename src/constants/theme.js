// Shared design tokens for AlumniConnect.
// Keeping colors, spacing, and typography in one file makes the app look cohesive
// and lets you re-theme the whole app from a single place.

export const COLORS = {
  // Brand
  primary: '#1E40AF',       // Deep confident academic blue
  primaryDark: '#1E3A8A',
  primaryLight: '#DBEAFE',
  secondary: '#0F766E',     // Teal accent for mentorship & positive actions
  secondaryLight: '#CCFBF1',

  // Surfaces
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF2F7',

  // Text
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',

  // Borders
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  // Status badges
  success: '#15803D',
  successLight: '#DCFCE7',
  warning: '#B45309',
  warningLight: '#FEF3C7',
  danger: '#B91C1C',
  dangerLight: '#FEE2E2',
  info: '#1D4ED8',
  infoLight: '#DBEAFE',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const FONT_SIZE = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
};

// Reusable subtle card shadow that works smoothly on Android and Web
export const CARD_SHADOW = {
  shadowColor: '#0F172A',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.06,
  shadowRadius: 8,
  elevation: 2,
};
