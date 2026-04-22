/**
 * AAA Appliance Manager — Auth Context
 * Stores logged-in user session in SecureStore
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { logActivity } from '../database/db';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on app launch
  useEffect(() => {
    const restore = async () => {
      try {
        const stored = await SecureStore.getItemAsync('aaa_user');
        if (stored) setUser(JSON.parse(stored));
      } catch (e) {
        console.warn('Session restore error:', e);
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const signIn = async (userData) => {
    setUser(userData);
    await SecureStore.setItemAsync('aaa_user', JSON.stringify(userData));
    logActivity(userData.id, 'LOGIN', `${userData.full_name} logged in`);
  };

  const signOut = async () => {
    if (user) logActivity(user.id, 'LOGOUT', `${user.full_name} logged out`);
    setUser(null);
    await SecureStore.deleteItemAsync('aaa_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
