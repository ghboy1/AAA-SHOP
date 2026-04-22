/**
 * AAA Appliance Manager — POS Screen
 * Fast, touch-friendly point of sale for workers.
 */

import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getAllProducts, getCategories, processSale } from '../database/db';
import { useAuth } from '../utils/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';
import { PrimaryButton, Badge } from '../components/SharedComponents';

export default function POSScreen({ navigation }) {
  const { user } = useAuth();

  // Product state
  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch]         = useState('');
  const [catFilter, setCatFilter]   = useState(null);

  // Cart state
  const [cart, setCart]             = useState({});

  // Checkout modal
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [customerName, setCustomerName]   = useState('');
  const [processing, setProcessing]       = useState(false);

  // Success modal
  const [lastSale, setLastSale] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const loadProducts = async (s = search, c = catFilter) => {
    const [cats, prods] = await Promise.all([
      getCategories(),
      getAllProducts(s, c),
    ]);
    setCategories(cats);
    setProducts(prods);
  };

  useFocusEffect(useCallback(() => { loadProducts(); }, []));

  const handleSearch = async (text) => {
    setSearch(text);
    const prods = await getAllProducts(text, catFilter);
    setProducts(prods);
  };

  const handleCatFilter = async (id) => {
    const newCat = catFilter === id ? null : id;
    setCatFilter(newCat);
    const prods = await getAllProducts(search, newCat);
    setProducts(prods);
  };

  // Cart operations
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev[product.id];
      if (existing) {
        if (existing.qty >= product.stock_qty) {
          Alert.alert('⚠️ Stock Limit', `Only ${product.stock_qty} of "${product.name}" available.`);
          return prev;
        }
        return { ...prev, [product.id]: { ...existing, qty: existing.qty + 1 } };
      }
      return { ...prev, [product.id]: { ...product, qty: 1 } };
    });
  };

  const changeQty = (productId, delta) => {
    setCart(prev => {
      const item = prev[productId];
      if (!item) return prev;
      const newQty = item.qty + delta;
      if (newQty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      if (newQty > item.stock_qty) {
        Alert.alert('⚠️ Stock Limit', `Max ${item.stock_qty} available.`);
        return prev;
      }
      return { ...prev, [productId]: { ...item, qty: newQty } };
    });
  };

  const cartItems   = Object.values(cart);
  const cartTotal   = cartItems.reduce((s, i) => s + (i.selling_price * i.qty), 0);
  const cartCount   = cartItems.reduce((s, i) => s + i.qty, 0);

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Add products to cart first.');
      return;
    }
    setProcessing(true);
    try {
      const cartPayload = cartItems.map(i => ({
        product_id: i.id,
        name:       i.name,
        quantity:   i.qty,
      }));
      const result = await processSale(user.id, cartPayload, paymentMethod, customerName);
      setLastSale(result);
      setCart({});
      setCustomerName('');
      setPaymentMethod('Cash');
      setShowCheckout(false);
      setShowSuccess(true);
    } catch (e) {
      Alert.alert('❌ Sale Failed', e.message || 'Something went wrong.');
    } finally {
      setProcessing(false);
    }
  };

  const fmt = (n) => `₵${Number(n).toFixed(2)}`;

  // Render product card
  const renderProduct = ({ item }) => (
    <TouchableOpacity
      style={[styles.productCard, cart[item.id] && styles.productCardActive]}
      onPress={() => addToCart(item)}
      activeOpacity={0.78}
    >
      <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
      <Text style={styles.productPrice}>{fmt(item.selling_price)}</Text>
      <Text style={[styles.productStock, item.stock_qty <= 5 && { color: COLORS.red }]}>
        📦 {item.stock_qty} left
      </Text>
      {cart[item.id] && (
        <View style={styles.inCartBadge}>
          <Text style={styles.inCartText}>{cart[item.id].qty}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.root}>

      {/* ── Search ─────────────────────────────────────────────── */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍  Search products..."
          placeholderTextColor={COLORS.textLight}
          value={search}
          onChangeText={handleSearch}
        />
      </View>

      {/* ── Category Filter ────────────────────────────────────── */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8 }}>
        <TouchableOpacity
          style={[styles.catChip, !catFilter && styles.catChipActive]}
          onPress={() => handleCatFilter(null)}
        >
          <Text style={[styles.catChipText, !catFilter && styles.catChipTextActive]}>All</Text>
        </TouchableOpacity>
        {categories.map(c => (
          <TouchableOpacity
            key={c.id}
            style={[styles.catChip, catFilter === c.id && styles.catChipActive]}
            onPress={() => handleCatFilter(c.id)}
          >
            <Text style={[styles.catChipText, catFilter === c.id && styles.catChipTextActive]}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Product Grid ───────────────────────────────────────── */}
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={i => String(i.id)}
        numColumns={2}
        contentContainerStyle={{ padding: 10, paddingBottom: 120 }}
        columnWrapperStyle={{ gap: 10, marginBottom: 10 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 40 }}>📦</Text>
            <Text style={{ color: COLORS.textLight, marginTop: 10 }}>No products found</Text>
          </View>
        }
      />

      {/* ── Cart Floating Button ────────────────────────────────── */}
      {cartCount > 0 && (
        <TouchableOpacity style={styles.cartFab} onPress={() => setShowCheckout(true)} activeOpacity={0.88}>
          <View style={styles.cartFabInner}>
            <Text style={styles.cartFabText}>🛒  {cartCount} item{cartCount > 1 ? 's' : ''}</Text>
            <Text style={styles.cartFabTotal}>{fmt(cartTotal)}</Text>
          </View>
          <Text style={styles.cartFabArrow}>→</Text>
        </TouchableOpacity>
      )}

      {/* ── Checkout Modal ──────────────────────────────────────── */}
      <Modal visible={showCheckout} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowCheckout(false)}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>🛒 Review & Pay</Text>
            <TouchableOpacity onPress={() => setShowCheckout(false)}>
              <Text style={{ fontSize: 22, color: COLORS.white }}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
            {/* Cart Items */}
            {cartItems.map(item => (
              <View key={item.id} style={styles.cartRow}>
                <Text style={styles.cartItemName} numberOfLines={2}>{item.name}</Text>
                <View style={styles.qtyControl}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => changeQty(item.id, -1)}>
                    <Text style={styles.qtyBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyNum}>{item.qty}</Text>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => changeQty(item.id, 1)}>
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.cartItemPrice}>{fmt(item.selling_price * item.qty)}</Text>
              </View>
            ))}

            {/* Total */}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>TOTAL</Text>
              <Text style={styles.totalValue}>{fmt(cartTotal)}</Text>
            </View>

            {/* Customer */}
            <Text style={styles.fieldLabel}>Customer Name (optional)</Text>
            <TextInput
              style={styles.fieldInput}
              placeholder="Customer name..."
              placeholderTextColor={COLORS.textLight}
              value={customerName}
              onChangeText={setCustomerName}
            />

            {/* Payment Method */}
            <Text style={styles.fieldLabel}>Payment Method</Text>
            <View style={styles.paymentRow}>
              {['Cash', 'MoMo', 'Card'].map(pm => (
                <TouchableOpacity
                  key={pm}
                  style={[styles.pmChip, paymentMethod === pm && styles.pmChipActive]}
                  onPress={() => setPaymentMethod(pm)}
                >
                  <Text style={[styles.pmText, paymentMethod === pm && styles.pmTextActive]}>
                    {pm === 'Cash' ? '💵 Cash' : pm === 'MoMo' ? '📱 MoMo' : '💳 Card'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Complete Button */}
          <View style={{ padding: 16 }}>
            <PrimaryButton
              title={processing ? 'Processing...' : `✅  COMPLETE SALE — ${fmt(cartTotal)}`}
              onPress={handleCheckout}
              loading={processing}
              style={{ paddingVertical: 18 }}
            />
          </View>
        </View>
      </Modal>

      {/* ── Success Modal ───────────────────────────────────────── */}
      <Modal visible={showSuccess} animationType="fade" transparent onRequestClose={() => setShowSuccess(false)}>
        <View style={styles.successOverlay}>
          <View style={styles.successCard}>
            <Text style={{ fontSize: 60 }}>✅</Text>
            <Text style={styles.successTitle}>Sale Complete!</Text>
            {lastSale && (
              <>
                <Text style={styles.successReceipt}>Receipt: {lastSale.receiptNo}</Text>
                <Text style={styles.successAmount}>{fmt(lastSale.totalAmount)}</Text>
              </>
            )}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
              <TouchableOpacity
                style={styles.successBtn}
                onPress={() => {
                  setShowSuccess(false);
                  if (lastSale) navigation.navigate('Receipt', { saleId: lastSale.saleId });
                }}
              >
                <Text style={styles.successBtnText}>🖨️ Receipt</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.successBtn, { backgroundColor: COLORS.green }]}
                onPress={() => setShowSuccess(false)}
              >
                <Text style={[styles.successBtnText, { color: COLORS.white }]}>🛒 New Sale</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },

  searchBar: { padding: 10, paddingBottom: 0 },
  searchInput: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: FONTS.sizes.md,
    color: COLORS.textDark,
    ...SHADOW.sm,
  },

  catScroll: { maxHeight: 52 },
  catChip: {
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: COLORS.white,
    marginRight: 8,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  catChipActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  catChipText:   { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textMid },
  catChipTextActive: { color: COLORS.white },

  productCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 12,
    ...SHADOW.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  productCardActive: { borderColor: COLORS.green, backgroundColor: COLORS.greenBg },
  productName:  { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textDark, marginBottom: 6, lineHeight: 18 },
  productPrice: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.greenDark },
  productStock: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 4 },
  inCartBadge: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: COLORS.green, width: 24, height: 24, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  inCartText: { color: COLORS.white, fontWeight: '900', fontSize: 12 },

  empty: { flex: 1, alignItems: 'center', paddingTop: 60 },

  cartFab: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: COLORS.green,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOW.lg,
  },
  cartFabInner: {},
  cartFabText:  { color: COLORS.white, fontWeight: '800', fontSize: FONTS.sizes.md },
  cartFabTotal: { color: COLORS.gold, fontWeight: '900', fontSize: FONTS.sizes.lg },
  cartFabArrow: { color: COLORS.white, fontSize: 24, fontWeight: '900' },

  modal: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.green, paddingHorizontal: 20, paddingVertical: 16, paddingTop: 52,
  },
  modalTitle: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '800' },

  cartRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.md,
    padding: 12, marginBottom: 8, ...SHADOW.sm,
  },
  cartItemName: { flex: 1, fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textDark, marginRight: 8 },
  qtyControl:   { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qtyBtn: {
    width: 32, height: 32, borderRadius: 8,
    borderWidth: 2, borderColor: COLORS.green,
    justifyContent: 'center', alignItems: 'center',
  },
  qtyBtnText: { fontSize: 18, fontWeight: '800', color: COLORS.green, lineHeight: 22 },
  qtyNum:     { fontSize: FONTS.sizes.md, fontWeight: '800', minWidth: 28, textAlign: 'center' },
  cartItemPrice: { fontWeight: '800', fontSize: FONTS.sizes.md, color: COLORS.greenDark, minWidth: 70, textAlign: 'right' },

  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 14, borderTopWidth: 2, borderTopColor: COLORS.green, marginVertical: 6,
  },
  totalLabel: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.textDark },
  totalValue: { fontSize: FONTS.sizes.xl, fontWeight: '900', color: COLORS.green },

  fieldLabel: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textDark, marginBottom: 8, marginTop: 14 },
  fieldInput: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: FONTS.sizes.md, color: COLORS.textDark,
  },

  paymentRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  pmChip: {
    flex: 1, paddingVertical: 12, borderRadius: RADIUS.md,
    borderWidth: 2, borderColor: COLORS.border,
    alignItems: 'center', backgroundColor: COLORS.white,
  },
  pmChipActive: { backgroundColor: COLORS.greenLight, borderColor: COLORS.green },
  pmText:       { fontWeight: '700', fontSize: FONTS.sizes.sm, color: COLORS.textMid },
  pmTextActive: { color: COLORS.greenDark },

  successOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center', alignItems: 'center', padding: 24,
  },
  successCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 32, alignItems: 'center', width: '100%', ...SHADOW.lg,
  },
  successTitle:   { fontSize: FONTS.sizes.xxl, fontWeight: '900', color: COLORS.textDark, marginTop: 8 },
  successReceipt: { fontSize: FONTS.sizes.sm, color: COLORS.textLight, marginTop: 6 },
  successAmount:  { fontSize: FONTS.sizes.xxl, fontWeight: '900', color: COLORS.green, marginTop: 4 },
  successBtn: {
    flex: 1, backgroundColor: COLORS.background, borderRadius: RADIUS.md,
    paddingVertical: 13, alignItems: 'center',
  },
  successBtnText: { fontWeight: '800', fontSize: FONTS.sizes.md, color: COLORS.textDark },
});
