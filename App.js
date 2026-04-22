/**
 * AAA Appliance Manager — App Entry Point
 * React Native + Expo
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { initDatabase } from './src/database/db';
import { AuthProvider } from './src/utils/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { COLORS } from './src/styles/theme';

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [error, setError]     = useState(null);

  useEffect(() => {
    initDatabase()
      .then(() => setDbReady(true))
      .catch(e => { console.error('DB init error:', e); setError(e.message); });
  }, []);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 40 }}>❌</Text>
        <Text style={{ color: 'red', marginTop: 10, textAlign: 'center' }}>{error}</Text>
      </View>
    );
  }

  if (!dbReady) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashLogo}>AAA</Text>
        <Text style={styles.splashSub}>Loading...</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <StatusBar style="light" backgroundColor={COLORS.greenDark} />
          <AppNavigator />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  splash: {
    flex: 1, backgroundColor: COLORS.green,
    justifyContent: 'center', alignItems: 'center',
  },
  splashLogo: {
    fontSize: 72, fontWeight: '900', color: COLORS.gold,
    letterSpacing: 12,
  },
  splashSub: { color: '#fff', fontSize: 16, marginTop: 12 },
});
