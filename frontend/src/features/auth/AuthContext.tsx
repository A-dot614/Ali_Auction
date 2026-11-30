import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useToast } from '../../components/ui/Toast';
import { UNAUTHORIZED_EVENT, tokenStore } from '../../services/api/client';
import { accountApi, authApi, mfaApi, type LoginResult, type MfaVerifyPayload } from '../../services/api/endpoints';
import type { User } from '../../types/api';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  register: (
    name: string,
    email: string,
    password: string,
    options?: { accountType?: 'buyer' | 'seller'; phone?: string; storeName?: string },
  ) => Promise<User>;
  verifyMfa: (payload: MfaVerifyPayload) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { error: showError } = useToast();

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      setUser(await accountApi.me());
    } catch {
      tokenStore.clear();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Bootstrap runs after paint; state updates are inside an async callback.
    // oxlint-disable-next-line react/set-state-in-effect
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const handleUnauthorized = () => {
      tokenStore.clear();
      setUser(null);
      showError('Your session has expired. Please log in again.');
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);

    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [showError]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login({ email, password });

    if ('user' in result) {
      setUser(result.user);
    }

    return result;
  }, []);

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      options: { accountType?: 'buyer' | 'seller'; phone?: string; storeName?: string } = {},
    ) => {
      const result = await authApi.register({
        name,
        email,
        password,
        password_confirmation: password,
        account_type: options.accountType ?? 'buyer',
        phone: options.phone,
        store_name: options.storeName,
      });
      setUser(result.user);

      return result.user;
    },
    [],
  );

  const verifyMfa = useCallback(async (payload: MfaVerifyPayload) => {
    const result = await mfaApi.verify(payload);
    setUser(result.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Server-side revocation is best-effort. The local credential must be
      // removed even when the API is unreachable.
    } finally {
      tokenStore.clear();
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      register,
      verifyMfa,
      logout,
      refresh,
    }),
    [user, isLoading, login, register, verifyMfa, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
