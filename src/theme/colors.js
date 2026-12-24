/**
 * Mobile-First Color Palette & Theme Configuration
 * Optimized for small screens with modern, vibrant design
 */

// === BRAND COLORS ===
const PRIMARY = '#6366f1'; // Softer indigo (better mobile readability)
const PRIMARY_LIGHT = '#818cf8';
const PRIMARY_DARK = '#4f46e5';

// === NEUTRAL COLORS ===
const WHITE = '#ffffff';
const BLACK = '#000000';

// === LIGHT THEME ===
export const lightColors = {
  // Brand
  primary: PRIMARY,
  primaryLight: PRIMARY_LIGHT,
  primaryDark: PRIMARY_DARK,

  // Backgrounds
  backgroundDark: '#fafafa',
  backgroundLight: '#ffffff',
  cardDark: '#ffffff',
  cardLight: '#f5f5f5',

  // Text
  textPrimary: '#18181b',
  textSecondary: '#71717a',
  textTertiary: '#a1a1aa',

  // UI Elements
  divider: '#e4e4e7',
  iconBg: '#eef2ff',
  switchOff: '#d4d4d8',

  // Utility
  white: WHITE,
  black: BLACK,
  indigo: PRIMARY,
  teal: '#14b8a6',

  // Status Colors
  success: '#22c55e',
  error: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',
};

// === DARK THEME ===
export const darkColors = {
  // Brand
  primary: PRIMARY,
  primaryLight: PRIMARY_LIGHT,
  primaryDark: PRIMARY_DARK,

  // Backgrounds
  backgroundDark: '#09090b',
  backgroundLight: '#18181b',
  cardDark: '#18181b',
  cardLight: '#27272a',

  // Text
  textPrimary: '#fafafa',
  textSecondary: '#a1a1aa',
  textTertiary: '#71717a',

  // UI Elements
  divider: '#27272a',
  iconBg: '#1e1b4b',
  switchOff: '#3f3f46',

  // Utility
  white: WHITE,
  black: BLACK,
  indigo: PRIMARY,
  teal: '#14b8a6',

  // Status Colors
  success: '#22c55e',
  error: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',
};

// === DEFAULT EXPORT (Dark Theme) ===
export default darkColors;

/**
 * Mobile-First Typography Scale
 * Reduced sizes optimized for mobile screens
 * Use with rf() from react-native-responsive-dimensions
 */
export const typography = {
  // Headings
  h1: 2.4, // Large titles (reduced from 3.2)
  h2: 2.1, // Section headers (reduced from 2.8)
  h3: 1.9, // Subsections (reduced from 2.4)
  h4: 1.7, // Card titles (reduced from 2.0)

  // Body
  body: 1.6, // Standard text (reduced from 1.7)
  bodySmall: 1.4, // Secondary text (reduced from 1.6)

  // Small text
  caption: 1.3, // Small labels (reduced from 1.4)
  tiny: 1.1, // Very small text (reduced from 1.2)

  // Special
  button: 1.6, // Button text
  input: 1.6, // Input field text
};

/**
 * Mobile-Optimized Spacing Scale
 * Use with hp() and wp() from react-native-responsive-dimensions
 */
export const spacing = {
  // Micro spacing
  xxs: 0.4, // 4px equivalent
  xs: 0.8, // 8px equivalent

  // Small spacing
  sm: 1.2, // 12px equivalent
  md: 1.6, // 16px equivalent

  // Medium spacing
  lg: 2.4, // 24px equivalent
  xl: 3.2, // 32px equivalent

  // Large spacing
  xxl: 4.8, // 48px equivalent
  xxxl: 6.4, // 64px equivalent
};

/**
 * Border Radius Scale
 * Consistent rounded corners throughout app
 */
export const borderRadius = {
  sm: 2, // Small components
  md: 3, // Cards, buttons
  lg: 4, // Large cards
  xl: 5, // Modal, bottom sheets
  full: 999, // Circular
};

/**
 * Shadow Presets for Elevation
 * iOS and Android compatible
 */
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
};
