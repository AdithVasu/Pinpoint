import { useState, useEffect, createContext, useContext } from 'react';
import { authService } from '@/services/authService';
import { apiClient } from '@/services/api';

interface User {
  id: string;
  email: string;
  user_metadata?: any;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, userData?: { username?: string; full_name?: string }) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('access_token');
    if (token) {
      apiClient.setToken(token);
      try {
        const { data, error } = await authService.getCurrentUser();
        if (!error && data) {
          setUser(data.user);
        } else {
          localStorage.removeItem('access_token');
          apiClient.setToken(null);
        }
      } catch (error) {
        localStorage.removeItem('access_token');
        apiClient.setToken(null);
      }
    }
    setLoading(false);
  };

  const signUp = async (email: string, password: string, userData?: { username?: string; full_name?: string }) => {
    const { data, error } = await authService.signUp(email, password, userData);
    if (!error && data?.session) {
      apiClient.setToken(data.session.access_token);
      setUser(data.user);
    }
    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await authService.signIn(email, password);
    if (!error && data?.session) {
      apiClient.setToken(data.session.access_token);
      setUser(data.user);
    }
    return { error };
  };

  const signOut = async () => {
    const { error } = await authService.signOut();
    if (!error) {
      apiClient.setToken(null);
      setUser(null);
    }
    return { error };
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};