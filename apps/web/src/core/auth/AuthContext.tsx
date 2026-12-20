import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AuthUserDto, AuthTokensResponse, UserRole } from '@labodc/shared-types';
import { API_BASE } from '../config/api';

const SESSION_STORAGE_KEY = 'labodc_auth_session_v1';

interface StoredSession {
  user: AuthUserDto;
  accessToken: string;
  refreshToken: string | null;
}

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  role: UserRole.TALENT | UserRole.TALENT_LEADER | UserRole.ENTERPRISE | UserRole.MENTOR;
}

interface AuthContextValue {
  user: AuthUserDto | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUserDto>;
  register: (input: RegisterInput) => Promise<AuthUserDto>;
  refreshSession: () => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredSession(): StoredSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (parsed?.user && parsed?.accessToken) {
      return parsed;
    }
  } catch {
    // Bỏ qua nếu sessionStorage không khả dụng hoặc dữ liệu lỗi
  }
  return null;
}

function writeStoredSession(session: StoredSession | null): void {
  try {
    if (!session) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Bỏ qua lỗi quota / private mode
  }
}

export const getHomePathForRole = (role: UserRole): string => {
  if (role === UserRole.SYSTEM_ADMIN) return '/system-admin';
  if (role === UserRole.LAB_ADMIN) return '/lab-admin';
  if (role === UserRole.ENTERPRISE) return '/enterprise';
  if (role === UserRole.MENTOR) return '/mentor/applications';
  return '/talent';
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = readStoredSession();
  const [user, setUser] = useState<AuthUserDto | null>(initial?.user ?? null);
  const [accessToken, setAccessToken] = useState<string | null>(initial?.accessToken ?? null);
  const [refreshToken, setRefreshToken] = useState<string | null>(initial?.refreshToken ?? null);
  const refreshInFlightRef = useRef<Promise<string | null> | null>(null);
  const refreshTokenRef = useRef<string | null>(initial?.refreshToken ?? null);
  refreshTokenRef.current = refreshToken;

  const applyTokens = (data: AuthTokensResponse): AuthUserDto => {
    const nextRefresh = data.refreshToken ?? null;
    setAccessToken(data.accessToken);
    setRefreshToken(nextRefresh);
    refreshTokenRef.current = nextRefresh;
    setUser(data.user);
    writeStoredSession({
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: nextRefresh,
    });
    return data.user;
  };

  // Tự động đồng bộ role mới nhất từ server (ví dụ khi Talent được bổ nhiệm TALENT_LEADER)
  useEffect(() => {
    if (!accessToken || !user) return;
    let cancelled = false;
    fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { user?: { role?: UserRole; status?: string } } | null) => {
        if (cancelled || !body?.user?.role) return;
        if (body.user.role !== user.role) {
          const updatedUser = { ...user, role: body.user.role };
          setUser(updatedUser);
          writeStoredSession({
            user: updatedUser,
            accessToken,
            refreshToken: refreshTokenRef.current,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  // Tự động gia hạn Access Token khi nhận 401 Unauthorized ở bất kỳ API nào
  useEffect(() => {
    if (!refreshToken) return;
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const response = await originalFetch(input, init);
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const isApiCall = urlStr.includes('/api/v1/') && !urlStr.includes('/auth/login') && !urlStr.includes('/auth/refresh');
      if (response.status === 401 && isApiCall && refreshTokenRef.current) {
        if (!refreshInFlightRef.current) {
          refreshInFlightRef.current = (async () => {
            try {
              const r = await originalFetch(`${API_BASE}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken: refreshTokenRef.current }),
              });
              if (!r.ok) return null;
              const data: AuthTokensResponse = await r.json();
              applyTokens(data);
              return data.accessToken;
            } catch {
              return null;
            } finally {
              refreshInFlightRef.current = null;
            }
          })();
        }
        const newToken = await refreshInFlightRef.current;
        if (newToken) {
          const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
          headers.set('Authorization', `Bearer ${newToken}`);
          return originalFetch(input, { ...init, headers });
        }
      }
      return response;
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, [Boolean(refreshToken)]);

  const login = async (email: string, password: string): Promise<AuthUserDto> => {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody.message || 'Đăng nhập thất bại');
    }

    const data: AuthTokensResponse = await response.json();
    return applyTokens(data);
  };

  const register = async (input: RegisterInput): Promise<AuthUserDto> => {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody.message || 'Đăng ký tài khoản thất bại');
    }

    const data: AuthTokensResponse = await response.json();
    return applyTokens(data);
  };

  const refreshSession = async (): Promise<string | null> => {
    if (!refreshToken) return null;
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!response.ok) return null;
      const data: AuthTokensResponse = await response.json();
      applyTokens(data);
      return data.accessToken;
    } catch {
      return null;
    }
  };

  const logout = async (): Promise<void> => {
    const tokenToRevoke = accessToken;
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    writeStoredSession(null);

    if (tokenToRevoke) {
      try {
        await fetch(`${API_BASE}/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenToRevoke}` },
        });
      } catch {
        // Bỏ qua lỗi mạng khi đăng xuất
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        isAuthenticated: Boolean(user && accessToken),
        login,
        register,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
