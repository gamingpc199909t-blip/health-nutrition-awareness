import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  AccessibilityPrefs,
  AppNotification,
  CommunityDataset,
  Language,
  PageId,
} from '../types/healthylife';
import { getPageByPath, getPathByPage, PAGES, shouldUseHashRouting } from '../data/content';
import { fetchCommunityData } from '../services/api';
import {
  getWorkspaceAccessToken,
  initWorkspaceAuth,
  signInWithGoogleWorkspace,
  signOutGoogleWorkspace,
} from '../services/googleWorkspace';

interface ConfirmRequest {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => Promise<void> | void;
}

interface AppContextValue {
  currentPage: PageId;
  pageRefreshKey: number;
  canGoBack: boolean;
  navigate: (page: PageId) => void;
  goBack: () => void;
  refreshCurrentPage: () => void;

  language: Language;
  setLanguage: (lang: Language) => void;

  accessibility: AccessibilityPrefs;
  updateAccessibility: (partial: Partial<AccessibilityPrefs>) => void;

  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;

  dataset: CommunityDataset;
  loadingData: boolean;
  reloadDataset: () => Promise<void>;

  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  addNotification: (title: string, body: string, targetPage?: PageId) => void;

  // Google Workspace Auth (Slides & Sheets)
  workspaceUser: User | null;
  workspaceConnected: boolean;
  workspaceLoading: boolean;
  workspaceError: string | null;
  connectWorkspace: () => Promise<boolean>;
  disconnectWorkspace: () => Promise<void>;

  // Voice-assisted educational speech
  isSpeaking: boolean;
  speakText: (text: string) => void;
  stopSpeaking: () => void;

  // Confirmation modal (replaces window.confirm for destructive & Workspace mutations)
  confirmState: ConfirmRequest | null;
  requestConfirmation: (req: ConfirmRequest) => void;
  closeConfirmation: () => void;

  // Convenient pass-through for newly generated Participant ID from Pre-Survey to Post-Survey
  lastParticipantId: string;
  setLastParticipantId: (id: string) => void;
}

const EMPTY_DATASET: CommunityDataset = {
  participants: [],
  preSurveys: [],
  postSurveys: [],
  quizResults: [],
  wellnessLogs: [],
  mealPlans: [],
  settings: {
    projectName: 'HealthyLife — Health & Nutrition Awareness Program',
    institutionName: 'Community Engineering Outreach Project',
    coordinatorName: 'Program Administrator',
    googleSpreadsheetId: '',
    googleSlideReportUrl: '',
    appsScriptConfigured: false,
  },
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    getPageByPath(
      typeof window !== 'undefined' ? window.location.pathname : '/',
      typeof window !== 'undefined' ? window.location.hash : ''
    )
  );
  const [historyStack, setHistoryStack] = useState<PageId[]>([
    getPageByPath(
      typeof window !== 'undefined' ? window.location.pathname : '/',
      typeof window !== 'undefined' ? window.location.hash : ''
    ),
  ]);
  const [pageRefreshKey, setPageRefreshKey] = useState(0);

  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('hl_lang');
      return saved === 'kn' ? 'kn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [accessibility, setAccessibility] = useState<AccessibilityPrefs>(() => {
    try {
      const raw = localStorage.getItem('hl_a11y');
      if (raw) return JSON.parse(raw) as AccessibilityPrefs;
    } catch {
      // ignore
    }
    return { darkMode: false, highContrast: false, largeText: false, reducedMotion: false };
  });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dataset, setDataset] = useState<CommunityDataset>(EMPTY_DATASET);
  const [loadingData, setLoadingData] = useState(true);
  const [lastParticipantId, setLastParticipantId] = useState('');

  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      title: 'Daily Hydration & Nutrition Reminder',
      body: 'Aim for 8 glasses of clean water and half a plate of seasonal vegetables today.',
      time: 'Today',
      read: false,
      targetPage: 'wellness',
    },
    {
      id: 'notif-2',
      title: 'Pre & Post Awareness Surveys Active',
      body: 'Complete the Pre-Program Survey to receive your unique Participant ID.',
      time: 'Program',
      read: false,
      targetPage: 'pre-survey',
    },
    {
      id: 'notif-3',
      title: 'Google Slides & Sheets Ready',
      body: 'Sign in with Google inside Settings or Dashboard to export live project reports.',
      time: 'Workspace',
      read: false,
      targetPage: 'dashboard',
    },
  ]);

  const [workspaceUser, setWorkspaceUser] = useState<User | null>(null);
  const [workspaceConnected, setWorkspaceConnected] = useState(false);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmRequest | null>(null);

  // Sync HTML classes for dark mode & accessibility
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', accessibility.darkMode);
    root.classList.toggle('hl-high-contrast', accessibility.highContrast);
    root.classList.toggle('hl-large-text', accessibility.largeText);
    root.classList.toggle('hl-reduce-motion', accessibility.reducedMotion);
    try {
      localStorage.setItem('hl_a11y', JSON.stringify(accessibility));
    } catch {
      // ignore
    }
  }, [accessibility]);

  useEffect(() => {
    try {
      localStorage.setItem('hl_lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  // Browser back / forward popstate & hashchange support (AI Studio + GitHub Pages)
  useEffect(() => {
    const syncFromLocation = () => {
      const next = getPageByPath(window.location.pathname, window.location.hash);
      setCurrentPage(next);
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  // Sync document title to active application page
  useEffect(() => {
    const meta = PAGES.find((p) => p.id === currentPage);
    document.title = meta
      ? `${meta.label.en} — HealthyLife`
      : 'HealthyLife — Community Health & Nutrition Awareness';
  }, [currentPage]);

  const reloadDataset = useCallback(async () => {
    setLoadingData(true);
    try {
      const data = await fetchCommunityData();
      setDataset(data);
    } catch (err) {
      console.error('Failed to load HealthyLife dataset:', err);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void reloadDataset();
  }, [reloadDataset]);

  // Initialize Firebase Auth listener for Google Workspace (Slides + Sheets)
  useEffect(() => {
    const unsub = initWorkspaceAuth(
      (user, token) => {
        setWorkspaceUser(user);
        setWorkspaceConnected(Boolean(token));
      },
      () => {
        setWorkspaceUser(null);
        setWorkspaceConnected(false);
      }
    );
    return () => unsub();
  }, []);

  const pushRoute = useCallback((page: PageId) => {
    const path = getPathByPage(page);
    if (shouldUseHashRouting()) {
      const targetHash = `#${path}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    } else if (window.location.pathname !== path) {
      window.history.pushState({ page }, '', path);
    }
  }, []);

  const navigate = useCallback(
    (page: PageId) => {
      pushRoute(page);
      setCurrentPage(page);
      setHistoryStack((prev) => (prev[prev.length - 1] === page ? prev : [...prev.slice(-15), page]));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [pushRoute]
  );

  const goBack = useCallback(() => {
    if (historyStack.length > 1) {
      const nextStack = historyStack.slice(0, -1);
      const prevPage = nextStack[nextStack.length - 1];
      setHistoryStack(nextStack);
      setCurrentPage(prevPage);
      pushRoute(prevPage);
    } else if (currentPage !== 'home') {
      navigate('home');
    }
  }, [historyStack, currentPage, navigate, pushRoute]);

  const refreshCurrentPage = useCallback(() => {
    setPageRefreshKey((k) => k + 1);
    void reloadDataset();
  }, [reloadDataset]);

  const setLanguage = useCallback((lang: Language) => setLanguageState(lang), []);

  const updateAccessibility = useCallback((partial: Partial<AccessibilityPrefs>) => {
    setAccessibility((prev) => ({ ...prev, ...partial }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const addNotification = useCallback((title: string, body: string, targetPage?: PageId) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title,
        body,
        time: 'Just now',
        read: false,
        targetPage,
      },
      ...prev.slice(0, 12),
    ]);
  }, []);

  const connectWorkspace = useCallback(async () => {
    setWorkspaceLoading(true);
    setWorkspaceError(null);
    try {
      const res = await signInWithGoogleWorkspace();
      setWorkspaceUser(res.user);
      setWorkspaceConnected(Boolean(res.accessToken));
      addNotification(
        'Google Workspace Connected',
        `Signed in as ${res.user.email || res.user.displayName || 'Google User'} for Slides & Sheets.`,
        'dashboard'
      );
      return true;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.';
      setWorkspaceError(message);
      return false;
    } finally {
      setWorkspaceLoading(false);
    }
  }, [addNotification]);

  const disconnectWorkspace = useCallback(async () => {
    await signOutGoogleWorkspace();
    setWorkspaceUser(null);
    setWorkspaceConnected(Boolean(getWorkspaceAccessToken()));
  }, []);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
      utterance.rate = 0.96;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [language]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      currentPage,
      pageRefreshKey,
      canGoBack: historyStack.length > 1 || currentPage !== 'home',
      navigate,
      goBack,
      refreshCurrentPage,
      language,
      setLanguage,
      accessibility,
      updateAccessibility,
      settingsOpen,
      setSettingsOpen,
      dataset,
      loadingData,
      reloadDataset,
      notifications,
      markAllNotificationsRead,
      addNotification,
      workspaceUser,
      workspaceConnected,
      workspaceLoading,
      workspaceError,
      connectWorkspace,
      disconnectWorkspace,
      isSpeaking,
      speakText,
      stopSpeaking,
      confirmState,
      requestConfirmation: (req) => setConfirmState(req),
      closeConfirmation: () => setConfirmState(null),
      lastParticipantId,
      setLastParticipantId,
    }),
    [
      currentPage,
      pageRefreshKey,
      historyStack.length,
      navigate,
      goBack,
      refreshCurrentPage,
      language,
      setLanguage,
      accessibility,
      updateAccessibility,
      settingsOpen,
      dataset,
      loadingData,
      reloadDataset,
      notifications,
      markAllNotificationsRead,
      addNotification,
      workspaceUser,
      workspaceConnected,
      workspaceLoading,
      workspaceError,
      connectWorkspace,
      disconnectWorkspace,
      isSpeaking,
      speakText,
      stopSpeaking,
      confirmState,
      lastParticipantId,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
