import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api';
import type { User } from '../types';

interface AuthContextData {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, favoriteTeamId?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      console.log('[Auth] Carregando usuário salvo...');
      const storedUser = await AsyncStorage.getItem('user_data');
      const token = await AsyncStorage.getItem('auth_token');

      if (token) {
        console.log('[Auth] Token encontrado, validando com backend...');
        try {
          // validador simples: chama /auth/me para obter dados atuais do usuário
          const me = await authAPI.getMe();
          // se não lançar, token é válido
          await AsyncStorage.setItem('user_data', JSON.stringify(me));
          setUser(me);
          console.log('[Auth] Token validado. Usuário:', me.email ?? me);
        } catch (err: any) {
          console.warn('[Auth] Token inválido ou expirado. Efetuando logout automático.', err?.response?.status);
          await AsyncStorage.removeItem('auth_token');
          await AsyncStorage.removeItem('user_data');
          setUser(null);
        }
      } else if (storedUser) {
        // se existir user_data (mas sem token) - apenas restaura o user (opcional)
        setUser(JSON.parse(storedUser));
        console.log('[Auth] Usuário restaurado do storage mas sem token.');
      } else {
        console.log('[Auth] Nenhum usuário salvo encontrado.');
      }
    } catch (error) {
      console.error('[Auth] Erro ao carregar usuário salvo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login({ email, password });
      if (response?.token && response?.user) {
        await AsyncStorage.setItem('auth_token', response.token);
        await AsyncStorage.setItem('user_data', JSON.stringify(response.user));
        setUser(response.user);
        console.log('[Auth] Login bem-sucedido:', response.user.email);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error?.response?.data?.message ?? 'Erro ao fazer login');
    }
  };

  const register = async (name: string, email: string, password: string, favoriteTeamId?: string) => {
    try {
      const response = await authAPI.register({ name, email, password, favoriteTeamId });
      if (response?.token && response?.user) {
        await AsyncStorage.setItem('auth_token', response.token);
        await AsyncStorage.setItem('user_data', JSON.stringify(response.user));
        setUser(response.user);
        console.log('[Auth] Registro e login automático:', response.user.email);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('Register error:', error);
      throw new Error(error?.response?.data?.message ?? 'Erro ao criar conta');
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user_data');
      setUser(null);
      console.log('[Auth] Logout efetuado.');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};