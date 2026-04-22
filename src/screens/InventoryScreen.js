/**
 * AAA Appliance Manager — Inventory Screen
 */

import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, Alert, Modal, ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  getInventoryProducts, getCategories, addProduct,
  updateProduct, toggleProduct, adjustStock,
} from '../database/db';
import { useAuth } from '../utils/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';
import { PrimaryButton, Badge, ScreenHeader, GhostButton, Input } from '../components/SharedComponents';

const EMPTY_FORM = { name:'', sku:'', categoryId:null, costPrice:'', sellingPrice:'', stockQty:'0' };

export default function InventoryScreen({ navigation }) {
  const { user } = useAuth();
  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch]         = useState('');

  // Add/Edit modal
  const [showForm, setShowForm]   = useState(false);
  const [editProduct, setEditProd] = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);

  // Adjust stock modal
  const [showAdjust, setShowAdjust] = useState(false);
  const [adjProduct, setAdjProduct] = useState(null);
  const [adjQty, setAdjQty]         = useState('');
  const [adjType, setAdjType]       = useState('add');
  const [adjReason, setAdjReason]   = useState('');

  useFocusEffect(useCallback(() => {
    loadData();
  }, []));

  const loadData = async (s = search) => {
    const [prods, cats] = await Promise.all([
      getInventoryProducts(s),
      getCategories(),
    ]);
    setProducts(prods);
    setCategories(cats);
  };

  const openAdd = () => {
    setEditProd(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (product) => {
    setEditProd(product);
    setForm({
      name:         product.name,
      sku:          product.sku || '',
      categoryId:   product.category_id,
      costPrice:    String(product.cost_price),
      sellingPrice: String(product.selling_price),
      stockQty:     String(product.stock_qty),
    });
    setShowForm(true);
  };

  const saveProduct = async () => {
    if (!form.name.trim()) { Alert.alert('Error', 'Product name is required.'); return; }
    const cost = parseFloat(form.costPrice) || 0;
    const sell = parseFloat(form.sellingPrice) || 0;
    const qty  = parseInt(form.stockQty) || 0;

    if (editProduct) {
      await updateProduct(editProduct.id, form.name.trim(), form.sku, form.categoryId, cost, sell);
      Alert.alert('✅ Updated', `"${form.name}" has been updated.`);
    } else {
      await addProduct(form.name.trim(), form.sku, form.categoryId, cost, sell, qty, user.id);
      Alert.alert('✅ Added', `"${form.name}" added to inventory!`);
    }
    setShowForm(false);
    loadData();
  };

  const handleToggle = (product) => {
    Alert.alert(
      product.is_active ? 'Deactivate Product?' : 'Activate Product?',
      `"${product.name}"`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: async () => { await toggleProduct(product.id); loadData(); } },
      ]
    );
  };

  const openAdjust = (product) => {
    setAdjProduct(product);
    setAdjQty('1');
    setAdjType('add');
    setAdjReason('');
    setShowAdjust(true);
  };

  const saveAdjust = async () => {
    const qty = parseInt(adjQty);
    if (!qty || qty <= 0) { Alert.alert('Error', 'Enter a valid quantity.'); return; }
    if (!adjReason.trim()) { Alert.alert('Error', 'Please enter a reason.'); return; }
    if (adjType === 'subtract' && qty > adjProduct.stock_qty) {
      Alert.alert('Error', `Only ${adjProduct.stock_qty} in stock!`); return;
    }
    await adjustStock(adjProduct.id, user.id, adjType, qty, adjReason.trim());
    setShowAdjust(false);
    loadData();
    Alert.alert('✅ Done', 'Stock adjusted successfully.');
  };

  const fmt = (n) => `₵${Number(n).toFixed(2)}`;

  const renderItem = ({ item }) => {
    const isLow  = item.stock_qty > 0 && item.stock_qty <= 5;
    const isOut  = item.stock_qty === 0;
    const margin = item.selling_price > 0 ? ((item.selling_price - item.cost_price) / item.selling_price * 100) : 0;

    return (
      <View style={[
        styles.productRow,
        !item.is_active && { opacity: 0.55 },
        isOut && { borderLeftColor: COLORS.red, borderLeftWidth: 3 },
        isLow && { borderLeftColor: COLORS.yellow, borderLeftWidth: 3 },
      ]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.prodName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.prodCat}>{item.category_name || 'No Category'}</Text>
          <View style={styles.prodPriceRow}>
            <Text style={styles.prodPrice}>{fmt(item.selling_price)}</Text>
            <Text style={styles.prodMargin}>  {margin.toFixed(0)}% margin</Text>
          </View>
        </View>

        <View style={styles.prodRight}>
          <Text style={[
            styles.prodStock,
            isOut ? { color: COLORS.red } : isLow ? { color: '#92400e' } : { color: COLORS.green }
          ]}>
            {isOut ? '❌ OUT' : `📦 ${item.stock_qty}`}
          </Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => openAdjust(item)}>
              <Text style={{ fontSize: 16 }}>±</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
              <Text style={{ fontSize: 14 }}>✏️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { borderColor: item.is_active ? COLORS.red : COLORS.green }]}
              onPress={() => handleToggle(item)}
            >
              <Text style={{ fontSize: 14 }}>{item.is_active ? '🚫' : '✅'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.topBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Search products..."
          placeholderTextColor={COLORS.textLight}
          value={search}
          onChangeText={t => { setSearch(t); loadData(t); }}
        />
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* More links */}
      <View style={styles.linkRow}>
        <TouchableOpacity onPress={() => navigation.navigate('StockLog')} style={styles.link}>
          <Text style={styles.linkText}>📋 Stock Log</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Categories')} style={styles.link}>
          <Text style={styles.linkText}>🏷️ Categories</Text>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={{ padding: 12, paddingBottom: 30 }}
        ListEmptyComponent={
          <View style={{ alignItems:'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 40 }}>📦</Text>
            <Text style={{ color: COLORS.textLight, marginTop: 10 }}>No products found</Text>
          </View>
        }
      />

      {/* ── Add/Edit Modal ─────────────────────────────────────── */}
      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowForm(false)}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{editProduct ? '✏️ Edit Product' : '➕ Add Product'}</Text>
            <TouchableOpacity onPress={() => setShowForm(false)}>
              <Text style={{ fontSize: 22, color: COLORS.white }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Input label="Product Name *" value={form.name} onChangeText={t => setForm({...form, name: t})} placeholder="e.g. LG 32-Inch TV" />
            <Input label="SKU / Code (optional)" value={form.sku} onChangeText={t => setForm({...form, sku: t})} placeholder="Optional code" />

            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {[{id: null, name: 'None'}, ...categories].map(c => (
                <TouchableOpacity
                  key={String(c.id)}
                  style={[styles.catChip, form.categoryId === c.id && styles.catChipActive]}
                  onPress={() => setForm({...form, categoryId: c.id})}
                >
                  <Text style={[styles.catChipText, form.categoryId === c.id && {color: COLORS.white}]}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Input label="Cost Price (₵) *" value={form.costPrice} onChangeText={t => setForm({...form, costPrice: t})} keyboardType="decimal-pad" placeholder="0.00" />
              </View>
              <View style={{ flex: 1 }}>
                <Input label="Selling Price (₵) *" value={form.sellingPrice} onChangeText={t => setForm({...form, sellingPrice: t})} keyboardType="decimal-pad" placeholder="0.00" />
              </View>
            </View>

            {/* Profit preview */}
            {form.costPrice && form.sellingPrice ? (
              <View style={styles.profitPreview}>
                <Text style={styles.profitText}>
                  Profit: ₵{(parseFloat(form.sellingPrice||0) - parseFloat(form.costPrice||0)).toFixed(2)}
                  {'  '}|{'  '}
                  {parseFloat(form.sellingPrice||0) > 0
                    ? ((parseFloat(form.sellingPrice||0) - parseFloat(form.costPrice||0)) / parseFloat(form.sellingPrice||0) * 100).toFixed(1)
                    : 0}% margin
                </Text>
              </View>
            ) : null}

            {!editProduct && (
              <Input label="Opening Stock" value={form.stockQty} onChangeText={t => setForm({...form, stockQty: t})} keyboardType="number-pad" placeholder="0" />
            )}

            <PrimaryButton title={editProduct ? 'Save Changes' : 'Add Product'} onPress={saveProduct} style={{ marginTop: 8 }} />
          </ScrollView>
        </View>
      </Modal>

      {/* ── Adjust Stock Modal ─────────────────────────────────── */}
      <Modal visible={showAdjust} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAdjust(false)}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>📦 Adjust Stock</Text>
            <TouchableOpacity onPress={() => setShowAdjust(false)}>
              <Text style={{ fontSize: 22, color: COLORS.white }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {adjProduct && (
              <View style={styles.adjProductInfo}>
                <Text style={styles.adjProductName}>{adjProduct.name}</Text>
                <Text style={styles.adjCurrentStock}>Current Stock: <Text style={{ color: COLORS.green, fontWeight: '800' }}>{adjProduct.stock_qty}</Text></Text>
              </View>
            )}

            <Text style={styles.label}>Adjustment Type</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
              <TouchableOpacity style={[styles.adjTypeBtn, adjType === 'add' && { backgroundColor: COLORS.greenLight, borderColor: COLORS.green }]} onPress={() => setAdjType('add')}>
                <Text style={[styles.adjTypeTxt, adjType === 'add' && { color: COLORS.greenDark }]}>➕ Add Stock</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.adjTypeBtn, adjType === 'subtract' && { backgroundColor: COLORS.redLight, borderColor: COLORS.red }]} onPress={() => setAdjType('subtract')}>
                <Text style={[styles.adjTypeTxt, adjType === 'subtract' && { color: COLORS.red }]}>➖ Remove</Text>
              </TouchableOpacity>
            </View>

            <Input label="Quantity" value={adjQty} onChangeText={setAdjQty} keyboardType="number-pad" placeholder="e.g. 5" />
            <Input label="Reason *" value={adjReason} onChangeText={setAdjReason} placeholder="e.g. Restock from supplier" />

            <PrimaryButton title="Save Adjustment" onPress={saveAdjust}
              color={adjType === 'add' ? COLORS.green : COLORS.red} style={{ marginTop: 8 }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  topBar: { flexDirection: 'row', padding: 12, gap: 10, alignItems: 'center' },
  searchInput: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.md,
    paddingHorizontal: 14, paddingVertical: 11,
    fontSize: FONTS.sizes.md, color: COLORS.textDark, ...SHADOW.sm,
  },
  addBtn: {
    backgroundColor: COLORS.green, borderRadius: RADIUS.md,
    paddingHorizontal: 16, paddingVertical: 11, ...SHADOW.sm,
  },
  addBtnText: { color: COLORS.white, fontWeight: '800', fontSize: FONTS.sizes.md },

  linkRow: { flexDirection: 'row', paddingHorizontal: 12, gap: 10, marginBottom: 6 },
  link: { backgroundColor: COLORS.white, borderRadius: RADIUS.sm, paddingHorizontal: 12, paddingVertical: 8, ...SHADOW.sm },
  linkText: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.greenDark },

  productRow: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 14, marginBottom: 10, flexDirection: 'row',
    alignItems: 'flex-start', ...SHADOW.sm,
  },
  prodName:     { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.textDark },
  prodCat:      { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 3 },
  prodPriceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  prodPrice:    { fontSize: FONTS.sizes.md, fontWeight: '800', color: COLORS.green },
  prodMargin:   { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
  prodRight:    { alignItems: 'flex-end' },
  prodStock:    { fontSize: FONTS.sizes.md, fontWeight: '800' },
  actionBtn: {
    width: 34, height: 34, borderRadius: 8,
    borderWidth: 1.5, borderColor: COLORS.border,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: COLORS.background,
  },

  modal: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.green, paddingHorizontal: 20, paddingVertical: 16, paddingTop: 52,
  },
  modalTitle: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '800' },

  label: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textDark, marginBottom: 8 },
  catChip: {
    borderRadius: RADIUS.full, paddingHorizontal: 14, paddingVertical: 7,
    backgroundColor: COLORS.white, marginRight: 8, borderWidth: 1.5, borderColor: COLORS.border,
  },
  catChipActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  catChipText:   { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textMid },

  profitPreview: { backgroundColor: COLORS.greenLight, borderRadius: RADIUS.md, padding: 10, marginBottom: 14 },
  profitText:    { color: COLORS.greenDark, fontWeight: '700', fontSize: FONTS.sizes.sm, textAlign: 'center' },

  adjProductInfo: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 14, marginBottom: 16, ...SHADOW.sm },
  adjProductName: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.textDark },
  adjCurrentStock:{ fontSize: FONTS.sizes.sm, color: COLORS.textMid, marginTop: 4 },
  adjTypeBtn: {
    flex: 1, paddingVertical: 12, borderRadius: RADIUS.md,
    borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', backgroundColor: COLORS.white,
  },
  adjTypeTxt: { fontWeight: '700', fontSize: FONTS.sizes.sm, color: COLORS.textMid },
});
