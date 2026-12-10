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
    expect(html).toContain("Free for 1 Year");
    expect(html).toContain("Trial Ended");
    expect(html).toContain("Choose a plan");
    expect(html).not.toContain("Billing Cycle");
  });

  it("keeps the cancel, resume and billing-portal actions out of the card (they live in the settings dialog)", () => {
    const paid = {
      status: "ACTIVE",
      isActive: true,
      plan: "MONTHLY",
      planCode: "MEMBER_MONTHLY",
      paymentMethod: "Stripe",
      amount: 19.99,
      accessEndsAt: "2027-01-15T00:00:00.000Z",
    };
    const states = [
      paid,
      { ...paid, status: "CANCELLED", cancelAtPeriodEnd: true },
      { ...paid, status: "PAST_DUE", isActive: false },
      { status: "TRIAL", isActive: true, plan: "FREE", paymentMethod: null },
    ];
    for (const subscription of states) {
      const html = render(subscription);
      expect(html).not.toContain("Cancel Subscription");
      expect(html).not.toContain("Cancellation scheduled");
      expect(html).not.toContain("Resume subscription");
      expect(html).not.toContain("Manage billing");
      expect(html).toContain("Open subscription settings");
    }
  });

  it("still links to the membership page for an ended membership, but not in the read-only (admin) view", () => {
    const ended = { status: "EXPIRED", isActive: false, plan: "MONTHLY", planCode: "MEMBER_MONTHLY" };
    expect(render(ended)).toContain("Renew membership");
    expect(render(ended, { manageable: false })).not.toContain("Renew membership");
  });
});
