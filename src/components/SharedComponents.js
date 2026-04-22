/**
 * AAA Appliance Manager — Shared UI Components
 */

import React from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, TextInput,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW, cardStyle } from '../styles/theme';

// ── CARD ──────────────────────────────────────────────────────────────────────
export const Card = ({ children, style, ...props }) => (
  <View style={[styles.card, style]} {...props}>{children}</View>
);

// ── SECTION HEADER ────────────────────────────────────────────────────────────
export const SectionHeader = ({ icon, title, right }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionHeaderText}>{icon}  {title}</Text>
    {right}
  </View>
);

// ── PRIMARY BUTTON ────────────────────────────────────────────────────────────
export const PrimaryButton = ({ title, onPress, loading, disabled, icon, style, textStyle, color }) => (
  <TouchableOpacity
    style={[
      styles.primaryBtn,
      { backgroundColor: color || COLORS.green },
      disabled && styles.disabledBtn,
      style,
    ]}
    onPress={onPress}
    disabled={disabled || loading}
    activeOpacity={0.82}
  >
    {loading
      ? <ActivityIndicator color={COLORS.white} size="small" />
      : <Text style={[styles.primaryBtnText, textStyle]}>{icon ? `${icon}  ` : ''}{title}</Text>
    }
  </TouchableOpacity>
);

// ── GHOST BUTTON ──────────────────────────────────────────────────────────────
export const GhostButton = ({ title, onPress, color, style }) => (
  <TouchableOpacity
    style={[styles.ghostBtn, { borderColor: color || COLORS.green }, style]}
    onPress={onPress}
    activeOpacity={0.75}
  >
    <Text style={[styles.ghostBtnText, { color: color || COLORS.green }]}>{title}</Text>
  </TouchableOpacity>
);

// ── INPUT ─────────────────────────────────────────────────────────────────────
export const Input = ({ label, error, style, ...props }) => (
  <View style={{ marginBottom: 14 }}>
    {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
    <TextInput
      style={[styles.input, error && styles.inputError, style]}
      placeholderTextColor={COLORS.textLight}
      {...props}
    />
    {error ? <Text style={styles.errorText}>{error}</Text> : null}
  </View>
);

// ── BADGE ─────────────────────────────────────────────────────────────────────
export const Badge = ({ label, color, textColor }) => (
  <View style={[styles.badge, { backgroundColor: color || COLORS.greenLight }]}>
    <Text style={[styles.badgeText, { color: textColor || COLORS.greenDark }]}>{label}</Text>
  </View>
);

// ── KPI CARD ──────────────────────────────────────────────────────────────────
export const KpiCard = ({ icon, value, label, bg, textColor }) => (
  <View style={[styles.kpiCard, { backgroundColor: bg }]}>
    <Text style={styles.kpiIcon}>{icon}</Text>
    <Text style={[styles.kpiValue, { color: textColor }]}>{value}</Text>
    <Text style={[styles.kpiLabel, { color: textColor }]}>{label}</Text>
  </View>
);

// ── DIVIDER ───────────────────────────────────────────────────────────────────
export const Divider = ({ style }) => (
  <View style={[styles.divider, style]} />
);

// ── EMPTY STATE ───────────────────────────────────────────────────────────────
export const EmptyState = ({ icon, title, subtitle }) => (
  <View style={styles.empty}>
    <Text style={styles.emptyIcon}>{icon}</Text>
    <Text style={styles.emptyTitle}>{title}</Text>
    {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
  </View>
);

// ── SCREEN HEADER ─────────────────────────────────────────────────────────────
export const ScreenHeader = ({ title, subtitle, right }) => (
  <View style={styles.screenHeader}>
    <View style={{ flex: 1 }}>
      <Text style={styles.screenTitle}>{title}</Text>
      {subtitle ? <Text style={styles.screenSubtitle}>{subtitle}</Text> : null}
    </View>
    {right}
  </View>
);

// ── STYLES ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  card: { ...cardStyle },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.greenBg,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.green,
  },
  sectionHeaderText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.greenDark,
  },

  primaryBtn: {
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.sm,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: FONTS.sizes.md,
    letterSpacing: 0.3,
  },
  disabledBtn: { opacity: 0.55 },

  ghostBtn: {
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 2,
  },
  ghostBtnText: {
    fontWeight: '700',
    fontSize: FONTS.sizes.md,
  },

  inputLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: FONTS.sizes.md,
    color: COLORS.textDark,
  },
  inputError: { borderColor: COLORS.red },
  errorText: { color: COLORS.red, fontSize: FONTS.sizes.xs, marginTop: 4 },

  badge: {
    borderRadius: RADIUS.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },

  kpiCard: {
    flex: 1,
    borderRadius: RADIUS.lg,
    padding: 14,
    alignItems: 'center',
    ...SHADOW.sm,
    minHeight: 110,
    justifyContent: 'center',
  },
  kpiIcon:  { fontSize: 26, marginBottom: 4 },
  kpiValue: { fontSize: FONTS.sizes.xl, fontWeight: '800', textAlign: 'center' },
  kpiLabel: { fontSize: FONTS.sizes.xs, fontWeight: '700', marginTop: 3, opacity: 0.75, textAlign: 'center', textTransform: 'uppercase' },

  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },

  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon:  { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textMid },
  emptySub:   { fontSize: FONTS.sizes.sm, color: COLORS.textLight, marginTop: 6, textAlign: 'center' },

  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  screenTitle:    { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textDark },
  screenSubtitle: { fontSize: FONTS.sizes.sm, color: COLORS.textLight, marginTop: 2 },
});
