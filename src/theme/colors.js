/**
 * Mobile-First Color Palette & Theme Configuration
 * Optimized for small screens with a calm, balanced design
 */

// === BRAND COLORS ===
const PRIMARY = '#38676B'; // Muted teal
const PRIMARY_LIGHT = '#78A4A7';
const PRIMARY_DARK = '#386267';

// === NEUTRAL COLORS ===
const WHITE = '#ffffff';
const BLACK = '#000000';

// === LIGHT THEME ===
export const lightColors = {
  // Brand
  primary: PRIMARY,
  onPrimary: '#FFFFFF',
  primaryLight: PRIMARY_LIGHT,
  primaryDark: PRIMARY_DARK,

  // Backgrounds
  backgroundDark: '#F5F7F7',
  backgroundLight: '#FFFFFF',
  cardDark: '#FFFFFF',
  cardLight: '#E8EDEE',

  // Text
  textPrimary: '#253139',
  textSecondary: '#52636A',
  textTertiary: '#84969C',

  // UI Elements
  divider: '#D8E1E3',
  iconBg: '#DFEBEB',
  switchOff: '#C3D0D2',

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
  primary: '#91BCC0',
  onPrimary: '#182C30',
  primaryLight: '#B5D4D5',
  primaryDark: PRIMARY_DARK,

  // Backgrounds
  backgroundDark: '#172127',
  backgroundLight: '#202D34',
  cardDark: '#202D34',
  cardLight: '#35424A',

  // Text
  textPrimary: '#E8EEEE',
  textSecondary: '#B5C3C7',
  textTertiary: '#93A5AA',

  // UI Elements
  divider: '#35424A',
  iconBg: '#344B51',
  switchOff: '#53646B',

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
