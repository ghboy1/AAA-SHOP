/**
 * AAA Appliance Manager — Reports Screen
 */

import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  Alert, Linking, ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getSalesForRange, buildDailySummary } from '../database/db';
import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';
import { KpiCard, Card, SectionHeader } from '../components/SharedComponents';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const PERIODS = [
  { key: 'today',   label: 'Today' },
  { key: 'week',    label: '7 Days' },
  { key: 'month',   label: 'Month' },
];

const getDateRange = (period) => {
  const today = new Date().toISOString().slice(0, 10);
  if (period === 'today')  return [today, today];
  if (period === 'week') {
    const d = new Date(); d.setDate(d.getDate() - 6);
    return [d.toISOString().slice(0, 10), today];
  }
  if (period === 'month') {
    return [today.slice(0, 7) + '-01', today];
  }
  return [today, today];
};

export default function ReportsScreen({ navigation }) {
  const [period, setPeriod] = useState('today');
  const [sales, setSales]   = useState([]);

  useFocusEffect(useCallback(() => { load(period); }, [period]));

  const load = async (p) => {
    const [s, e] = getDateRange(p);
    const result = await getSalesForRange(s, e);
    setSales(result);
  };

  const totalRevenue = sales.reduce((s, r) => s + r.total_amount, 0);
  const totalProfit  = sales.reduce((s, r) => s + (r.profit || 0), 0);
  const totalCost    = sales.reduce((s, r) => s + r.total_cost,   0);

  const fmt = (n) => `₵${Number(n||0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

  const shareWhatsApp = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const todaySales = period === 'today' ? sales : await getSalesForRange(today, today);
    const msg = buildDailySummary(todaySales, today);
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(msg)}`)
      .catch(() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`));
  };

  const exportCSV = async () => {
    try {
      let csv = 'Receipt No,Date/Time,Cashier,Customer,Items,Payment,Amount (GHS),Cost (GHS),Profit (GHS)\n';
      for (const s of sales) {
        const items = (s.items || []).map(i => `${i.product_name} x${i.quantity}`).join('; ');
        csv += `${s.receipt_number},${s.created_at},${s.cashier_name},${s.customer_name||''},${items},${s.payment_method},${s.total_amount.toFixed(2)},${s.total_cost.toFixed(2)},${(s.profit||0).toFixed(2)}\n`;
      }
      const fileUri = FileSystem.documentDirectory + `AAA_Sales_${new Date().toISOString().slice(0,10)}.csv`;
      await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', dialogTitle: 'Export Sales CSV' });
      } else {
        Alert.alert('✅ Saved', `CSV saved to: ${fileUri}`);
      }
    } catch (e) {
      Alert.alert('Error', 'Could not export CSV: ' + e.message);
    }
  };

  const renderSale = ({ item }) => (
    <TouchableOpacity
      style={styles.saleRow}
      onPress={() => navigation.navigate('Receipt', { saleId: item.id })}
      activeOpacity={0.8}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.receiptNo}>{item.receipt_number}</Text>
        <Text style={styles.saleDate}>{new Date(item.created_at).toLocaleString('en-GH')}</Text>
        <Text style={styles.cashier}>👤 {item.cashier_name}</Text>
        {item.customer_name ? <Text style={styles.customer}>🧑‍🤝‍🧑 {item.customer_name}</Text> : null}
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.saleAmt}>{fmt(item.total_amount)}</Text>
        <Text style={styles.saleProfit}>+{fmt(item.profit || 0)}</Text>
        <View style={[styles.pmBadge, {
          backgroundColor: item.payment_method === 'Cash' ? COLORS.greenLight
            : item.payment_method === 'MoMo' ? COLORS.blueLight
            : COLORS.yellowLight
        }]}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.textMid }}>{item.payment_method}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.root}>
      {/* Period Filter */}
      <View style={styles.periodBar}>
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p.key}
            style={[styles.periodBtn, period === p.key && styles.periodBtnActive]}
            onPress={() => setPeriod(p.key)}
          >
            <Text style={[styles.periodTxt, period === p.key && styles.periodTxtActive]}>{p.label}</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={styles.waBtn} onPress={shareWhatsApp}>
          <Text style={styles.waBtnTxt}>📲</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.csvBtn} onPress={exportCSV}>
          <Text style={styles.csvBtnTxt}>⬇️ CSV</Text>
        </TouchableOpacity>
      </View>

      {/* Summary KPIs */}
      <View style={{ padding: 12, paddingBottom: 0 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <KpiCard icon="🛒" value={String(sales.length)} label="Sales" bg={COLORS.greenLight} textColor={COLORS.greenDark} />
          <KpiCard icon="💰" value={fmt(totalRevenue)} label="Revenue" bg={COLORS.blueLight} textColor={'#1e40af'} />
          <KpiCard icon="📈" value={fmt(totalProfit)} label="Profit" bg={COLORS.yellowLight} textColor={'#92400e'} />
        </View>
      </View>

      {/* Sales List */}
      <FlatList
        data={sales}
        renderItem={renderSale}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={{ padding: 12, paddingBottom: 30 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 40 }}>📊</Text>
            <Text style={{ color: COLORS.textLight, marginTop: 10 }}>No sales for this period</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },

  periodBar: {
    flexDirection: 'row', padding: 10, gap: 8, alignItems: 'center',
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  periodBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  periodBtnActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  periodTxt:       { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textMid },
  periodTxtActive: { color: COLORS.white },

  waBtn:    { marginLeft: 'auto', backgroundColor: '#25D366', borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 8 },
  waBtnTxt: { fontSize: 18 },
  csvBtn:   { backgroundColor: COLORS.blue, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 8 },
  csvBtnTxt:{ color: COLORS.white, fontWeight: '700', fontSize: FONTS.sizes.xs },

  saleRow: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 14, marginBottom: 10, flexDirection: 'row', ...SHADOW.sm,
  },
  receiptNo: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: COLORS.green },
  saleDate:  { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 3 },
  cashier:   { fontSize: FONTS.sizes.xs, color: COLORS.textMid, marginTop: 2 },
  customer:  { fontSize: FONTS.sizes.xs, color: COLORS.textMid },
  saleAmt:   { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.green },
  saleProfit:{ fontSize: FONTS.sizes.xs, color: COLORS.greenDark, fontWeight: '700' },
  pmBadge:   { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3, marginTop: 6 },
});
