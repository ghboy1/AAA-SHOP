/**
 * AAA Appliance Manager — Stock Log Screen
 */

import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getStockLogs } from '../database/db';
import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';

export default function StockLogScreen() {
  const [logs, setLogs] = useState([]);

  useFocusEffect(useCallback(() => {
    getStockLogs(200).then(setLogs);
  }, []));

  const typeColor = (t) => {
    if (t === 'sale')       return { bg: '#cfe2ff', txt: '#084298' };
    if (t === 'new_product' || t === 'restock') return { bg: COLORS.greenLight, txt: COLORS.greenDark };
    return { bg: COLORS.yellowLight, txt: '#92400e' };
  };

  const renderLog = ({ item }) => {
    const colors = typeColor(item.change_type);
    return (
      <View style={styles.logRow}>
        <View style={[styles.typeBadge, { backgroundColor: colors.bg }]}>
          <Text style={[styles.typeText, { color: colors.txt }]}>{item.change_type.toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, marginHorizontal: 10 }}>
          <Text style={styles.prodName} numberOfLines={1}>{item.product_name}</Text>
          <Text style={styles.reason} numberOfLines={1}>{item.reason || '—'}</Text>
          <Text style={styles.who}>{item.full_name || 'System'}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[styles.qtyChange, { color: item.qty_change > 0 ? COLORS.green : COLORS.red }]}>
            {item.qty_change > 0 ? `+${item.qty_change}` : item.qty_change}
          </Text>
          <Text style={styles.qtyAfter}>{item.qty_before} → {item.qty_after}</Text>
          <Text style={styles.time}>{new Date(item.created_at).toLocaleTimeString('en-GH', { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <FlatList
        data={logs}
        renderItem={renderLog}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={{ padding: 12, paddingBottom: 30 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 40 }}>📋</Text>
            <Text style={{ color: COLORS.textLight, marginTop: 10 }}>No stock changes yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  logRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.md,
    padding: 12, marginBottom: 8, ...SHADOW.sm,
  },
  typeBadge: { borderRadius: RADIUS.sm, paddingHorizontal: 8, paddingVertical: 4, minWidth: 80, alignItems: 'center' },
  typeText:  { fontSize: 10, fontWeight: '800' },
  prodName:  { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textDark },
  reason:    { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 2 },
  who:       { fontSize: 10, color: COLORS.textLight, marginTop: 1 },
  qtyChange: { fontSize: FONTS.sizes.lg, fontWeight: '900' },
  qtyAfter:  { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
  time:      { fontSize: 10, color: COLORS.textLight, marginTop: 2 },
});
