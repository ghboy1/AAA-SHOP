/**
 * AAA Appliance Manager — Login Screen
 */

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, StatusBar, Alert, ScrollView,
} from 'react-native';
import { loginUser } from '../database/db';
import { useAuth } from '../utils/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';

export default function LoginScreen() {
  const { signIn }            = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      Alert.alert('Missing Info', 'Please enter your username and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await loginUser(username.trim(), password);
      if (user) {
        await signIn(user);
      } else {
        Alert.alert('❌ Wrong Details', 'Username or password is incorrect. Try again.');
      }
    } catch (e) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.greenDark} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>AAA</Text>
          </View>
          <Text style={styles.shopName}>Appliance Store</Text>
          <Text style={styles.shopSub}>Adum / Kejetia, Kumasi 🇬🇭</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔐 Staff Login</Text>

          {/* Username */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Username</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputIcon}>👤</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your username"
                placeholderTextColor={COLORS.textLight}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Enter your password"
                placeholderTextColor={COLORS.textLight}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                <Text style={{ fontSize: 18 }}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Button */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.loginBtnText}>
              {loading ? '⏳ Logging in...' : '✅  Log In'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.hint}>Forgot password? Ask the shop owner.</Text>
        </View>

        <Text style={styles.footer}>AAA Appliance Manager v1.0</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: COLORS.greenDark },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },

  header: { alignItems: 'center', marginBottom: 28 },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.gold,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    ...SHADOW.lg,
  },
  logoText: {
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.textDark,
    letterSpacing: 3,
  },
  shopName: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.white, letterSpacing: 0.5 },
  shopSub:  { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.75)', marginTop: 4 },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 24,
    ...SHADOW.lg,
  },
  cardTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 20,
    textAlign: 'center',
  },

  inputGroup: { marginBottom: 16 },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textDark, marginBottom: 7 },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
  },
  inputIcon: { fontSize: 18, marginRight: 8 },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: FONTS.sizes.md,
    color: COLORS.textDark,
  },
  eyeBtn: { padding: 8 },

  loginBtn: {
    backgroundColor: COLORS.green,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
    ...SHADOW.md,
  },
  loginBtnText: { color: COLORS.white, fontWeight: '800', fontSize: FONTS.sizes.lg, letterSpacing: 0.3 },

  hint:   { textAlign: 'center', color: COLORS.textLight, fontSize: FONTS.sizes.xs, marginTop: 14 },
  footer: { textAlign: 'center', color: 'rgba(255,255,255,0.45)', fontSize: FONTS.sizes.xs, marginTop: 24 },
});
