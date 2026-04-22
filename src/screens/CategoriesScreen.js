/**
 * AAA Appliance Manager — Categories Screen (async-safe)
 */

import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getCategories, addCategory, deleteCategory, getCategoryProductCount } from '../database/db';
import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';

export default function CategoriesScreen() {
  const [categories, setCategories] = useState([]);
  const [counts, setCounts]         = useState({});   // { [catId]: count }
  const [newName, setNewName]       = useState('');

  useFocusEffect(useCallback(() => { load(); }, []));

  const load = async () => {
    const cats = await getCategories();
    setCategories(cats);
    // Load product counts for all categories
    const map = {};
    for (const c of cats) {
      map[c.id] = await getCategoryProductCount(c.id);
    }
    setCounts(map);
  };

  const handleAdd = async () => {
    if (!newName.trim()) { Alert.alert('Error', 'Enter a category name.'); return; }
    try {
      await addCategory(newName.trim());
      setNewName('');
      load();
    } catch (e) {
      Alert.alert('Error', e.message?.includes('UNIQUE') ? 'Category already exists.' : e.message);
    }
  };

  const handleDelete = async (cat) => {
    const count = counts[cat.id] || 0;
    if (count > 0) {
      Alert.alert('Cannot Delete', `"${cat.name}" has ${count} product(s). Reassign them first.`);
      return;
    }
    Alert.alert('Delete?', `Delete category "${cat.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => { await deleteCategory(cat.id); load(); },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      {/* Add Form */}
      <View style={styles.addForm}>
        <TextInput
          style={styles.input}
          placeholder="New category name..."
          placeholderTextColor={COLORS.textLight}
          value={newName}
          onChangeText={setNewName}
          returnKeyType="done"
          onSubmitEditing={handleAdd}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={categories}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={{ padding: 12, paddingBottom: 30 }}
        renderItem={({ item }) => {
          const count = counts[item.id] || 0;
          return (
            <View style={styles.catRow}>
              <View style={styles.catIcon}>
                <Text style={{ fontSize: 20 }}>🏷️</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.catName}>{item.name}</Text>
                <Text style={styles.catCount}>{count} product(s)</Text>
              </View>
              <TouchableOpacity
                style={[styles.delBtn, count > 0 && { opacity: 0.35 }]}
                onPress={() => handleDelete(item)}
              >
                <Text style={{ fontSize: 16 }}>🗑️</Text>
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <Text style={{ color: COLORS.textLight }}>No categories yet. Add one above.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  addForm: {
    flexDirection: 'row', padding: 12, gap: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  input: {
    flex: 1, backgroundColor: COLORS.background,
    borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 11,
    fontSize: FONTS.sizes.md, color: COLORS.textDark,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  addBtn:     { backgroundColor: COLORS.green, borderRadius: RADIUS.md, paddingHorizontal: 16, paddingVertical: 11 },
  addBtnText: { color: COLORS.white, fontWeight: '800', fontSize: FONTS.sizes.sm },
  catRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 14, marginBottom: 8, ...SHADOW.sm,
  },
  catIcon:  { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.greenLight, justifyContent: 'center', alignItems: 'center' },
  catName:  { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.textDark },
  catCount: { fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 3 },
  delBtn:   { padding: 8 },
});
