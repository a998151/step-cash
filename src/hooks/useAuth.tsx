import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { authApi, tokenManager } from '../api/client';

interface User {
  id: string;
  username: string;
  nickname?: string;
  avatar?: string;
  targetWeight?: number;
  height?: number;
  dailyGoal: number;
  basicThreshold: number;
  premiumThreshold: number;
  basicReward: number;
  premiumReward: number;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, nickname?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    if (!tokenManager.isLoggedIn()) {
      setIsLoading(false);
      return;
    }

    try {
      const { user } = await authApi.getMe();
      setUser(user);
    } catch (err) {
      console.error('Auth check failed:', err);
      tokenManager.removeToken();
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (username: string, password: string) => {
    setError(null);
    setIsLoading(true);
    
    try {
      const { user, token } = await authApi.login(username, password);
      tokenManager.setToken(token);
      setUser(user);
    } catch (err: any) {
      setError(err.message || '登录失败');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, password: string, nickname?: string) => {
    setError(null);
    setIsLoading(true);
    
    try {
      const { user, token } = await authApi.register(username, password, nickname);
      tokenManager.setToken(token);
      setUser(user);
    } catch (err: any) {
      setError(err.message || '注册失败');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    tokenManager.removeToken();
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const { user } = await authApi.getMe();
      setUser(user);
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
