import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, setMemberToken } from '../lib/api.ts';
import { TRANSLATIONS, type TranslationBundle } from '../shared/i18n.ts';
import type { LanguageCode, NotificationRecord, UserAccount } from '../shared/types.ts';

interface ToastItem {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  user: UserAccount | null;
  authLoading: boolean;
  refreshAuth: () => Promise<void>;
  setUserState: (user: UserAccount | null, token?: string | null) => void;
  logout: () => Promise<void>;
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: TranslationBundle;
  darkMode: boolean;
  toggleDarkMode: () => void;
  notifications: NotificationRecord[];
  refreshNotifications: () => Promise<void>;
  toast: (message: string, tone?: 'info' | 'success' | 'error') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [lang, setLangState] = useState<LanguageCode>('en');
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const res = await apiFetch<{ notifications: NotificationRecord[] }>('/api/notifications');
      setNotifications(res.notifications);
    } catch {
      setNotifications([]);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await apiFetch<{ user: UserAccount | null }>('/api/auth/me');
      setUser(res.user);
      if (res.user) {
        refreshNotifications().catch(() => undefined);
      } else {
        setNotifications([]);
      }
    } catch {
      setUser(null);
      setNotifications([]);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshNotifications]);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const setUserState = useCallback(
    (nextUser: UserAccount | null, token?: string | null) => {
      if (token !== undefined) setMemberToken(token);
      setUser(nextUser);
      if (nextUser) refreshNotifications().catch(() => undefined);
      else setNotifications([]);
    },
    [refreshNotifications]
  );

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    setMemberToken(null);
    setUser(null);
    setNotifications([]);
    toast('Signed out safely.', 'info');
  }, [toast]);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    document.documentElement.lang = next;
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        refreshAuth,
        setUserState,
        logout,
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        darkMode,
        toggleDarkMode,
        notifications,
        refreshNotifications,
        toast,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((item) => (
            <div
              key={item.id}
              className={`px-4 py-3 rounded-lg text-sm font-medium border shadow-lg transition-transform ${
                item.tone === 'error'
                  ? 'bg-[#B22234] text-white border-[#961B2B]'
                  : item.tone === 'success'
                    ? 'bg-[#1D1917] text-white border-[#322B27] dark:bg-white dark:text-[#242424]'
                    : 'bg-white text-[#242424] border-[#EAE0D5] dark:bg-[#1D1917] dark:text-[#F5EFEA] dark:border-[#322B27]'
              }`}
            >
              {item.message}
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
