import { describe, expect, it } from "vitest";
import {
  canCancelSubscription,
  renewActionLabel,
  showsSubscriptionCard,
  subscriptionRows,
  subscriptionStatusClass,
  subscriptionStatusKey,
  withSubscriptionDefaults,
} from "../utils/subscription";

const rowByLabel = (rows, label) => rows.find((row) => row.label === label);

describe("showsSubscriptionCard", () => {
  it("needs both a subscription and a membership status", () => {
    expect(showsSubscriptionCard({ subscription: {}, membershipStatus: "trial" })).toBe(true);
    expect(showsSubscriptionCard({ membershipStatus: "premium" })).toBe(false);
    expect(showsSubscriptionCard({ subscription: {}, isActive: true })).toBe(false);
  });

  it("shows ended and overdue memberships, but not accounts without one", () => {
    expect(showsSubscriptionCard({ subscription: {}, membershipStatus: "expired" })).toBe(true);
    expect(showsSubscriptionCard({ subscription: {}, membershipStatus: "past_due" })).toBe(true);
    expect(showsSubscriptionCard({ subscription: {}, membershipStatus: "free" })).toBe(false);
  });
});

describe("ended and overdue memberships", () => {
  const expired = withSubscriptionDefaults({
    statusKey: "EXPIRED",
    status: "Expired",
    planName: "Lab Unity Membership (Monthly)",
    accessEndsAt: "30 November 2026",
    renewalDate: "30 November 2026",
    nextPayment: "30 November 2026",
    amount: "€19.99",
    isActive: false,
  });

  it("shows when access ended and no next payment for an expired plan", () => {
    const rows = subscriptionRows(expired);
    expect(rowByLabel(rows, "Access Ended")).toMatchObject({ value: "30 November 2026" });
    expect(rowByLabel(rows, "Renewal Date")).toBeUndefined();
    expect(rowByLabel(rows, "Next Payment")).toMatchObject({ value: "—" });
    expect(rowByLabel(rows, "Amount")).toMatchObject({ value: "€19.99" });
  });

  it("shows only trial dates for an ended free trial", () => {
    const rows = subscriptionRows(
      withSubscriptionDefaults({
        statusKey: "EXPIRED",
        status: "Expired",
        planName: "Free trial",
        accessEndsAt: "29 December 2026",
        trialEnded: true,
        isActive: false,
      }),
    );
    expect(rows.map((r) => r.label)).toEqual(["Plan Name", "Status", "Start Date", "Trial Ended"]);
    expect(rowByLabel(rows, "Trial Ended")).toMatchObject({ value: "29 December 2026" });
  });

  it("offers renewal instead of cancel once a membership has ended", () => {
    expect(canCancelSubscription(expired)).toBe(false);
    expect(renewActionLabel(expired)).toBe("Renew membership");
    expect(renewActionLabel({ statusKey: "EXPIRED", trialEnded: true })).toBe("Choose a plan");
    expect(renewActionLabel({ statusKey: "CANCELLED", isActive: false })).toBe("Renew membership");
    expect(renewActionLabel({ statusKey: "CANCELLED", isActive: true, cancelAtPeriodEnd: true })).toBeNull();
    expect(renewActionLabel({ statusKey: "ACTIVE" })).toBeNull();
  });

  it("links a past-due member to the membership page until a cancellation is scheduled", () => {
    expect(renewActionLabel({ statusKey: "PAST_DUE" })).toBe("View membership");
    expect(renewActionLabel({ statusKey: "PAST_DUE", cancelAtPeriodEnd: true })).toBeNull();
    const rows = subscriptionRows(
      withSubscriptionDefaults({ statusKey: "PAST_DUE", cancelAtPeriodEnd: true, isActive: false, accessEndsAt: "1 Jan 2027" }),
    );
    expect(rowByLabel(rows, "Ends On")).toMatchObject({ value: "1 Jan 2027" });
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
