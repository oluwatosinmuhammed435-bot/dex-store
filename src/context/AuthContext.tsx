import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { AuthError, Session, User } from '@supabase/supabase-js';
import {
  checkIsAdmin,
  getSupabaseClient,
  isSupabaseConfigured,
  shouldInitializeAdminAuth,
} from '../lib/supabaseConfig';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  isLoading: boolean;
  isConfigured: boolean;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  ensureAuthInitialized: () => Promise<void>;
  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<{ error: AuthError | Error | null; isAdmin?: boolean }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const configured = isSupabaseConfigured();
  const initialShouldAuth = configured && shouldInitializeAdminAuth();

  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(initialShouldAuth);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const mountedRef = useRef(true);
  const initPromiseRef = useRef<Promise<void> | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const clearPasswordRecovery = useCallback(() => setIsPasswordRecovery(false), []);

  const verifyAndSetSession = useCallback(async (activeSession: Session | null) => {
    if (!activeSession) {
      if (mountedRef.current) {
        setSession(null);
        setUser(null);
        setIsAdmin(false);
        setIsLoading(false);
      }
      return;
    }

    // Fail-closed server verification: verify current token against Supabase Auth.
    // Never grant admin privileges from unverified cached localStorage metadata if verification fails.
    try {
      const supabase = await getSupabaseClient();
      const { data: userData, error: userError } = await supabase.auth.getUser(
        activeSession.access_token
      );

      if (!mountedRef.current) return;

      if (userError || !userData?.user) {
        console.warn('Administrator session verification failed:', userError?.message || 'No user');
        setSession(activeSession);
        setUser(userError?.status === 401 || userError?.status === 403 ? null : activeSession.user);
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      const verifiedUser = userData.user;
      setSession(activeSession);
      setUser(verifiedUser);
      setIsAdmin(checkIsAdmin(verifiedUser));
      setIsLoading(false);
    } catch (err) {
      console.warn('Could not verify active user session against server:', err);
      if (mountedRef.current) {
        setSession(activeSession);
        setUser(null);
        setIsAdmin(false);
        setIsLoading(false);
      }
    }
  }, []);

  const ensureAuthInitialized = useCallback(async () => {
    if (!configured) {
      if (mountedRef.current) setIsLoading(false);
      return;
    }

    if (initPromiseRef.current) {
      return initPromiseRef.current;
    }

    initPromiseRef.current = (async () => {
      if (mountedRef.current) setIsLoading(true);
      try {
        const supabase = await getSupabaseClient();

        if (!unsubscribeRef.current) {
          const { data: authListener } = supabase.auth.onAuthStateChange(
            async (event, newSession) => {
              if (!mountedRef.current) return;
              if (event === 'PASSWORD_RECOVERY') {
                setIsPasswordRecovery(true);
              } else if (event === 'SIGNED_OUT') {
                setIsPasswordRecovery(false);
              }
              await verifyAndSetSession(newSession);
            }
          );
          unsubscribeRef.current = () => authListener.subscription.unsubscribe();
        }

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) {
          console.warn('Error retrieving stored auth session:', sessionError.message);
        }
        await verifyAndSetSession(sessionData?.session ?? null);
      } catch (err) {
        console.warn('Unexpected auth initialization error:', err);
        if (mountedRef.current) {
          setIsAdmin(false);
          setIsLoading(false);
        }
      }
    })();

    return initPromiseRef.current;
  }, [configured, verifyAndSetSession]);

  useEffect(() => {
    mountedRef.current = true;
    if (initialShouldAuth) {
      void ensureAuthInitialized();
    }
    return () => {
      mountedRef.current = false;
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
    };
  }, [initialShouldAuth, ensureAuthInitialized]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!configured) {
        return {
          error: new Error('Supabase credentials are not configured in your environment.'),
        };
      }

      setIsLoading(true);

      try {
        await ensureAuthInitialized();
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error || !data.session?.access_token) {
          setIsLoading(false);
          return { error: error || new Error('Sign-in failed to establish a session.') };
        }

        // Server-verify the freshly issued access token via getUser()
        const { data: userData, error: userError } = await supabase.auth.getUser(
          data.session.access_token
        );

        if (userError || !userData?.user) {
          setUser(null);
          setSession(null);
          setIsAdmin(false);
          setIsLoading(false);
          return {
            error: new Error(
              userError?.message || 'Unable to verify administrator credentials with server.'
            ),
            isAdmin: false,
          };
        }

        const verifiedUser = userData.user;
        const userIsAdmin = checkIsAdmin(verifiedUser);

        setUser(verifiedUser);
        setSession(data.session);
        setIsAdmin(userIsAdmin);
        setIsLoading(false);

        return { error: null, isAdmin: userIsAdmin };
      } catch (err) {
        setIsAdmin(false);
        setIsLoading(false);
        return {
          error: err instanceof Error ? err : new Error('An unexpected authentication error occurred.'),
        };
      }
    },
    [configured, ensureAuthInitialized]
  );

  const signOut = useCallback(async () => {
    setIsLoading(true);
    try {
      if (configured) {
        const supabase = await getSupabaseClient();
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn('Error during sign-out:', err);
    } finally {
      setUser(null);
      setSession(null);
      setIsAdmin(false);
      setIsPasswordRecovery(false);
      setIsLoading(false);
    }
  }, [configured]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isAdmin,
      isLoading,
      isConfigured: configured,
      isPasswordRecovery,
      clearPasswordRecovery,
      ensureAuthInitialized,
      signInWithEmail,
      signOut,
    }),
    [
      user,
      session,
      isAdmin,
      isLoading,
      configured,
      isPasswordRecovery,
      clearPasswordRecovery,
      ensureAuthInitialized,
      signInWithEmail,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
