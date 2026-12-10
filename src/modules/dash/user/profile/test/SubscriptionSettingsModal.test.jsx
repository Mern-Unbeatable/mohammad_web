import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import SubscriptionSettingsModal, {
  SETTINGS_TAB,
} from "../components/subscription/SubscriptionSettingsModal";

const actions = (overrides = {}) => ({
  renewLabel: null,
  canResume: false,
  cancelScheduled: false,
  canCancel: true,
  saving: false,
  onCancel: () => {},
  onResume: () => {},
  ...overrides,
});

const manage = (overrides = {}) => ({
  canManageBilling: true,
  opening: false,
  busy: false,
  onOpenPortal: () => {},
  ...overrides,
});

const render = (props = {}) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <SubscriptionSettingsModal
        open
        onClose={() => {}}
        actions={actions()}
        manage={manage()}
        {...props}
      />
    </MemoryRouter>,
  );

describe("SubscriptionSettingsModal", () => {
  it("renders nothing while closed", () => {
    expect(render({ open: false })).toBe("");
  });

  it("offers Billing, Actions and Manage tabs, opening on Billing", () => {
    const html = render();
    expect(html).toContain("Subscription settings");
    expect(html).toContain('role="tablist"');
    for (const label of ["Billing", "Actions", "Manage"]) expect(html).toContain(`>${label}</button>`);
    expect(html).toMatch(/role="tab"[^>]*aria-selected="true"[^>]*>Billing</);
    expect(html).not.toContain("Cancel Subscription");
    expect(html).not.toContain("Manage card");
  });

  describe("Actions tab", () => {
    const tab = (overrides) => render({ initialTab: SETTINGS_TAB.ACTIONS, actions: actions(overrides) });

    it("holds the cancel button and a link to change plan", () => {
      const html = tab();
      expect(html).toContain("Cancel Subscription");
      expect(html).toContain("Change plan");
      expect(html).toContain('href="/subscription"');
      expect(html).not.toContain("Resume subscription");
    });

    it("shows a muted, disabled cancel once cancellation is scheduled or not allowed", () => {
      expect(tab({ cancelScheduled: true, canCancel: false })).toContain("Cancellation scheduled");
      expect(tab({ canCancel: false })).toMatch(/<button[^>]*disabled=""[^>]*>Cancel Subscription/);
    });

    it("offers resume instead of cancel while a cancellation can be undone", () => {
      const html = tab({ canResume: true, cancelScheduled: true });
      expect(html).toContain("Resume subscription");
      expect(html).not.toContain("Cancel Subscription");
    });

    it("offers renewal instead of cancel for an ended membership", () => {
      const html = tab({ renewLabel: "Renew membership" });
      expect(html).toContain("Renew membership");
      expect(html).not.toContain("Cancel Subscription");
      expect(html).not.toContain("Change plan");
    });
  });

  describe("Manage tab", () => {
    const tab = (overrides) => render({ initialTab: SETTINGS_TAB.MANAGE, manage: manage(overrides) });

    it("offers the existing card and invoices through the billing portal", () => {
      const html = tab();
      expect(html).toContain("Payment method");
      expect(html).toContain("Manage card");
      expect(html).toContain("Invoices and billing details");
    });

    it("shows a busy state while the portal opens", () => {
      const html = tab({ opening: true, busy: true });
      expect(html).toContain("Opening billing portal…");
      expect(html).toContain('disabled=""');
    });

    it("explains when there is no paid subscription to manage", () => {
      const html = tab({ canManageBilling: false });
      expect(html).toContain("once you have a paid subscription");
      expect(html).not.toContain("Manage card");
    });
  });

  it("shows only billing history in the read-only view", () => {
    const html = render({ manageable: false, initialTab: SETTINGS_TAB.ACTIONS });
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain("Cancel Subscription");
    expect(html).not.toContain("Manage card");
  });
});
