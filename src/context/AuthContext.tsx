import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, profileApi } from '../services/endpoints';
import {
  extractApiError,
  getStoredSession,
  saveStoredSession,
} from '../services/apiClient';
import type { AppSettingsDto, HealthGoalsBundle, User } from '../types/api';

const DEFAULT_TIMEOUT_MINUTES = 30;
const AUTO_LOGOUT_KEY = 'vitalsync_auto_logout_enabled';
const TIMEOUT_MINUTES_KEY = 'vitalsync_session_timeout_minutes';
const EXPIRED_MSG_KEY = 'vitalsync_session_expired_message';
const ONBOARDING_KEY = 'vitalsync_onboarding_completed';

interface AuthContextValue {
  user: User | null;
  healthGoals: HealthGoalsBundle | null;
  appSettings: AppSettingsDto | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  onboardingCompleted: boolean;
  autoLogoutEnabled: boolean;
  sessionTimeoutMinutes: number;
  sessionExpiredMessage: string | null;
  completeOnboarding: () => void;
  consumeExpiredMessage: () => string | null;
  setSessionTimeoutConfig: (enabled: boolean, minutes: number) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  signUp: (payload: { name: string; email: string; password: string; confirm_password: string }) => Promise<{
    ok: boolean;
    message?: string;
  }>;
  logout: (reason?: string) => void;
  refreshUserBundle: () => Promise<void>;
  updateLocalUser: (user: User) => void;
  updateLocalSettings: (settings: AppSettingsDto) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const USER_CACHE_KEY = 'vitalsync_user_cache';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const cached = localStorage.getItem(USER_CACHE_KEY);
      return cached ? (JSON.parse(cached) as User) : null;
    } catch {
      return null;
    }
  });
  const [healthGoals, setHealthGoals] = useState<HealthGoalsBundle | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettingsDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [onboardingCompleted, setOnboardingCompleted] = useState(
    () => localStorage.getItem(ONBOARDING_KEY) === 'true'
  );
  const [autoLogoutEnabled, setAutoLogoutEnabled] = useState(
    () => localStorage.getItem(AUTO_LOGOUT_KEY) !== 'false'
  );
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState(() => {
    const val = Number(localStorage.getItem(TIMEOUT_MINUTES_KEY));
    return Number.isFinite(val) && val >= 5 ? val : DEFAULT_TIMEOUT_MINUTES;
  });
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(() =>
    localStorage.getItem(EXPIRED_MSG_KEY)
  );

  const logout = useCallback((reason?: string) => {
    saveStoredSession(null);
    localStorage.removeItem(USER_CACHE_KEY);
    setUser(null);
    setHealthGoals(null);
    setAppSettings(null);
    if (reason) {
      localStorage.setItem(EXPIRED_MSG_KEY, reason);
      setSessionExpiredMessage(reason);
    }
  }, []);

  const refreshUserBundle = useCallback(async () => {
    const session = getStoredSession();
    if (!session || !session.email) {
      setIsLoading(false);
      return;
    }
    try {
      const id = { user_id: session.userId || undefined, email: session.email };
      const [pRes, gRes, sRes] = await Promise.all([
        profileApi.getProfile(id),
        profileApi.getHealthGoals(id),
        profileApi.getAppSettings(id),
      ]);
      if (pRes.data.success && pRes.data.profile) {
        setUser(pRes.data.profile);
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(pRes.data.profile));
        saveStoredSession({
          userId: pRes.data.profile.id,
          email: pRes.data.profile.email,
          loginTimestamp: session.loginTimestamp,
          lastActiveTimestamp: Date.now(),
        });
      }
      if (gRes.data.success && gRes.data.goals) {
        setHealthGoals(gRes.data.goals);
      }
      if (sRes.data.success && sRes.data.settings) {
        setAppSettings(sRes.data.settings);
      }
    } catch {
      // Keep cached user when backend temporarily offline
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const session = getStoredSession();
    if (!session) {
      setIsLoading(false);
      return;
    }
    if (autoLogoutEnabled && Date.now() - session.lastActiveTimestamp > sessionTimeoutMinutes * 60 * 1000) {
      logout('Your session expired due to inactivity. Please log in again.');
      setIsLoading(false);
      return;
    }
    void refreshUserBundle();
  }, [autoLogoutEnabled, sessionTimeoutMinutes, logout, refreshUserBundle]);

  // Update activity timestamp on interaction + periodic expiry check
  useEffect(() => {
    if (!user) return;
    const touch = () => {
      const cur = getStoredSession();
      if (cur) {
        saveStoredSession({ ...cur, lastActiveTimestamp: Date.now() });
      }
    };
    const events = ['click', 'keydown', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, touch, { passive: true }));
    const timer = window.setInterval(() => {
      if (!autoLogoutEnabled) return;
      const cur = getStoredSession();
      if (cur && Date.now() - cur.lastActiveTimestamp > sessionTimeoutMinutes * 60 * 1000) {
        logout('Your session expired due to inactivity. Please log in again.');
      }
    }, 30000);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, touch));
      window.clearInterval(timer);
    };
  }, [user, autoLogoutEnabled, sessionTimeoutMinutes, logout]);

  const login = async (email: string, password: string) => {
    try {
      const res = await authApi.login({ email: email.trim().toLowerCase(), password });
      if (res.data.success && res.data.user) {
        const now = Date.now();
        saveStoredSession({
          userId: res.data.user.id,
          email: res.data.user.email,
          loginTimestamp: now,
          lastActiveTimestamp: now,
        });
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(res.data.user));
        localStorage.removeItem(EXPIRED_MSG_KEY);
        setSessionExpiredMessage(null);
        setUser(res.data.user);
        if (res.data.health_goals) setHealthGoals(res.data.health_goals);
        if (res.data.app_settings) setAppSettings(res.data.app_settings);
        return { ok: true };
      }
      return { ok: false, message: res.data.message || 'Login failed' };
    } catch (err) {
      return { ok: false, message: extractApiError(err, 'Invalid email or password') };
    }
  };

  const signUp = async (payload: { name: string; email: string; password: string; confirm_password: string }) => {
    try {
      const res = await authApi.signUp({
        ...payload,
        email: payload.email.trim().toLowerCase(),
      });
      if (res.data.success && res.data.user) {
        const now = Date.now();
        saveStoredSession({
          userId: res.data.user.id,
          email: res.data.user.email,
          loginTimestamp: now,
          lastActiveTimestamp: now,
        });
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(res.data.user));
        localStorage.setItem(ONBOARDING_KEY, 'true');
        setOnboardingCompleted(true);
        setUser(res.data.user);
        return { ok: true };
      }
      return { ok: false, message: res.data.message || 'Sign up failed' };
    } catch (err) {
      return { ok: false, message: extractApiError(err, 'Unable to create account') };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        healthGoals,
        appSettings,
        isAuthenticated: Boolean(user && getStoredSession()),
        isLoading,
        onboardingCompleted,
        autoLogoutEnabled,
        sessionTimeoutMinutes,
        sessionExpiredMessage,
        completeOnboarding: () => {
          localStorage.setItem(ONBOARDING_KEY, 'true');
          setOnboardingCompleted(true);
        },
        consumeExpiredMessage: () => {
          const msg = sessionExpiredMessage;
          localStorage.removeItem(EXPIRED_MSG_KEY);
          setSessionExpiredMessage(null);
          return msg;
        },
        setSessionTimeoutConfig: (enabled, minutes) => {
          localStorage.setItem(AUTO_LOGOUT_KEY, String(enabled));
          localStorage.setItem(TIMEOUT_MINUTES_KEY, String(minutes));
          setAutoLogoutEnabled(enabled);
          setSessionTimeoutMinutes(minutes);
        },
        login,
        signUp,
        logout,
        refreshUserBundle,
        updateLocalUser: (u) => {
          setUser(u);
          localStorage.setItem(USER_CACHE_KEY, JSON.stringify(u));
        },
        updateLocalSettings: (s) => setAppSettings(s),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
