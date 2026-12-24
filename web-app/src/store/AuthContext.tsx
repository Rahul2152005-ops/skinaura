import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import type { AuthSession, LoginPayload, RegisterPayload } from '../types';
import { clearStoredSession, getStoredSession, setStoredSession } from '../utils/storage';

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthSession>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => getStoredSession());
  const navigate = useNavigate();

  const logout = useCallback(() => {
    clearStoredSession();
    setSession(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredSession();
      setSession(null);
      navigate('/login', { replace: true });
    };
    window.addEventListener('skinaura:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('skinaura:unauthorized', handleUnauthorized);
  }, [navigate]);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthSession> => {
    const data = await authService.login(payload);
    const nextSession: AuthSession = {
      accessToken: data.access,
      refreshToken: data.refresh,
      email: data.email,
      role: data.role,
    };
    setStoredSession(nextSession);
    setSession(nextSession);
    return nextSession;
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<void> => {
    await authService.register(payload);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session?.accessToken),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
