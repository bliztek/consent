"use client";

import { useState, useEffect, useCallback } from "react";
import { type ConsentPreferences, ALL_GRANTED, ALL_DENIED } from "./types";

export type UseConsentOptions = {
  /** localStorage key for persisting preferences. @default "cookiePreferences" */
  storageKey?: string;
  /** Legacy localStorage key to migrate from (e.g. a previous binary consent value). */
  legacyKey?: string;
};

export type UseConsentReturn = {
  /** Current preferences, or `null` if the user hasn't decided yet. */
  preferences: ConsentPreferences | null;
  /** Save specific preferences (persists to localStorage, closes panel). */
  setPreferences: (prefs: ConsentPreferences) => void;
  /** Grant all categories. */
  acceptAll: () => void;
  /** Deny all optional categories (necessary stays true). */
  rejectAll: () => void;
  /** Whether the preferences panel should be shown. */
  showPreferencesPanel: boolean;
  /** Toggle the preferences panel. */
  setShowPreferencesPanel: (show: boolean) => void;
  /** Whether localStorage has been read (avoids flash on SSR). */
  initialized: boolean;
};

const OPTIONAL_KEYS: ReadonlyArray<keyof Omit<ConsentPreferences, "necessary">> =
  ["analytics", "marketing", "functional"];

/**
 * Validate that a parsed value is a well-formed `ConsentPreferences` object.
 * Returns `null` for any malformed data instead of propagating garbage.
 */
export function isConsentPreferences(value: unknown): value is ConsentPreferences {
  if (typeof value !== "object" || value === null) return false;
  const obj = value as Record<string, unknown>;
  if (obj.necessary !== true) return false;
  return OPTIONAL_KEYS.every((key) => typeof obj[key] === "boolean");
}

function persist(key: string, prefs: ConsentPreferences) {
  try {
    localStorage.setItem(key, JSON.stringify(prefs));
  } catch {
    // localStorage unavailable (SSR, private browsing, etc.)
  }
}

function load(
  storageKey: string,
  legacyKey?: string
): ConsentPreferences | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      return isConsentPreferences(parsed) ? parsed : null;
    }

    // Migrate from legacy binary consent ("granted" / "denied")
    if (legacyKey) {
      const legacy = localStorage.getItem(legacyKey);
      if (legacy) {
        const migrated =
          legacy === "granted" ? { ...ALL_GRANTED } : { ...ALL_DENIED };
        localStorage.setItem(storageKey, JSON.stringify(migrated));
        localStorage.removeItem(legacyKey);
        return migrated;
      }
    }
  } catch {
    // localStorage unavailable
  }
  return null;
}

/**
 * Headless cookie consent hook. Manages per-category consent preferences
 * in localStorage with SSR-safe initialization and legacy migration.
 *
 * @param options - Configuration for storage keys and legacy migration.
 * @returns Consent state and actions — wire these to your own UI.
 *
 * @example
 * ```tsx
 * import { useConsent } from "@bliztek/consent";
 *
 * function App() {
 *   const { preferences, acceptAll, rejectAll, initialized } = useConsent();
 *   if (!initialized) return null;
 *   if (!preferences) return <Banner onAccept={acceptAll} onReject={rejectAll} />;
 *   return <Main />;
 * }
 * ```
 */
export function useConsent(options: UseConsentOptions = {}): UseConsentReturn {
  const {
    storageKey = "cookiePreferences",
    legacyKey,
  } = options;

  const [preferences, setPreferencesState] =
    useState<ConsentPreferences | null>(null);
  const [showPreferencesPanel, setShowPreferencesPanel] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    setPreferencesState(load(storageKey, legacyKey));
    setInitialized(true);
  }, [storageKey, legacyKey]);

  const setPreferences = useCallback(
    (prefs: ConsentPreferences) => {
      persist(storageKey, prefs);
      setPreferencesState(prefs);
      setShowPreferencesPanel(false);
    },
    [storageKey]
  );

  const acceptAll = useCallback(() => {
    const prefs = { ...ALL_GRANTED };
    persist(storageKey, prefs);
    setPreferencesState(prefs);
    setShowPreferencesPanel(false);
  }, [storageKey]);

  const rejectAll = useCallback(() => {
    const prefs = { ...ALL_DENIED };
    persist(storageKey, prefs);
    setPreferencesState(prefs);
    setShowPreferencesPanel(false);
  }, [storageKey]);

  return {
    preferences,
    setPreferences,
    acceptAll,
    rejectAll,
    showPreferencesPanel,
    setShowPreferencesPanel,
    initialized,
  };
}
