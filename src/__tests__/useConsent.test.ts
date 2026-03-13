import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useConsent } from "../useConsent";
import { ALL_GRANTED, ALL_DENIED } from "../types";

const STORAGE_KEY = "cookiePreferences";

const store: Record<string, string> = {};

const localStorageMock: Storage = {
  getItem: (key: string) => store[key] ?? null,
  setItem: (key: string, value: string) => {
    store[key] = value;
  },
  removeItem: (key: string) => {
    delete store[key];
  },
  clear: () => {
    for (const key of Object.keys(store)) delete store[key];
  },
  get length() {
    return Object.keys(store).length;
  },
  key: (index: number) => Object.keys(store)[index] ?? null,
};

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
});

beforeEach(() => {
  localStorageMock.clear();
});

describe("useConsent", () => {
  // ─── Initialization ─────────────────────────────────────

  it("returns null preferences when localStorage is empty", () => {
    const { result } = renderHook(() => useConsent());
    expect(result.current.preferences).toBeNull();
    expect(result.current.initialized).toBe(true);
  });

  it("loads existing preferences from localStorage", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ALL_GRANTED));
    const { result } = renderHook(() => useConsent());
    expect(result.current.preferences).toEqual(ALL_GRANTED);
    expect(result.current.initialized).toBe(true);
  });

  it("uses a custom storageKey", () => {
    const key = "myConsent";
    localStorage.setItem(key, JSON.stringify(ALL_DENIED));
    const { result } = renderHook(() => useConsent({ storageKey: key }));
    expect(result.current.preferences).toEqual(ALL_DENIED);
  });

  it("returns null for malformed localStorage data", () => {
    localStorage.setItem(STORAGE_KEY, "not-json-{{{");
    const { result } = renderHook(() => useConsent());
    expect(result.current.preferences).toBeNull();
  });

  it("returns null for valid JSON that is not ConsentPreferences", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ foo: "bar" }));
    const { result } = renderHook(() => useConsent());
    expect(result.current.preferences).toBeNull();
  });

  it("returns null for partially valid preferences (missing key)", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ necessary: true, analytics: true })
    );
    const { result } = renderHook(() => useConsent());
    expect(result.current.preferences).toBeNull();
  });

  // ─── Legacy Migration ───────────────────────────────────

  it("migrates legacy 'granted' value to ALL_GRANTED", () => {
    const legacyKey = "userConsent";
    localStorage.setItem(legacyKey, "granted");

    const { result } = renderHook(() => useConsent({ legacyKey }));

    expect(result.current.preferences).toEqual(ALL_GRANTED);
    // Old key removed
    expect(localStorage.getItem(legacyKey)).toBeNull();
    // New key written
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(
      ALL_GRANTED
    );
  });

  it("migrates legacy 'denied' value to ALL_DENIED", () => {
    const legacyKey = "userConsent";
    localStorage.setItem(legacyKey, "denied");

    const { result } = renderHook(() => useConsent({ legacyKey }));

    expect(result.current.preferences).toEqual(ALL_DENIED);
    expect(localStorage.getItem(legacyKey)).toBeNull();
  });

  it("migrates unknown legacy value to ALL_DENIED", () => {
    const legacyKey = "userConsent";
    localStorage.setItem(legacyKey, "something-else");

    const { result } = renderHook(() => useConsent({ legacyKey }));

    expect(result.current.preferences).toEqual(ALL_DENIED);
  });

  it("prefers new key over legacy key when both exist", () => {
    const legacyKey = "userConsent";
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ALL_DENIED));
    localStorage.setItem(legacyKey, "granted");

    const { result } = renderHook(() => useConsent({ legacyKey }));

    // Should use the new key, not migrate from legacy
    expect(result.current.preferences).toEqual(ALL_DENIED);
    // Legacy key untouched
    expect(localStorage.getItem(legacyKey)).toBe("granted");
  });

  // ─── Actions ────────────────────────────────────────────

  it("acceptAll persists ALL_GRANTED and closes panel", () => {
    const { result } = renderHook(() => useConsent());

    act(() => result.current.setShowPreferencesPanel(true));
    expect(result.current.showPreferencesPanel).toBe(true);

    act(() => result.current.acceptAll());

    expect(result.current.preferences).toEqual(ALL_GRANTED);
    expect(result.current.showPreferencesPanel).toBe(false);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(
      ALL_GRANTED
    );
  });

  it("rejectAll persists ALL_DENIED and closes panel", () => {
    const { result } = renderHook(() => useConsent());

    act(() => result.current.setShowPreferencesPanel(true));
    act(() => result.current.rejectAll());

    expect(result.current.preferences).toEqual(ALL_DENIED);
    expect(result.current.showPreferencesPanel).toBe(false);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(
      ALL_DENIED
    );
  });

  it("setPreferences persists custom preferences and closes panel", () => {
    const custom = {
      necessary: true as const,
      analytics: true,
      marketing: false,
      functional: true,
    };

    const { result } = renderHook(() => useConsent());

    act(() => result.current.setShowPreferencesPanel(true));
    act(() => result.current.setPreferences(custom));

    expect(result.current.preferences).toEqual(custom);
    expect(result.current.showPreferencesPanel).toBe(false);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(custom);
  });

  // ─── Panel State ────────────────────────────────────────

  it("showPreferencesPanel defaults to false", () => {
    const { result } = renderHook(() => useConsent());
    expect(result.current.showPreferencesPanel).toBe(false);
  });

  it("toggles showPreferencesPanel", () => {
    const { result } = renderHook(() => useConsent());

    act(() => result.current.setShowPreferencesPanel(true));
    expect(result.current.showPreferencesPanel).toBe(true);

    act(() => result.current.setShowPreferencesPanel(false));
    expect(result.current.showPreferencesPanel).toBe(false);
  });

  // ─── localStorage unavailable ───────────────────────────

  it("handles localStorage throwing on getItem", () => {
    const spy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("SecurityError");
      });

    const { result } = renderHook(() => useConsent());
    expect(result.current.preferences).toBeNull();
    expect(result.current.initialized).toBe(true);

    spy.mockRestore();
  });

  it("handles localStorage throwing on setItem (persist still succeeds in state)", () => {
    const spy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });

    const { result } = renderHook(() => useConsent());
    act(() => result.current.acceptAll());

    // State updates even when persistence fails
    expect(result.current.preferences).toEqual(ALL_GRANTED);

    spy.mockRestore();
  });
});
