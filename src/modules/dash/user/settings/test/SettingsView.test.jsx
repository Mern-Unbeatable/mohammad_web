import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import { userProfileReducer } from "@/features/dash/user/profile";
import { userSubscriptionsReducer } from "@/features/dash/user/subscriptions";
import SettingsView from "../pages/SettingsView";

const API_USER = {
  id: "u1",
  email: "ana@example.com",
  profile: { firstName: "Ana", lastName: "Lee", company: "Lab Co", phone: "+32 400 00 00 00", title: "Chemist" },
};

const ACTIVE = { status: "ACTIVE", isActive: true, plan: "MONTHLY", planCode: "MEMBER_MONTHLY", amount: 19.99 };

const render = (url = "/settings", { user = API_USER, subscription = ACTIVE, loading = false } = {}) => {
  const initialProfile = userProfileReducer(undefined, { type: "init" });
  const store = configureStore({
    reducer: { userProfile: userProfileReducer, userSubscriptions: userSubscriptionsReducer },
    preloadedState: {
      userProfile: {
        ...initialProfile,
        loading,
        user: user ? { ...user, subscription } : null,
      },
    },
  });
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter initialEntries={[url]}>
        <SettingsView />
      </MemoryRouter>
    </Provider>,
  );
};

describe("SettingsView", () => {
  it("opens on the Account tab with the member's details and a link to edit them", () => {
    const html = render();
    expect(html).toContain("Settings");
    expect(html).toContain('role="tablist"');
    for (const label of ["Account", "Security", "Subscription"]) expect(html).toContain(`>${label}</button>`);
    expect(html).toMatch(/aria-selected="true"[^>]*>(<svg.*?<\/svg>)?Account</);
    expect(html).toContain("Ana Lee");
    expect(html).toContain("ana@example.com");
    expect(html).toContain("Lab Co");
    expect(html).toContain('href="/profile/edit"');
    expect(html).not.toContain("Change password");
  });

  it("falls back to the Account tab for an unknown tab", () => {
    expect(render("/settings?tab=nope")).toContain("Account details");
  });

  it("shows the password form with its requirements on the Security tab", () => {
    const html = render("/settings?tab=security");
    expect(html).toMatch(/aria-selected="true"[^>]*>(<svg.*?<\/svg>)?Security</);
    expect(html).toContain("Change password");
    expect(html).toContain("Current password");
    expect(html).toContain("Confirm new password");
    expect(html).toContain('autoComplete="current-password"');
    expect(html).toContain('autoComplete="new-password"');
    for (const rule of ["At least 8 characters", "One uppercase letter", "One number", "One symbol"]) {
      expect(html).toContain(rule);
    }
    expect(html).toContain("Update password");
    expect(html).not.toContain("Account details");
  });

  it("shows the subscription card with its actions laid out directly, and no settings button", () => {
    const html = render("/settings?tab=subscription");
    expect(html).toMatch(/aria-selected="true"[^>]*>(<svg.*?<\/svg>)?Subscription</);
    expect(html).toContain("Subscription Details");
    expect(html).not.toContain("Open subscription settings");
    expect(html).not.toContain('role="dialog"');
    for (const text of [
      "Plan actions",
      "Change plan",
      "Cancel subscription",
      "Cancel Subscription",
      "Payment method",
      "Billing history",
    ]) {
      expect(html).toContain(text);
    }
    expect(html).not.toContain("No active plan");
  });

  it("offers resume instead of cancel when a cancellation is scheduled", () => {
    const html = render("/settings?tab=subscription", {
      subscription: { ...ACTIVE, status: "CANCELLED", cancelAtPeriodEnd: true, paymentMethod: "Stripe" },
    });
    expect(html).toContain("Resume subscription");
    expect(html).not.toContain("Cancel Subscription");
  });

  it("shows a cover between the tabs and the card, coloured by the current tier", () => {
    const cases = [
      [{ ...ACTIVE, planCode: "MEMBER_MONTHLY" }, "#0876c4", "Lab Unity Basic"],
      [{ ...ACTIVE, planCode: "MEMBER_STANDARD_YEARLY" }, "#c2185b", "Lab Unity Standard"],
      [{ ...ACTIVE, planCode: "MEMBER_PREMIUM_MONTHLY" }, "#ee7f12", "Lab Unity Premium"],
    ];
    for (const [subscription, colour, title] of cases) {
      const html = render("/settings?tab=subscription", { subscription });
      expect(html).toContain('data-testid="plan-cover"');
      expect(html).toContain(colour);
      expect(html).toContain(title);
      expect(html.indexOf('role="tablist"')).toBeLessThan(html.indexOf('data-testid="plan-cover"'));
      expect(html.indexOf('data-testid="plan-cover"')).toBeLessThan(html.indexOf("Subscription Details"));
    }
  });

  it("shows no cover on the other tabs or without a plan", () => {
    expect(render("/settings")).not.toContain("plan-cover");
    expect(render("/settings?tab=subscription", { subscription: null })).not.toContain("plan-cover");
  });

  it("offers plans to a member without a subscription", () => {
    const html = render("/settings?tab=subscription", { subscription: null });
    expect(html).toContain("No active plan");
    expect(html).toContain("View plans");
    expect(html).toContain('href="/subscription"');
    expect(html).not.toContain("Subscription Details");
  });

  it("shows loading and error states while the account is not available", () => {
    expect(render("/settings", { user: null, loading: true })).toContain("Loading settings…");
    expect(render("/settings", { user: null })).toContain("Unable to load your account.");
  });
});
