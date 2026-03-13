import { describe, it, expect } from "vitest";
import { isConsentPreferences } from "../useConsent";

describe("isConsentPreferences", () => {
  it("accepts a valid all-granted object", () => {
    expect(
      isConsentPreferences({
        necessary: true,
        analytics: true,
        marketing: true,
        functional: true,
      })
    ).toBe(true);
  });

  it("accepts a valid all-denied object", () => {
    expect(
      isConsentPreferences({
        necessary: true,
        analytics: false,
        marketing: false,
        functional: false,
      })
    ).toBe(true);
  });

  it("accepts mixed preferences", () => {
    expect(
      isConsentPreferences({
        necessary: true,
        analytics: true,
        marketing: false,
        functional: true,
      })
    ).toBe(true);
  });

  it("rejects null", () => {
    expect(isConsentPreferences(null)).toBe(false);
  });

  it("rejects undefined", () => {
    expect(isConsentPreferences(undefined)).toBe(false);
  });

  it("rejects a string", () => {
    expect(isConsentPreferences("granted")).toBe(false);
  });

  it("rejects a number", () => {
    expect(isConsentPreferences(42)).toBe(false);
  });

  it("rejects an empty object", () => {
    expect(isConsentPreferences({})).toBe(false);
  });

  it("rejects when necessary is false", () => {
    expect(
      isConsentPreferences({
        necessary: false,
        analytics: true,
        marketing: true,
        functional: true,
      })
    ).toBe(false);
  });

  it("rejects when necessary is missing", () => {
    expect(
      isConsentPreferences({
        analytics: true,
        marketing: true,
        functional: true,
      })
    ).toBe(false);
  });

  it("rejects when an optional key is a string instead of boolean", () => {
    expect(
      isConsentPreferences({
        necessary: true,
        analytics: "yes",
        marketing: true,
        functional: true,
      })
    ).toBe(false);
  });

  it("rejects when an optional key is missing", () => {
    expect(
      isConsentPreferences({
        necessary: true,
        analytics: true,
        marketing: true,
      })
    ).toBe(false);
  });

  it("accepts objects with extra keys (forward-compatible)", () => {
    expect(
      isConsentPreferences({
        necessary: true,
        analytics: true,
        marketing: true,
        functional: true,
        experimental: true,
      })
    ).toBe(true);
  });

  it("rejects an array", () => {
    expect(isConsentPreferences([true, true, true, true])).toBe(false);
  });
});
