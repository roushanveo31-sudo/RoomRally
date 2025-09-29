import React, { createContext, useState, useContext } from 'react';
import { supabase } from '../api/supabase';
import { Alert } from 'react-native';

// A more specific type for the user profile data we expect from our 'players' table
type PlayerProfile = {
  ff_uid: string;
  name: string;
  mobile: string;
};

type AuthContextType = {
  user: PlayerProfile | null;
  loading: boolean;
  login: (identifier, password) => Promise<void>;
  register: (details) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (identifier, password) => {
    // Call the custom login Edge Function
    const { data: loggedInUser, error } = await supabase.functions.invoke('login', {
      body: { identifier, password },
    });

    if (error) {
      throw new Error(error.message);
    }
    if (!loggedInUser || loggedInUser.length === 0) {
      throw new Error("Invalid credentials or user not found.");
    }

    // Set the returned player profile in our context state
    setUser(loggedInUser[0]);
  };

  const register = async (details) => {
    const { error } = await supabase.functions.invoke('register', {
      body: details
    });
    if (error) {
      throw new Error(error.message);
    }
    // On success, alert the user and let them log in.
    Alert.alert("Registration Successful", "You can now log in with your new credentials.");
  };

  const logout = () => {
    // Simply clear the user state from the context
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};