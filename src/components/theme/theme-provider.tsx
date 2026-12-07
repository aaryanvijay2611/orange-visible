// Centralized ThemeProvider managing independent Light & Dark presets, live preview, localStorage cache, and Supabase sync.
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_THEME_PREFERENCES,
  generateThemeStylesheet,
  getThemePreset,
  isValidThemeMode,
  normalizeThemePreferences,
  readPersistedThemePreferences,
  resolveActiveThemePreset,
  THEME_PREFS_STORAGE_KEY,
  writePersistedThemePreferences,
} from "@/lib/themes/registry";
import type {
  ThemeId,
  ThemeMode,
  ThemePreferences,
  ThemePreset,
} from "@/lib/themes/types";
import { THEME_REGISTRY_STYLE_ID } from "@/components/theme/theme-pre-paint-script";
import {
  saveThemeModePreference,
  saveThemePreferences,
} from "@/app/(app)/profile/theme-actions";

export interface ThemeSelectOptions {
  /** Also switch the active viewport mode to match the chosen preset. */
  switchToMode?: boolean;
}

export interface ThemeUpdateResult {
  error: string | null;
  migrationMissing?: boolean;
}

interface ThemeContextValue {
  theme: ThemeMode;
  preferences: ThemePreferences;
  effectivePreferences: ThemePreferences;
  activePreset: ThemePreset;
  previewPreset: ThemePreset | null;
  isSaving: boolean;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  selectThemePreset: (
    themeId: ThemeId,
    options?: ThemeSelectOptions
  ) => Promise<ThemeUpdateResult>;
  startPreview: (themeId: ThemeId) => void;
  stopPreview: () => void;
  hydrateUserPreferences: (
    userId: string,
    serverPrefs: ThemePreferences | null
  ) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const USER_FALLBACK_KEY_PREFIX = "orange-theme-prefs:u:";

function ensureThemeRegistryStyle() {
  if (typeof document === "undefined") return;
  const cssText = generateThemeStylesheet();
  const existing = document.getElementById(THEME_REGISTRY_STYLE_ID);
  if (existing) {
    if (existing.textContent !== cssText) {
      existing.textContent = cssText;
    }
    return;
  }
  const styleEl = document.createElement("style");
  styleEl.id = THEME_REGISTRY_STYLE_ID;
  styleEl.textContent = cssText;
  document.head.appendChild(styleEl);
}

function applyPresetToDocument(preset: ThemePreset) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = preset.id;
  root.dataset.themeMode = preset.mode;

  if (preset.mode === "light") {
    root.classList.add("light");
  } else {
    root.classList.remove("light");
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", preset.tokens.bgBase);
  }
}

function readUserFallbackPrefs(userId: string): ThemePreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${USER_FALLBACK_KEY_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return normalizeThemePreferences(parsed as Partial<ThemePreferences>);
  } catch {
    return null;
  }
}

function writeUserFallbackPrefs(userId: string, prefs: ThemePreferences) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${USER_FALLBACK_KEY_PREFIX}${userId}`,
      JSON.stringify(normalizeThemePreferences(prefs))
    );
  } catch {
    // Ignore storage write errors.
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<ThemePreferences>(
    DEFAULT_THEME_PREFERENCES
  );
  const [previewThemeId, setPreviewThemeId] = useState<ThemeId | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const preferencesRef = useRef<ThemePreferences>(DEFAULT_THEME_PREFERENCES);
  const activeUserIdRef = useRef<string | null>(null);
  const userInteractedRef = useRef<boolean>(false);
  const modeSyncSeqRef = useRef<number>(0);

  const previewPreset = useMemo(
    () => (previewThemeId ? getThemePreset(previewThemeId) : null),
    [previewThemeId]
  );

  const effectivePreferences = useMemo<ThemePreferences>(() => {
    if (!previewPreset) return preferences;
    return previewPreset.mode === "light"
      ? { ...preferences, mode: "light", lightThemeId: previewPreset.id }
      : { ...preferences, mode: "dark", darkThemeId: previewPreset.id };
  }, [preferences, previewPreset]);

  const activePreset = useMemo(
    () => previewPreset ?? resolveActiveThemePreset(preferences),
    [preferences, previewPreset]
  );

  // Sync registry stylesheet and persisted browser cache synchronously before first paint.
  useLayoutEffect(() => {
    ensureThemeRegistryStyle();
    const saved = readPersistedThemePreferences();
    const normalized = normalizeThemePreferences(saved);
    preferencesRef.current = normalized;
    if (saved.userId) {
      activeUserIdRef.current = saved.userId;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreferences(normalized);
    applyPresetToDocument(resolveActiveThemePreset(normalized));
  }, []);

  // Keep DOM attributes synchronized whenever activePreset changes (saved or preview).
  useLayoutEffect(() => {
    applyPresetToDocument(activePreset);
  }, [activePreset]);

  // Keep multiple open browser tabs in sync when preferences change.
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== THEME_PREFS_STORAGE_KEY) return;
      const saved = readPersistedThemePreferences();
      const normalized = normalizeThemePreferences(saved);
      preferencesRef.current = normalized;
      setPreferences(normalized);
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const commitModeChange = useCallback((nextMode: ThemeMode) => {
    if (!isValidThemeMode(nextMode)) return;
    userInteractedRef.current = true;
    setPreviewThemeId(null);

    const nextPrefs: ThemePreferences = {
      ...preferencesRef.current,
      mode: nextMode,
    };
    preferencesRef.current = nextPrefs;
    setPreferences(nextPrefs);
    writePersistedThemePreferences({
      ...nextPrefs,
      userId: activeUserIdRef.current,
    });
    if (activeUserIdRef.current) {
      writeUserFallbackPrefs(activeUserIdRef.current, nextPrefs);
    }

    if (activeUserIdRef.current) {
      const seq = ++modeSyncSeqRef.current;
      void saveThemeModePreference(nextMode)
        .then(() => {
          if (seq !== modeSyncSeqRef.current) return;
        })
        .catch(() => {
          // Local cache remains active even if offline or migration 0010 isn't applied yet.
        });
    }
  }, []);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      commitModeChange(next);
    },
    [commitModeChange]
  );

  const toggleTheme = useCallback(() => {
    const currentEffectiveMode = previewPreset
      ? previewPreset.mode
      : preferencesRef.current.mode;
    const nextMode: ThemeMode =
      currentEffectiveMode === "dark" ? "light" : "dark";
    commitModeChange(nextMode);
  }, [commitModeChange, previewPreset]);

  const selectThemePreset = useCallback(
    async (
      themeId: ThemeId,
      options?: ThemeSelectOptions
    ): Promise<ThemeUpdateResult> => {
      const preset = getThemePreset(themeId);
      if (!preset) {
        return { error: "Selected theme preset was not found." };
      }

      userInteractedRef.current = true;
      const prevPrefs = preferencesRef.current;
      const shouldSwitchMode =
        options?.switchToMode ?? prevPrefs.mode === preset.mode;

      const nextPrefs: ThemePreferences = {
        mode: shouldSwitchMode ? preset.mode : prevPrefs.mode,
        darkThemeId:
          preset.mode === "dark" ? preset.id : prevPrefs.darkThemeId,
        lightThemeId:
          preset.mode === "light" ? preset.id : prevPrefs.lightThemeId,
      };

      setPreviewThemeId(null);
      preferencesRef.current = nextPrefs;
      setPreferences(nextPrefs);
      writePersistedThemePreferences({
        ...nextPrefs,
        userId: activeUserIdRef.current,
      });
      if (activeUserIdRef.current) {
        writeUserFallbackPrefs(activeUserIdRef.current, nextPrefs);
      }

      if (!activeUserIdRef.current) {
        return { error: null };
      }

      setIsSaving(true);
      try {
        const result = await saveThemePreferences(nextPrefs);
        if (result.error) {
          if (!result.migrationMissing) {
            preferencesRef.current = prevPrefs;
            setPreferences(prevPrefs);
            writePersistedThemePreferences({
              ...prevPrefs,
              userId: activeUserIdRef.current,
            });
          }
          return {
            error: result.error,
            migrationMissing: result.migrationMissing,
          };
        }
        return { error: null };
      } catch {
        preferencesRef.current = prevPrefs;
        setPreferences(prevPrefs);
        writePersistedThemePreferences({
          ...prevPrefs,
          userId: activeUserIdRef.current,
        });
        return { error: "Could not save your theme preference right now." };
      } finally {
        setIsSaving(false);
      }
    },
    []
  );

  const startPreview = useCallback((themeId: ThemeId) => {
    const preset = getThemePreset(themeId);
    if (!preset) return;
    setPreviewThemeId(preset.id);
  }, []);

  const stopPreview = useCallback(() => {
    setPreviewThemeId(null);
  }, []);

  const hydrateUserPreferences = useCallback(
    (userId: string, serverPrefs: ThemePreferences | null) => {
      activeUserIdRef.current = userId;
      if (userInteractedRef.current) return;

      if (serverPrefs) {
        const normalized = normalizeThemePreferences(serverPrefs);
        preferencesRef.current = normalized;
        setPreferences(normalized);
        writePersistedThemePreferences({ ...normalized, userId });
        writeUserFallbackPrefs(userId, normalized);
        return;
      }

      // If migration 0010 is not applied yet, prefer this user's local fallback
      // or reset to defaults when switching accounts on the same browser.
      const userFallback = readUserFallbackPrefs(userId);
      if (userFallback) {
        preferencesRef.current = userFallback;
        setPreferences(userFallback);
        writePersistedThemePreferences({ ...userFallback, userId });
        return;
      }

      const currentSaved = readPersistedThemePreferences();
      if (currentSaved.userId && currentSaved.userId !== userId) {
        preferencesRef.current = DEFAULT_THEME_PREFERENCES;
        setPreferences(DEFAULT_THEME_PREFERENCES);
        writePersistedThemePreferences({
          ...DEFAULT_THEME_PREFERENCES,
          userId,
        });
      } else {
        writePersistedThemePreferences({
          ...preferencesRef.current,
          userId,
        });
      }
    },
    []
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: activePreset.mode,
      preferences,
      effectivePreferences,
      activePreset,
      previewPreset,
      isSaving,
      setTheme,
      toggleTheme,
      selectThemePreset,
      startPreview,
      stopPreview,
      hydrateUserPreferences,
    }),
    [
      activePreset,
      preferences,
      effectivePreferences,
      previewPreset,
      isSaving,
      setTheme,
      toggleTheme,
      selectThemePreset,
      startPreview,
      stopPreview,
      hydrateUserPreferences,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }
  return ctx;
}
