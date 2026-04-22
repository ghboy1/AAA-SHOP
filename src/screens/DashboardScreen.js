/**
 * AAA Appliance Manager — Dashboard Screen (Owner)
 */

import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, Alert, Linking,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getDashboardStats, getSalesForDate, buildDailySummary } from '../database/db';
import { useAuth } from '../utils/AuthContext';
import { KpiCard, Card, SectionHeader, Badge, EmptyState, Divider } from '../components/SharedComponents';
import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';

export default function DashboardScreen({ navigation }) {
  const { user, signOut }  = useAuth();
  const [stats, setStats]   = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const load = useCallback(async () => {
    try {
      const s = await getDashboardStats();
      setStats(s);
    } catch (e) {
      console.error('Dashboard load error:', e);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const sendWhatsApp = async () => {
    try {
      const sales = await getSalesForDate(today);
      const msg   = buildDailySummary(sales, today);
      const url   = `whatsapp://send?text=${encodeURIComponent(msg)}`;
      Linking.openURL(url).catch(() => {
        // Fallback to wa.me
        Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
      });
    } catch (e) {
      Alert.alert('Error', 'Could not open WhatsApp. Make sure it is installed.');
    }
  };

  if (!stats) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 40 }}>⏳</Text>
        <Text style={{ color: COLORS.textMid, marginTop: 10 }}>Loading dashboard...</Text>
      </View>
    );
  }

  const fmt = (n) => `₵${Number(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.green]} />}
    >
      {/* Top Header */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>👋 Hello, {user?.full_name?.split(' ')[0]}!</Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString('en-GH', { weekday: 'long', day: '2-digit', month: 'long' })}
          </Text>
        </View>
        <TouchableOpacity style={styles.whatsappBtn} onPress={sendWhatsApp} activeOpacity={0.82}>
          <Text style={styles.whatsappBtnText}>📲 WhatsApp</Text>
        </TouchableOpacity>
      </View>

      {/* KPI Row 1 */}
      <View style={styles.kpiRow}>
        <KpiCard icon="💰" value={fmt(stats.todayRevenue)} label="Today Revenue"
          bg={COLORS.greenLight} textColor={COLORS.greenDark} />
        <View style={{ width: 10 }} />
        <KpiCard icon="📈" value={fmt(stats.todayProfit)} label="Today Profit"
          bg={COLORS.yellowLight} textColor={'#92400e'} />
      </View>

      {/* KPI Row 2 */}
      <View style={[styles.kpiRow, { marginTop: 10 }]}>
        <KpiCard icon="🛒" value={String(stats.todaySalesCount)} label="Sales Today"
          bg={COLORS.blueLight} textColor={'#1e40af'} />
        <View style={{ width: 10 }} />
        <KpiCard icon="📅" value={fmt(stats.monthRevenue)} label="This Month"
          bg={COLORS.purpleLight} textColor={'#5b21b6'} />
      </View>

      {/* Quick Actions */}
      <View style={[styles.kpiRow, { marginTop: 10 }]}>
        <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('POS')} activeOpacity={0.82}>
          <Text style={{ fontSize: 26 }}>🛒</Text>
          <Text style={styles.qaLabel}>New Sale</Text>
        </TouchableOpacity>
        <View style={{ width: 10 }} />
        <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('Inventory')} activeOpacity={0.82}>
          <Text style={{ fontSize: 26 }}>📦</Text>
          <Text style={styles.qaLabel}>Inventory</Text>
        </TouchableOpacity>
        <View style={{ width: 10 }} />
        <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('Reports')} activeOpacity={0.82}>
          <Text style={{ fontSize: 26 }}>📊</Text>
          <Text style={styles.qaLabel}>Reports</Text>
        </TouchableOpacity>
      </View>

      {/* Low Stock Alerts */}
      {stats.lowStock.length > 0 && (
        <Card style={styles.alertCard}>
          <SectionHeader icon="⚠️" title={`Low Stock — ${stats.lowStock.length} Items`} />
          {stats.lowStock.slice(0, 6).map(p => (
            <View key={p.id} style={styles.alertRow}>
              <Text style={styles.alertName} numberOfLines={1}>{p.name}</Text>
              <Badge
                label={p.stock_qty === 0 ? 'OUT' : `${p.stock_qty} left`}
                color={p.stock_qty === 0 ? COLORS.redLight : COLORS.yellowLight}
                textColor={p.stock_qty === 0 ? COLORS.red : '#92400e'}
              />
            </View>
          ))}
        </Card>
      )}

      {/* Inventory Stats */}
      <Card>
        <SectionHeader icon="📦" title="Inventory Overview" />
        <View style={styles.kpiRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{stats.totalProducts}</Text>
            <Text style={styles.statLbl}>Active Products</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: COLORS.red }]}>{stats.outOfStock}</Text>
            <Text style={styles.statLbl}>Out of Stock</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: COLORS.yellow }]}>{stats.lowStock.length}</Text>
            <Text style={styles.statLbl}>Low Stock</Text>
          </View>
        </View>
      </Card>

      {/* Revenue Last 7 Days */}
      <Card>
        <SectionHeader icon="📊" title="Revenue — Last 7 Days" />
        <View style={styles.barChart}>
          {stats.chartData.map((d, i) => {
            const maxRev = Math.max(...stats.chartData.map(x => x.revenue), 1);
            const barH   = Math.max((d.revenue / maxRev) * 100, 4);
            return (
              <View key={i} style={styles.barWrap}>
                <Text style={styles.barValue}>{d.revenue > 0 ? `₵${(d.revenue/1).toFixed(0)}` : ''}</Text>
                <View style={[styles.bar, { height: barH }]} />
                <Text style={styles.barLabel}>{d.label}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      {/* Live Activity */}
      <Card>
        <SectionHeader icon="🔴" title="Live Activity" />
        {stats.recentActivity.length === 0
          ? <EmptyState icon="📋" title="No activity yet" />
          : stats.recentActivity.slice(0, 8).map(log => (
            <View key={log.id} style={styles.actRow}>
              <View style={[styles.actBadge,
                { backgroundColor: log.action.includes('SALE') ? COLORS.blueLight
                  : log.action.includes('LOGIN') ? COLORS.greenLight
                  : COLORS.yellowLight }
              ]}>
                <Text style={styles.actAction}>{log.action}</Text>
              </View>
              <View style={{ flex: 1, marginHorizontal: 8 }}>
                <Text style={styles.actDetail} numberOfLines={1}>{log.details || '—'}</Text>
                <Text style={styles.actUser}>{log.full_name || 'System'}</Text>
              </View>
              <Text style={styles.actTime}>
                {new Date(log.created_at).toLocaleTimeString('en-GH', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          ))
        }
      </Card>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: COLORS.background },
  center:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textDark },
  date:     { fontSize: FONTS.sizes.sm, color: COLORS.textLight, marginTop: 2 },

  whatsappBtn: {
    backgroundColor: '#25D366',
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...SHADOW.sm,
  },
  whatsappBtnText: { color: '#fff', fontWeight: '800', fontSize: FONTS.sizes.sm },

  kpiRow: { flexDirection: 'row' },

  quickAction: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    alignItems: 'center',
    ...SHADOW.sm,
  },
  qaLabel: { fontSize: FONTS.sizes.xs, fontWeight: '700', marginTop: 6, color: COLORS.textMid },

  alertCard: { borderLeftWidth: 4, borderLeftColor: COLORS.yellow },
  alertRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  alertName: { flex: 1, fontWeight: '700', fontSize: FONTS.sizes.sm, color: COLORS.textDark, marginRight: 8 },

  statBox: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  statNum: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.green },
  statLbl: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 2, textAlign: 'center' },

  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 120,
    paddingTop: 20,
  },
  barWrap:  { alignItems: 'center', flex: 1 },
  bar:      { width: '60%', backgroundColor: COLORS.green, borderRadius: 4, minHeight: 4 },
  barLabel: { fontSize: 10, color: COLORS.textLight, marginTop: 4, textAlign: 'center' },
  barValue: { fontSize: 9, color: COLORS.greenDark, fontWeight: '700', textAlign: 'center', marginBottom: 2 },

  actRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  actBadge:  { borderRadius: RADIUS.sm, paddingHorizontal: 8, paddingVertical: 3 },
  actAction: { fontSize: FONTS.sizes.xs, fontWeight: '800' },
  actDetail: { fontSize: FONTS.sizes.xs, color: COLORS.textMid },
  actUser:   { fontSize: 10, color: COLORS.textLight },
  actTime:   { fontSize: FONTS.sizes.xs, color: COLORS.textLight, minWidth: 50, textAlign: 'right' },
});
