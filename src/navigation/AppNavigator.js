/**
 * AAA Appliance Manager — Navigation
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../utils/AuthContext';

import LoginScreen      from '../screens/LoginScreen';
import DashboardScreen  from '../screens/DashboardScreen';
import POSScreen        from '../screens/POSScreen';
import InventoryScreen  from '../screens/InventoryScreen';
import ReportsScreen    from '../screens/ReportsScreen';
import UsersScreen      from '../screens/UsersScreen';
import ReceiptScreen    from '../screens/ReceiptScreen';
import StockLogScreen   from '../screens/StockLogScreen';
import CategoriesScreen from '../screens/CategoriesScreen';

import { COLORS, FONTS, RADIUS, SHADOW } from '../styles/theme';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// ── OWNER TABS ────────────────────────────────────────────────────────────────
function OwnerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle:      { backgroundColor: COLORS.green },
        headerTintColor:  COLORS.white,
        headerTitleStyle: { fontWeight: '800', fontSize: FONTS.sizes.lg },
        tabBarActiveTintColor:   COLORS.green,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          height: 64,
          paddingBottom: 8,
          paddingTop: 4,
          backgroundColor: COLORS.white,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          ...SHADOW.md,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: -2 },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: '📊 Dashboard',
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 22 }}>{focused ? '📊' : '📉'}</Text>,
          headerTitle: '🏪 AAA — Dashboard',
        }}
      />
      <Tab.Screen
        name="POS"
        component={POSScreen}
        options={{
          title: '🛒 POS',
          tabBarLabel: 'Sell',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 22 }}>{focused ? '🛒' : '🏪'}</Text>,
          headerTitle: '🛒 Make a Sale',
        }}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryScreen}
        options={{
          title: '📦 Inventory',
          tabBarLabel: 'Stock',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 22 }}>📦</Text>,
          headerTitle: '📦 Inventory',
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          title: '📈 Reports',
          tabBarLabel: 'Reports',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 22 }}>📈</Text>,
          headerTitle: '📈 Sales Reports',
        }}
      />
      <Tab.Screen
        name="Users"
        component={UsersScreen}
        options={{
          title: '👥 Staff',
          tabBarLabel: 'Staff',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 22 }}>👥</Text>,
          headerTitle: '👥 Staff & Workers',
        }}
      />
    </Tab.Navigator>
  );
}

// ── WORKER TABS ───────────────────────────────────────────────────────────────
function WorkerTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle:      { backgroundColor: COLORS.green },
        headerTintColor:  COLORS.white,
        headerTitleStyle: { fontWeight: '800', fontSize: FONTS.sizes.lg },
        tabBarActiveTintColor:   COLORS.green,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          height: 64, paddingBottom: 8, paddingTop: 4,
          backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tab.Screen
        name="POS"
        component={POSScreen}
        options={{
          tabBarLabel: 'Sell',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>🛒</Text>,
          headerTitle: '🛒 Make a Sale',
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          tabBarLabel: 'My Sales',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>📋</Text>,
          headerTitle: '📋 My Sales',
        }}
      />
    </Tab.Navigator>
  );
}

// ── ROOT NAVIGATOR ────────────────────────────────────────────────────────────
export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashLogo}>AAA</Text>
        <Text style={styles.splashSub}>Appliance Store</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen
              name="Main"
              component={user.role === 'owner' ? OwnerTabs : WorkerTabs}
            />
            <Stack.Screen
              name="Receipt"
              component={ReceiptScreen}
              options={{
                headerShown: true,
                headerTitle: '🧾 Receipt',
                headerStyle: { backgroundColor: COLORS.green },
                headerTintColor: COLORS.white,
                headerTitleStyle: { fontWeight: '800' },
              }}
            />
            <Stack.Screen
              name="StockLog"
              component={StockLogScreen}
              options={{
                headerShown: true,
                headerTitle: '📋 Stock Log',
                headerStyle: { backgroundColor: COLORS.green },
                headerTintColor: COLORS.white,
                headerTitleStyle: { fontWeight: '800' },
              }}
            />
            <Stack.Screen
              name="Categories"
              component={CategoriesScreen}
              options={{
                headerShown: true,
                headerTitle: '🏷️ Categories',
                headerStyle: { backgroundColor: COLORS.green },
                headerTintColor: COLORS.white,
                headerTitleStyle: { fontWeight: '800' },
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1, backgroundColor: COLORS.green,
    justifyContent: 'center', alignItems: 'center',
  },
  splashLogo: {
    fontSize: 60, fontWeight: '900', color: COLORS.gold,
    letterSpacing: 8, textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8,
  },
  splashSub: { fontSize: FONTS.sizes.lg, color: COLORS.white, marginTop: 8, fontWeight: '600' },
});
