import { describe, expect, it } from "vitest";
import {
  canCancelSubscription,
  showsSubscriptionCard,
  subscriptionRows,
  subscriptionStatusClass,
  subscriptionStatusKey,
  withSubscriptionDefaults,
} from "../utils/subscription";

const rowByLabel = (rows, label) => rows.find((row) => row.label === label);

describe("showsSubscriptionCard", () => {
  it("needs both a subscription and a paid status", () => {
    expect(showsSubscriptionCard({ subscription: {}, membershipStatus: "trial" })).toBe(true);
    expect(showsSubscriptionCard({ membershipStatus: "premium" })).toBe(false);
    expect(showsSubscriptionCard({ subscription: {}, isActive: true })).toBe(false);
  });
});

describe("subscription helpers", () => {
  it("fills missing fields with a dash", () => {
    const details = withSubscriptionDefaults({ planName: "Pro" });
    expect(details.planName).toBe("Pro");
    expect(details.amount).toBe("—");
    expect(withSubscriptionDefaults(null).status).toBe("—");
  });

  it("prefers statusKey over the display status", () => {
    expect(subscriptionStatusKey({ statusKey: "trial", status: "Free trial" })).toBe("TRIAL");
    expect(subscriptionStatusKey({ status: "Active" })).toBe("ACTIVE");
  });

  it("allows cancelling active or trial plans that are not already ending", () => {
    expect(canCancelSubscription({ statusKey: "ACTIVE" })).toBe(true);
    expect(canCancelSubscription({ statusKey: "TRIAL" })).toBe(true);
    expect(canCancelSubscription({ statusKey: "ACTIVE", cancelAtPeriodEnd: true })).toBe(false);
    expect(canCancelSubscription({ statusKey: "CANCELLED" })).toBe(false);
  });

  it("falls back to the red pill for unknown statuses", () => {
    expect(subscriptionStatusClass("ACTIVE")).toContain("green");
    expect(subscriptionStatusClass("PAST_DUE")).toContain("#DC2626");
  });

  it("shows access end and no next payment once cancellation is scheduled", () => {
    const rows = subscriptionRows(
      withSubscriptionDefaults({
        statusKey: "ACTIVE",
        cancelAtPeriodEnd: true,
        accessEndsAt: "1 Dec 2026",
        nextPayment: "1 Dec 2026",
      }),
    );
    expect(rowByLabel(rows, "Access Until")).toMatchObject({
      icon: "access",
      value: "1 Dec 2026",
    });
    expect(rowByLabel(rows, "Next Payment")).toMatchObject({ value: "—" });
  });

  it("explains empty billing fields during a free trial", () => {
    const rows = subscriptionRows(
      withSubscriptionDefaults({
        statusKey: "TRIAL",
        planName: "FREE",
        status: "Trial",
        startDate: "30 September 2026",
        accessEndsAt: "29 December 2026",
        amount: "€0.00",
      }),
    );
    expect(rowByLabel(rows, "Trial Ends")).toMatchObject({
      icon: "trial",
      value: "29 December 2026",
    });
    expect(rowByLabel(rows, "Billing Cycle")).toMatchObject({
      value: "Not billed yet",
    });
    expect(rowByLabel(rows, "Next Payment")).toMatchObject({
      value: "After you subscribe",
    });
    expect(rowByLabel(rows, "Payment Method")).toMatchObject({
      value: "None (trial)",
    });
  });
});
