/**
 * AAA Appliance Manager — Users / Settings Screen (Owner)
 */

import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  Modal, ScrollView, Alert, TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getAllUsers, addUser, toggleUser, resetPassword } from '../database/db';
import { useAuth } from '../utils/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';
import { PrimaryButton, Input, Badge } from '../components/SharedComponents';

export default function UsersScreen() {
  const { user: currentUser, signOut } = useAuth();
  const [users, setUsers]     = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showReset, setShowReset]   = useState(false);
  const [selectedUser, setSelected] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  // Add user form
  const [form, setForm] = useState({ username:'', fullName:'', password:'', role:'worker' });

  useFocusEffect(useCallback(() => { getAllUsers().then(setUsers); }, []));

  const handleAdd = async () => {
    if (!form.username.trim() || !form.fullName.trim() || !form.password) {
      Alert.alert('Error', 'All fields are required.'); return;
    }
    if (form.password.length < 4) {
      Alert.alert('Error', 'Password must be at least 4 characters.'); return;
    }
    try {
      await addUser(form.username.trim().toLowerCase(), form.fullName.trim(), form.password, form.role);
      setShowAdd(false);
      setForm({ username:'', fullName:'', password:'', role:'worker' });
      getAllUsers().then(setUsers);
      Alert.alert('✅ Done', `Worker "${form.fullName}" added!`);
    } catch (e) {
      Alert.alert('Error', e.message?.includes('UNIQUE') ? 'Username already exists.' : e.message);
    }
  };

  const handleToggle = (u) => {
    if (u.id === currentUser.id) { Alert.alert('Error', 'Cannot deactivate your own account!'); return; }
    Alert.alert(
      u.is_active ? 'Deactivate Worker?' : 'Activate Worker?',
      `"${u.full_name}"`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: async () => { await toggleUser(u.id); getAllUsers().then(setUsers); } },
      ]
    );
  };

  const handleReset = async () => {
    if (!newPassword || newPassword.length < 4) {
      Alert.alert('Error', 'Password must be at least 4 characters.'); return;
    }
    await resetPassword(selectedUser.id, newPassword);
    setShowReset(false);
    setNewPassword('');
    Alert.alert('✅ Done', `Password reset for "${selectedUser.full_name}".`);
  };

  const renderUser = ({ item }) => (
    <View style={[styles.userRow, !item.is_active && { opacity: 0.5 }]}>
      <View style={styles.userAvatar}>
        <Text style={styles.userAvatarText}>{item.full_name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.userName}>{item.full_name}</Text>
        <Text style={styles.userUsername}>@{item.username}</Text>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
          <Badge
            label={item.role === 'owner' ? '👑 Owner' : '👷 Worker'}
            color={item.role === 'owner' ? '#fef3c7' : COLORS.greenLight}
            textColor={item.role === 'owner' ? '#92400e' : COLORS.greenDark}
          />
          <Badge
            label={item.is_active ? 'Active' : 'Inactive'}
            color={item.is_active ? COLORS.greenLight : '#f1f3f5'}
            textColor={item.is_active ? COLORS.greenDark : COLORS.textLight}
          />
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => { setSelected(item); setNewPassword(''); setShowReset(true); }}
        >
          <Text style={{ fontSize: 14 }}>🔑</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { borderColor: item.is_active ? COLORS.red : COLORS.green }]}
          onPress={() => handleToggle(item)}
        >
          <Text style={{ fontSize: 14 }}>{item.is_active ? '🚫' : '✅'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <Text style={styles.heading}>👥 Staff / Workers</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
          <Text style={styles.addBtnText}>+ Add Worker</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={{ padding: 12, paddingBottom: 30 }}
      />

      {/* Sign Out */}
      <View style={{ padding: 16, paddingTop: 0 }}>
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={() => Alert.alert('Log Out?', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Log Out', style: 'destructive', onPress: signOut },
          ])}
        >
          <Text style={styles.signOutText}>🚪 Log Out</Text>
        </TouchableOpacity>
      </View>

      {/* Add Worker Modal */}
      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>➕ Add New Worker</Text>
            <TouchableOpacity onPress={() => setShowAdd(false)}>
              <Text style={{ fontSize: 22, color: COLORS.white }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Input label="Full Name *" value={form.fullName} onChangeText={t => setForm({...form, fullName: t})} placeholder="e.g. Abena Asante" />
            <Input label="Username *" value={form.username} onChangeText={t => setForm({...form, username: t})} placeholder="e.g. abena (lowercase)" autoCapitalize="none" />
            <Input label="Password *" value={form.password} onChangeText={t => setForm({...form, password: t})} placeholder="Min. 4 characters" secureTextEntry />

            <Text style={styles.label}>Role</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
              {['worker', 'owner'].map(r => (
                <TouchableOpacity
                  key={r}
                  style={[styles.roleBtn, form.role === r && styles.roleBtnActive]}
                  onPress={() => setForm({...form, role: r})}
                >
                  <Text style={[styles.roleTxt, form.role === r && { color: COLORS.white }]}>
                    {r === 'owner' ? '👑 Owner' : '👷 Worker'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <PrimaryButton title="Add Worker" onPress={handleAdd} />
          </ScrollView>
        </View>
      </Modal>

      {/* Reset Password Modal */}
      <Modal visible={showReset} animationType="slide" presentationStyle="formSheet" onRequestClose={() => setShowReset(false)}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>🔑 Reset Password</Text>
            <TouchableOpacity onPress={() => setShowReset(false)}>
              <Text style={{ fontSize: 22, color: COLORS.white }}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={{ padding: 16 }}>
            {selectedUser && (
              <Text style={{ fontSize: FONTS.sizes.md, fontWeight: '700', marginBottom: 16, color: COLORS.textDark }}>
                For: {selectedUser.full_name}
              </Text>
            )}
            <Input label="New Password *" value={newPassword} onChangeText={setNewPassword} secureTextEntry placeholder="Min. 4 characters" />
            <PrimaryButton title="Reset Password" onPress={handleReset} color={COLORS.yellow} textStyle={{ color: COLORS.textDark }} style={{ marginTop: 8 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  heading: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textDark },
  addBtn:  { backgroundColor: COLORS.green, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnText: { color: COLORS.white, fontWeight: '800', fontSize: FONTS.sizes.sm },

  userRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 14, marginBottom: 10, ...SHADOW.sm,
  },
  userAvatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: COLORS.greenLight, justifyContent: 'center', alignItems: 'center',
  },
  userAvatarText: { fontSize: FONTS.sizes.xl, fontWeight: '900', color: COLORS.greenDark },
  userName:     { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.textDark },
  userUsername: { fontSize: FONTS.sizes.xs, color: COLORS.textLight },

  actionBtn: {
    width: 34, height: 34, borderRadius: 8,
    borderWidth: 1.5, borderColor: COLORS.border,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: COLORS.background,
  },

  signOutBtn: {
    backgroundColor: COLORS.redLight, borderRadius: RADIUS.md,
    padding: 15, alignItems: 'center',
  },
  signOutText: { color: COLORS.red, fontWeight: '800', fontSize: FONTS.sizes.md },

  modal: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.green, paddingHorizontal: 20, paddingVertical: 16, paddingTop: 52,
  },
  modalTitle: { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '800' },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textDark, marginBottom: 8 },
  roleBtn: {
    flex: 1, paddingVertical: 12, borderRadius: RADIUS.md,
    borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', backgroundColor: COLORS.white,
  },
  roleBtnActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  roleTxt: { fontWeight: '700', fontSize: FONTS.sizes.sm, color: COLORS.textMid },
});
