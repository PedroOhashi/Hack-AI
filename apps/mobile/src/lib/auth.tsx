import type { AuthTokens } from '@hackai/shared';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { api } from './api';
import * as session from './session';

interface AuthState {
  /** true quando já terminamos de carregar o estado inicial. */
  ready: boolean;
  signedIn: boolean;
  onboardingDone: boolean;
}

interface AuthContextValue extends AuthState {
  signIn: (tokens: AuthTokens) => Promise<void>;
  signOut: () => Promise<void>;
  markOnboardingDone: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AuthState>({
    ready: false,
    signedIn: false,
    onboardingDone: false,
  });

  const refreshProfile = useCallback(async () => {
    try {
      const me = await api<{ onboardingCompletedAt: string | null }>('/users/me');
      setState({
        ready: true,
        signedIn: true,
        onboardingDone: !!me.onboardingCompletedAt,
      });
    } catch {
      await session.clearTokens();
      setState({ ready: true, signedIn: false, onboardingDone: false });
    }
  }, []);

  useEffect(() => {
    (async () => {
      const refreshToken = await session.getRefreshToken();
      if (!refreshToken) {
        setState({ ready: true, signedIn: false, onboardingDone: false });
        return;
      }
      await refreshProfile();
    })();
  }, [refreshProfile]);

  const signIn = useCallback(
    async (tokens: AuthTokens) => {
      await session.saveTokens(tokens);
      await refreshProfile();
    },
    [refreshProfile],
  );

  const signOut = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // mesmo se a chamada falhar, limpa a sessão local
    }
    await session.clearTokens();
    setState({ ready: true, signedIn: false, onboardingDone: false });
  }, []);

  const markOnboardingDone = useCallback(() => {
    setState((s) => ({ ...s, onboardingDone: true }));
  }, []);

  return (
    <AuthContext.Provider
      value={{ ...state, signIn, signOut, markOnboardingDone, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth fora do AuthProvider');
  return ctx;
}
