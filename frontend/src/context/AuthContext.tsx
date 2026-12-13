import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { firebaseAuth, isFirebaseClientConfigured } from '../config/firebase';
import { setAuthTokenProvider } from '../services/apiClient';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string;
  role: 'ADMIN' | 'COORDINATOR';
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  isAuthEnabled: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(
    isFirebaseClientConfigured
      ? null
      : {
          uid: 'dev-coordinator',
          email: 'ananya.sharma@lifebridge.local',
          displayName: 'Dr. Ananya Sharma',
          role: 'COORDINATOR',
        }
  );
  const [loading, setLoading] = useState<boolean>(isFirebaseClientConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!firebaseAuth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser: User | null) => {
      if (fbUser) {
        const tokenResult = await fbUser.getIdTokenResult();
        const role = tokenResult.claims.role === 'ADMIN' ? 'ADMIN' : 'COORDINATOR';
        setUser({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || fbUser.email || 'Coordinator',
          role,
        });
        setAuthTokenProvider(() => fbUser.getIdToken());
      } else {
        setUser(null);
        setAuthTokenProvider(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setError(null);
    if (!firebaseAuth) {
      setUser({
        uid: 'dev-coordinator',
        email,
        displayName: email.split('@')[0],
        role: 'COORDINATOR',
      });
      return;
    }
    try {
      await signInWithEmailAndPassword(firebaseAuth, email, password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed.';
      setError(msg);
      throw err;
    }
  };

  const register = async (email: string, password: string) => {
    setError(null);
    if (!firebaseAuth) {
      setUser({
        uid: 'dev-coordinator',
        email,
        displayName: email.split('@')[0],
        role: 'COORDINATOR',
      });
      return;
    }
    try {
      await createUserWithEmailAndPassword(firebaseAuth, email, password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed.';
      setError(msg);
      throw err;
    }
  };

  const logout = async () => {
    setError(null);
    if (firebaseAuth) {
      await signOut(firebaseAuth);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isAuthEnabled: isFirebaseClientConfigured,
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
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
