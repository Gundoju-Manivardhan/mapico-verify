import React, { createContext, useContext, useState, useEffect } from 'react';

export type Plan = 'free' | 'pro' | 'enterprise';

export interface User {
  name: string;
  email: string;
  avatar: string;
}

export interface ScanHistoryItem {
  id: string;
  date: string;
  documentType: string;
  trustScore: number;
  verdict: string;
}

interface AuthState {
  user: User | null;
  plan: Plan;
  scansUsed: number;
  scanHistory: ScanHistoryItem[];
}

interface AuthContextType extends AuthState {
  login: (user: User) => void;
  logout: () => void;
  upgradeToPro: () => void;
  downgradeToFree: () => void;
  incrementScans: (item: Omit<ScanHistoryItem, 'id' | 'date'>) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const saved = localStorage.getItem('mapico_auth');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      user: null,
      plan: 'pro', // Default to pro as requested: "but defayult kee pro subscription only"
      scansUsed: 0,
      scanHistory: []
    };
  });

  useEffect(() => {
    localStorage.setItem('mapico_auth', JSON.stringify(state));
  }, [state]);

  const login = (user: User) => {
    setState(prev => ({ ...prev, user }));
  };

  const logout = () => {
    setState(prev => ({ ...prev, user: null }));
  };

  const upgradeToPro = () => {
    setState(prev => ({ ...prev, plan: 'pro' }));
  };

  const downgradeToFree = () => {
    setState(prev => ({ ...prev, plan: 'free' }));
  };

  const incrementScans = (item: Omit<ScanHistoryItem, 'id' | 'date'>) => {
    if (state.plan === 'free' && state.scansUsed >= 10) {
      return false;
    }
    
    const newItem: ScanHistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(7),
      date: new Date().toISOString(),
    };

    setState(prev => ({
      ...prev,
      scansUsed: prev.scansUsed + 1,
      scanHistory: [newItem, ...prev.scanHistory].slice(0, 10)
    }));
    return true;
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, upgradeToPro, downgradeToFree, incrementScans }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
