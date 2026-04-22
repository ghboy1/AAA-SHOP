/**
 * AAA Appliance Manager — Design Tokens
 * Ghana Green + Gold theme
 */

export const COLORS = {
  // Primary
  green:        '#198754',
  greenDark:    '#146c43',
  greenLight:   '#d1e7dd',
  greenBg:      '#f0faf4',

  // Accent
  gold:         '#FFD700',
  goldDark:     '#e6c200',

  // Status
  red:          '#dc3545',
  redLight:     '#f8d7da',
  blue:         '#0d6efd',
  blueLight:    '#cfe2ff',
  yellow:       '#ffc107',
  yellowLight:  '#fff3cd',
  purple:       '#6f42c1',
  purpleLight:  '#e2d9f3',

  // Neutral
  white:        '#ffffff',
  background:   '#f4f6f9',
  cardBg:       '#ffffff',
  border:       '#e9ecef',
  textDark:     '#1a1a2e',
  textMid:      '#495057',
  textLight:    '#6c757d',
  divider:      '#dee2e6',
};

export const FONTS = {
  regular:   'System',
  bold:      'System',
  sizes: {
    xs:   11,
    sm:   13,
    md:   15,
    lg:   17,
    xl:   20,
    xxl:  26,
    hero: 32,
  },
};

export const RADIUS = {
  sm:  8,
  md:  12,
  lg:  16,
  xl:  22,
  full: 999,
};

export const SHADOW = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
};

// Consistent card style
export const cardStyle = {
  backgroundColor: COLORS.cardBg,
  borderRadius: RADIUS.lg,
  padding: 16,
  marginBottom: 12,
  ...SHADOW.sm,
};

// Consistent input style
export const inputStyle = {
  backgroundColor: COLORS.background,
  borderWidth: 1.5,
  borderColor: COLORS.border,
  borderRadius: RADIUS.md,
  paddingHorizontal: 14,
  paddingVertical: 12,
  fontSize: FONTS.sizes.md,
  color: COLORS.textDark,
};
