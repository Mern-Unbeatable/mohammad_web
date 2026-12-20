import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  __resetExpiredSubscriptionModalRuntimeForTests,
  clearExpiredSubscriptionModalSession,
  isExpiredSubscriptionModalOpenInRuntime,
  isExpiredSubscriptionModalPending,
  markExpiredSubscriptionModalPending,
  markExpiredSubscriptionModalShown,
  wasExpiredSubscriptionModalShown,
} from "./expiredSubscriptionModalSession";

let storage;

beforeEach(() => {
  storage = new Map();
  vi.stubGlobal("window", {
    sessionStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: (key) => storage.delete(key),
    },
  });
  __resetExpiredSubscriptionModalRuntimeForTests();
});

afterEach(() => {
  vi.unstubAllGlobals();
  __resetExpiredSubscriptionModalRuntimeForTests();
});

describe("expiredSubscriptionModalSession", () => {
  it("tracks a pending login until the modal is shown", () => {
    markExpiredSubscriptionModalPending();
    expect(isExpiredSubscriptionModalPending()).toBe(true);
    expect(wasExpiredSubscriptionModalShown("u1")).toBe(false);

    markExpiredSubscriptionModalShown("u1");
    expect(isExpiredSubscriptionModalPending()).toBe(false);
    expect(wasExpiredSubscriptionModalShown("u1")).toBe(true);
    expect(isExpiredSubscriptionModalOpenInRuntime()).toBe(true);
  });

  it("clears session state on logout so the next login can show again", () => {
    markExpiredSubscriptionModalPending();
    markExpiredSubscriptionModalShown("u1");
    clearExpiredSubscriptionModalSession();

    expect(isExpiredSubscriptionModalPending()).toBe(false);
    expect(wasExpiredSubscriptionModalShown("u1")).toBe(false);
    expect(isExpiredSubscriptionModalOpenInRuntime()).toBe(false);

    markExpiredSubscriptionModalPending();
    expect(isExpiredSubscriptionModalPending()).toBe(true);
  });

  it("does not treat another user id as already shown", () => {
    markExpiredSubscriptionModalShown("u1");
    expect(wasExpiredSubscriptionModalShown("u2")).toBe(false);
  });
});
