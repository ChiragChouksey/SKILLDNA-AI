import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, clearStoredToken, getStoredToken, setStoredToken } from '@/services/api';
import type { Profile } from '@/types';

export interface OtpChallengeData {
  requiresOtp: true;
  otpId: string;
  channel: 'email' | 'sms';
  destination: string;
  expiresInSeconds: number;
  devOtp?: string;
  deliveryProvider?: string;
}

export type LoginResult =
  | { status: 'authenticated'; user: Profile }
  | { status: 'otp_required'; otp: OtpChallengeData };

interface AuthContextValue {
  user: Profile | null;
  isLoading: boolean;
  isDemoMode: boolean;
  isAuthenticated: boolean;
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<LoginResult>;
  verifyOtp: (otpId: string, code: string, rememberMe?: boolean) => Promise<Profile>;
  resendOtp: (otpId: string) => Promise<OtpChallengeData>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    yearsOfExperience: number;
    careerInterests: string[];
    consentAccepted: true;
  }) => Promise<
    | { status: 'authenticated'; user: Profile }
    | { status: 'otp_required'; otp: OtpChallengeData }
    | { status: 'email_verification' }
  >;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<Profile | null>>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const data = await apiFetch<{ user: Profile; isDemoMode: boolean }>('/api/auth/me');
      setUser(data.user);
      setIsDemoMode(data.isDemoMode);
    } catch {
      clearStoredToken();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredToken();
      setUser(null);
    };
    window.addEventListener('skilldna:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('skilldna:unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const mode = await apiFetch<{ isDemoMode: boolean }>('/api/auth/mode');
        if (active) setIsDemoMode(mode.isDemoMode);
      } catch {
        // ignore if server booting
      }
      await refreshUser();
      if (active) setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  const login = async (
    identifier: string,
    password: string,
    rememberMe = false
  ): Promise<LoginResult> => {
    const data = await apiFetch<
      | ({ token: string; user: Profile; isDemoMode: boolean } & { requiresOtp?: false })
      | OtpChallengeData
    >('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, rememberMe }),
    });

    if (data.requiresOtp) {
      return { status: 'otp_required', otp: data as OtpChallengeData };
    }

    const success = data as { token: string; user: Profile; isDemoMode: boolean };
    setStoredToken(success.token, rememberMe);
    setUser(success.user);
    setIsDemoMode(success.isDemoMode);
    return { status: 'authenticated', user: success.user };
  };

  const verifyOtp = async (otpId: string, code: string, rememberMe = false): Promise<Profile> => {
    const data = await apiFetch<{ token: string; user: Profile; isDemoMode: boolean }>(
      '/api/auth/verify-otp',
      {
        method: 'POST',
        body: JSON.stringify({ otpId, code, rememberMe }),
      }
    );
    setStoredToken(data.token, rememberMe);
    setUser(data.user);
    setIsDemoMode(data.isDemoMode);
    return data.user;
  };

  const resendOtp = async (otpId: string): Promise<OtpChallengeData> => {
    return apiFetch<OtpChallengeData>('/api/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ otpId }),
    });
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    yearsOfExperience: number;
    careerInterests: string[];
    consentAccepted: true;
  }) => {
    const data = await apiFetch<
      | ({ token: string | null; user: Profile | null; isDemoMode: boolean; requiresEmailVerification: boolean; requiresOtp?: false })
      | OtpChallengeData
    >('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (data.requiresOtp) {
      return { status: 'otp_required' as const, otp: data as OtpChallengeData };
    }

    const success = data as { token: string | null; user: Profile | null; isDemoMode: boolean; requiresEmailVerification: boolean };
    setIsDemoMode(success.isDemoMode);
    if (success.token && success.user) {
      setStoredToken(success.token, true);
      setUser(success.user);
      return { status: 'authenticated' as const, user: success.user };
    }
    return { status: 'email_verification' as const };
  };

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await apiFetch('/api/auth/logout', { method: 'POST' });
      }
    } catch {
      // ignore network errors during logout
    } finally {
      clearStoredToken();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isDemoMode,
        isAuthenticated: Boolean(user),
        login,
        verifyOtp,
        resendOtp,
        register,
        logout,
        refreshUser,
        setUser,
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
