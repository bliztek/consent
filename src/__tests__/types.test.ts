import { describe, it, expect } from "vitest";
import {
  CONSENT_CATEGORIES,
  ALL_GRANTED,
  ALL_DENIED,
} from "../types";

describe("CONSENT_CATEGORIES", () => {
  it("has exactly 4 categories", () => {
    expect(CONSENT_CATEGORIES).toHaveLength(4);
  });

  it("lists necessary first and marks it locked", () => {
    const necessary = CONSENT_CATEGORIES[0];
    expect(necessary.key).toBe("necessary");
    expect(necessary.locked).toBe(true);
  });

  it("marks all non-necessary categories as unlocked", () => {
    const optional = CONSENT_CATEGORIES.filter((c) => c.key !== "necessary");
    expect(optional).toHaveLength(3);
    optional.forEach((cat) => {
      expect(cat.locked).toBe(false);
    });
  });

  it("includes analytics, marketing, and functional", () => {
    const keys = CONSENT_CATEGORIES.map((c) => c.key);
    expect(keys).toContain("analytics");
    expect(keys).toContain("marketing");
    expect(keys).toContain("functional");
  });

  it("provides label and description for every category", () => {
    CONSENT_CATEGORIES.forEach((cat) => {
      expect(cat.label).toBeTruthy();
      expect(cat.description).toBeTruthy();
    });
  });
});

describe("ALL_GRANTED", () => {
  it("has necessary true", () => {
    expect(ALL_GRANTED.necessary).toBe(true);
  });

  it("has all optional categories true", () => {
    expect(ALL_GRANTED.analytics).toBe(true);
    expect(ALL_GRANTED.marketing).toBe(true);
    expect(ALL_GRANTED.functional).toBe(true);
  });
});

describe("ALL_DENIED", () => {
  it("has necessary true (always on)", () => {
    expect(ALL_DENIED.necessary).toBe(true);
  });

  it("has all optional categories false", () => {
    expect(ALL_DENIED.analytics).toBe(false);
    expect(ALL_DENIED.marketing).toBe(false);
    expect(ALL_DENIED.functional).toBe(false);
  });
});
