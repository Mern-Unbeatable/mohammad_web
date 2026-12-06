import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import { userSubscriptionsReducer } from "@/features/dash/user/subscriptions";
import { toProfilePageUser } from "@/features/dash/user/profile";
import SubscriptionDetailsCard from "../components/subscription/SubscriptionDetailsCard";

const render = (subscription, props = {}) => {
  const store = configureStore({ reducer: { userSubscriptions: userSubscriptionsReducer } });
  const user = toProfilePageUser({ id: "u1", email: "m@example.com", profile: {}, subscription });
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter>
        <SubscriptionDetailsCard subscription={user.subscription} {...props} />
      </MemoryRouter>
    </Provider>,
  );
};

describe("SubscriptionDetailsCard", () => {
  it("shows an expired membership with its end date and a renew link", () => {
    const html = render({
      status: "EXPIRED",
      isActive: false,
      plan: "MONTHLY",
      planCode: "MEMBER_MONTHLY",
      amount: 19.99,
      accessEndsAt: "2026-11-30T00:00:00.000Z",
    });
    expect(html).toContain("Expired");
    expect(html).toContain("Access Ended");
    expect(html).toContain("30 November 2026");
    expect(html).toContain('href="/subscription"');
    expect(html).toContain("Renew membership");
    expect(html).not.toContain("Cancel Subscription");
  });

  it("offers a plan after a free trial ended", () => {
    const html = render({ status: "EXPIRED", isActive: false, plan: "FREE", planCode: null });
    expect(html).toContain("Free trial");
    expect(html).toContain("Trial Ended");
    expect(html).toContain("Choose a plan");
    expect(html).not.toContain("Billing Cycle");
  });

  it("keeps the cancel action for an active plan", () => {
    const html = render({ status: "ACTIVE", isActive: true, plan: "MONTHLY", planCode: "MEMBER_MONTHLY" });
    expect(html).toContain("Cancel Subscription");
    expect(html).not.toContain("Renew membership");
  });

  describe("manage billing", () => {
    const paid = {
      status: "ACTIVE",
      isActive: true,
      plan: "MONTHLY",
      planCode: "MEMBER_MONTHLY",
      paymentMethod: "Stripe",
      amount: 19.99,
      accessEndsAt: "2027-01-15T00:00:00.000Z",
    };

    it.each([
      ["an active subscription", paid],
      ["a scheduled cancellation", { ...paid, status: "CANCELLED", cancelAtPeriodEnd: true }],
      ["a past-due subscription", { ...paid, status: "PAST_DUE", isActive: false }],
      ["an expired subscription", { ...paid, status: "EXPIRED", isActive: false }],
    ])("offers Manage billing for %s", (_label, subscription) => {
      const html = render(subscription);
      expect(html).toContain("Manage billing");
      expect(html).not.toContain("disabled=\"\"");
    });

    it.each([
      ["a trial without a Stripe customer", { status: "TRIAL", isActive: true, plan: "FREE", paymentMethod: null }],
      ["a manually activated subscription", { ...paid, paymentMethod: null }],
    ])("does not offer Manage billing for %s", (_label, subscription) => {
      expect(render(subscription)).not.toContain("Manage billing");
    });

    it("hides Manage billing in the read-only (admin) view", () => {
      expect(render(paid, { manageable: false })).not.toContain("Manage billing");
    });

    it("keeps the cancel action and the billing-history button", () => {
      const html = render(paid);
      expect(html).toContain("Cancel Subscription");
      expect(html).toContain("Open billing history");
    });
  });

  describe("resume", () => {
    const scheduled = {
      status: "CANCELLED",
      isActive: true,
      plan: "MONTHLY",
      planCode: "MEMBER_MONTHLY",
      paymentMethod: "Stripe",
      cancelAtPeriodEnd: true,
      amount: 19.99,
      accessEndsAt: "2027-01-15T00:00:00.000Z",
    };

    it("offers resume instead of cancel while a cancellation is scheduled", () => {
      const html = render(scheduled);
      expect(html).toContain("Resume subscription");
      expect(html).not.toContain("Cancel Subscription");
    });

    it.each([
      ["an active subscription", { ...scheduled, status: "ACTIVE", cancelAtPeriodEnd: false }],
      ["a past-due subscription", { ...scheduled, status: "PAST_DUE", isActive: false }],
      ["an expired subscription", { ...scheduled, status: "EXPIRED", isActive: false, cancelAtPeriodEnd: false }],
      ["a subscription without a linked Stripe subscription", { ...scheduled, paymentMethod: null }],
    ])("does not offer resume for %s", (_label, subscription) => {
      expect(render(subscription)).not.toContain("Resume subscription");
    });

    it("hides resume in the read-only (admin) view", () => {
      expect(render(scheduled, { manageable: false })).not.toContain("Resume subscription");
    });
  });

  it("shows no actions in the read-only (admin) view", () => {
    const html = render({ status: "EXPIRED", isActive: false, plan: "MONTHLY" }, { manageable: false });
    expect(html).not.toContain("Renew membership");
    expect(html).not.toContain("Cancel Subscription");
  });
});
