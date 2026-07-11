import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { getToken, login as apiLogin, setToken as storeToken } from '../api/client';
import { decodeJwt, isTokenExpired, type JwtPayload } from '../api/jwt';
import type { Role } from '../api/types';

interface AuthContextValue {
  isAuthenticated: boolean;
  email: string | null;
  roles: Role[];
  isAdmin: boolean;
  isJury: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readValidPayload(): JwtPayload | null {
  const token = getToken();
  if (!token) return null;
  const payload = decodeJwt(token);
  if (!payload || isTokenExpired(payload)) {
    storeToken(null);
    return null;
  }
  return payload;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [payload, setPayload] = useState<JwtPayload | null>(() => readValidPayload());

  const value = useMemo<AuthContextValue>(() => {
    const roles = payload?.roles ?? [];
    return {
      isAuthenticated: payload !== null,
      email: payload?.username ?? null,
      roles,
      isAdmin: roles.includes('ROLE_ADMIN'),
      isJury: roles.includes('ROLE_JURY'),
      async login(email: string, password: string) {
        const token = await apiLogin(email, password);
        storeToken(token);
        setPayload(decodeJwt(token));
      },
      logout() {
        storeToken(null);
        setPayload(null);
      },
    };
  }, [payload]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
