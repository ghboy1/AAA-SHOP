/**
 * AAA Appliance Manager — Receipt Screen
 * View and share receipts via WhatsApp / Print
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking, Share } from 'react-native';
import { getSaleWithItems } from '../database/db';
import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function ReceiptScreen({ route }) {
  const { saleId } = route.params;
  const [sale, setSale] = useState(null);

  useEffect(() => {
    getSaleWithItems(saleId).then(setSale);
  }, [saleId]);

  const fmt = (n) => `₵${Number(n).toFixed(2)}`;

  const buildReceiptHTML = () => {
    if (!sale) return '';
    const items = (sale.items || []).map(i => `
      <tr>
        <td>${i.product_name}</td>
        <td style="text-align:center">${i.quantity}</td>
        <td style="text-align:right">₵${i.unit_price.toFixed(2)}</td>
        <td style="text-align:right">₵${i.subtotal.toFixed(2)}</td>
      </tr>
    `).join('');

    return `
    <html><head><meta charset="UTF-8"/>
    <style>
      body{font-family:monospace;max-width:300px;margin:0 auto;padding:16px;font-size:13px}
      h2{text-align:center;color:#198754;font-size:22px;letter-spacing:3px;margin:0}
      .sub{text-align:center;color:#555;font-size:11px}
      .divider{border-top:1px dashed #333;margin:10px 0}
      table{width:100%;border-collapse:collapse}
      th{text-align:left;font-size:11px;border-bottom:1px solid #333;padding:4px 0}
      td{padding:4px 0;font-size:12px}
      .total{font-size:16px;font-weight:900;display:flex;justify-content:space-between;margin-top:8px}
      .footer{text-align:center;margin-top:16px;font-size:11px;color:#555}
    </style></head><body>
    <h2>★ AAA ★</h2>
    <div class="sub">Appliance Store</div>
    <div class="sub">Adum / Kejetia, Kumasi, Ghana</div>
    <div class="divider"></div>
    <div style="font-size:12px">
      <div style="display:flex;justify-content:space-between"><span>Receipt:</span><strong>${sale.receipt_number}</strong></div>
      <div style="display:flex;justify-content:space-between"><span>Date:</span><span>${new Date(sale.created_at).toLocaleString('en-GH')}</span></div>
      <div style="display:flex;justify-content:space-between"><span>Cashier:</span><span>${sale.cashier_name}</span></div>
      ${sale.customer_name ? `<div style="display:flex;justify-content:space-between"><span>Customer:</span><span>${sale.customer_name}</span></div>` : ''}
      <div style="display:flex;justify-content:space-between"><span>Payment:</span><span>${sale.payment_method}</span></div>
    </div>
    <div class="divider"></div>
    <table>
      <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
      ${items}
    </table>
    <div class="divider"></div>
    <div class="total"><span>TOTAL:</span><span>₵${sale.total_amount.toFixed(2)}</span></div>
    <div class="footer">
      <div class="divider"></div>
      <p>Thank you for shopping at AAA! 🙏</p>
      <p>Please keep this receipt</p>
    </div>
    </body></html>
    `;
  };

  const printReceipt = async () => {
    try {
      const html = buildReceiptHTML();
      await Print.printAsync({ html });
    } catch (e) {
      Alert.alert('Print Error', e.message);
    }
  };

  const shareReceipt = async () => {
    try {
      const html = buildReceiptHTML();
      const { uri } = await Print.printToFileAsync({ html, base64: false });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share Receipt' });
      }
    } catch (e) {
      Alert.alert('Share Error', e.message);
    }
  };

  const shareWhatsApp = () => {
    if (!sale) return;
    const msg = `🏪 *AAA Appliance Store*\nReceipt: ${sale.receipt_number}\nDate: ${new Date(sale.created_at).toLocaleString('en-GH')}\n\n${(sale.items||[]).map(i=>`• ${i.product_name} x${i.quantity} — ₵${i.subtotal.toFixed(2)}`).join('\n')}\n\n💰 *TOTAL: ₵${sale.total_amount.toFixed(2)}*\nPayment: ${sale.payment_method}\n\nThank you for shopping at AAA! 🙏`;
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(msg)}`)
      .catch(() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`));
  };

  if (!sale) {
    return <View style={styles.center}><Text>Loading...</Text></View>;
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {/* Receipt Card */}
        <View style={styles.receiptCard}>
          {/* Header */}
          <View style={styles.receiptHeader}>
            <Text style={styles.shopName}>★ AAA ★</Text>
            <Text style={styles.shopSub}>Appliance Store</Text>
            <Text style={styles.shopSub}>Adum / Kejetia, Kumasi 🇬🇭</Text>
          </View>

          <View style={styles.dashed} />

          {/* Info */}
          {[
            ['Receipt No.', sale.receipt_number],
            ['Date', new Date(sale.created_at).toLocaleString('en-GH')],
            ['Cashier', sale.cashier_name],
            ...(sale.customer_name ? [['Customer', sale.customer_name]] : []),
            ['Payment', sale.payment_method],
          ].map(([k,v]) => (
            <View key={k} style={styles.infoRow}>
              <Text style={styles.infoKey}>{k}:</Text>
              <Text style={styles.infoVal}>{v}</Text>
            </View>
          ))}

          <View style={styles.dashed} />

          {/* Items */}
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 2 }]}>ITEM</Text>
            <Text style={[styles.th, { width: 30, textAlign: 'center' }]}>QTY</Text>
            <Text style={[styles.th, { width: 70, textAlign: 'right' }]}>PRICE</Text>
          </View>
          {(sale.items || []).map(item => (
            <View key={item.id} style={styles.itemRow}>
              <Text style={[styles.td, { flex: 2 }]} numberOfLines={2}>{item.product_name}</Text>
              <Text style={[styles.td, { width: 30, textAlign: 'center' }]}>{item.quantity}</Text>
              <Text style={[styles.td, { width: 70, textAlign: 'right', fontWeight: '700' }]}>{fmt(item.subtotal)}</Text>
            </View>
          ))}

          <View style={styles.dashed} />

          {/* Total */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>TOTAL:</Text>
            <Text style={styles.totalValue}>{fmt(sale.total_amount)}</Text>
          </View>

          <View style={styles.dashed} />
          <Text style={styles.thanks}>Thank you for shopping at AAA! 🙏</Text>
          <Text style={styles.thanks}>Please keep this receipt.</Text>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={shareWhatsApp}>
          <Text style={styles.actionIcon}>📲</Text>
          <Text style={styles.actionLabel}>WhatsApp</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={printReceipt}>
          <Text style={styles.actionIcon}>🖨️</Text>
          <Text style={styles.actionLabel}>Print</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={shareReceipt}>
          <Text style={styles.actionIcon}>📤</Text>
          <Text style={styles.actionLabel}>Share PDF</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  receiptCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 20, ...SHADOW.md,
    maxWidth: 360, alignSelf: 'center', width: '100%',
  },
  receiptHeader: { alignItems: 'center', paddingBottom: 12 },
  shopName: { fontSize: 26, fontWeight: '900', color: COLORS.green, letterSpacing: 3 },
  shopSub:  { fontSize: 11, color: COLORS.textLight, marginTop: 2 },
  dashed:   { borderTopWidth: 1, borderTopColor: COLORS.border, borderStyle: 'dashed', marginVertical: 10 },

  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  infoKey: { fontSize: 12, color: COLORS.textLight },
  infoVal: { fontSize: 12, fontWeight: '700', color: COLORS.textDark, flex: 1, textAlign: 'right' },

  tableHeader: { flexDirection: 'row', borderBottomWidth: 1, borderColor: COLORS.textDark, paddingBottom: 6, marginBottom: 4 },
  th: { fontSize: 11, fontWeight: '800', color: COLORS.textDark },
  itemRow: { flexDirection: 'row', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  td: { fontSize: 12, color: COLORS.textDark },

  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  totalLabel: { fontSize: FONTS.sizes.lg, fontWeight: '900', color: COLORS.textDark },
  totalValue: { fontSize: FONTS.sizes.xl, fontWeight: '900', color: COLORS.green },

  thanks: { textAlign: 'center', fontSize: 12, color: COLORS.textLight, marginTop: 4 },

  actions: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', backgroundColor: COLORS.white,
    padding: 16, paddingBottom: 30, gap: 12, ...SHADOW.lg,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  actionBtn:   { flex: 1, alignItems: 'center', backgroundColor: COLORS.greenBg, borderRadius: RADIUS.md, paddingVertical: 12 },
  actionIcon:  { fontSize: 22 },
  actionLabel: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.greenDark, marginTop: 4 },
});
