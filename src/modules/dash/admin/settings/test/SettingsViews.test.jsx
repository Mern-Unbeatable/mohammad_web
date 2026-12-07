import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import { adminSettingsReducer, SETTINGS_KEYS } from "@/features/dash/admin/settings";
import AdminSettingsView from "../pages/AdminSettingsView";

const render = (state = {}, url = "/admin/settings") => {
  const store = configureStore({
    reducer: { adminSettings: adminSettingsReducer },
    preloadedState: {
      adminSettings: { ...adminSettingsReducer(undefined, { type: "@@init" }), ...state },
    },
  });
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter initialEntries={[url]}>
        <AdminSettingsView />
      </MemoryRouter>
    </Provider>,
  );
};

const settings = {
  [SETTINGS_KEYS.subscription]: { monthly: 9, yearly: 90 },
  [SETTINGS_KEYS.sponsored]: [{ id: "d1", label: "1 day", price: 5 }],
  [SETTINGS_KEYS.marketplaceCategories]: ["Microscopy"],
  [SETTINGS_KEYS.generalCategories]: ["News"],
};
const ready = { settings, loadedRequestId: "req1" };

describe("AdminSettingsView", () => {
  it("offers the three sections as tabs and opens on the membership plans", () => {
    const html = render(ready);
    expect(html).toContain('role="tablist"');
    for (const label of ["Membership plans", "Sponsored pricing", "Categories"]) {
      expect(html).toContain(label);
    }
    expect(html).toMatch(/aria-selected="true"[^>]*>(<svg.*?<\/svg>)?Membership plans/);
    // Membership prices are read-only: no editable inputs and no Save.
    expect(html).not.toContain("<input");
    expect(html).not.toContain("Save");
    expect(html).not.toContain("Remove Microscopy");
  });

  it("falls back to the membership tab for an unknown tab", () => {
    const html = render(ready, "/admin/settings?tab=nope");
    expect(html).toMatch(/aria-selected="true"[^>]*>(<svg.*?<\/svg>)?Membership plans/);
  });

  it("shows the sponsored tiers with one Save that waits for a change", () => {
    const html = render(ready, "/admin/settings?tab=sponsored");
    expect(html).toContain("Sponsored post pricing");
    expect(html).toContain("1 day");
    expect(html).toContain('value="5"');
    expect(html.match(/Save prices/g)).toHaveLength(1);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Save prices/);
    expect(html).toContain("All changes saved");
    expect(html).not.toContain("Discard");
  });

  it("shows both category lists, each with its tags and count", () => {
    const html = render(ready, "/admin/settings?tab=categories");
    expect(html).toContain("Marketplace categories");
    expect(html).toContain("General categories");
    expect(html).toContain("Remove Microscopy");
    expect(html).toContain("Remove News");
    expect(html.match(/Save categories/g)).toHaveLength(2);
  });

  it("shows Saving… on the section being saved", () => {
    const html = render(
      { ...ready, savingKey: SETTINGS_KEYS.marketplaceCategories },
      "/admin/settings?tab=categories",
    );
    expect(html.match(/Saving…/g)).toHaveLength(1);
  });

  it("shows edits kept in the store, with their section and tab flagged as unsaved", () => {
    const state = {
      ...ready,
      drafts: {
        [SETTINGS_KEYS.marketplaceCategories]: ["Microscopy", "Draft category"],
        [SETTINGS_KEYS.sponsored]: [{ id: "d1", label: "1 day", price: "7" }],
      },
    };
    const categories = render(state, "/admin/settings?tab=categories");
    expect(categories).toContain("Remove Draft category");
    expect(categories).toContain("You have unsaved changes");
    expect(categories).toContain("(unsaved changes)");

    const sponsored = render(state, "/admin/settings?tab=sponsored");
    expect(sponsored).toContain('value="7"');
    expect(sponsored).toContain("Discard");
  });

  it("shows the plans kept in the store straight away, without a loader", () => {
    const html = render({
      ...ready,
      plans: [
        {
          code: "MEMBER_MONTHLY",
          family: "MEMBER",
          tier: "BASIC",
          interval: "MONTHLY",
          price: 19.99,
          stripePriceConfigured: true,
          enabled: true,
          billedSubscribers: 3,
        },
      ],
    });
    expect(html).toContain("€19.99");
    expect(html).toContain("On sale");
    expect(html).not.toContain('aria-busy="true"');
  });

  it("shows the page from the store while a refresh is running", () => {
    const html = render({ ...ready, loading: true }, "/admin/settings?tab=categories");
    expect(html).toContain("Remove Microscopy");
    expect(html).not.toContain('aria-busy="true"');
  });

  it("shows the retry card when the first load failed", () => {
    const html = render({ loadedRequestId: null, loading: false, error: "Server down" });
    expect(html).toContain("Server down");
    expect(html).toContain("Retry");
    expect(html).not.toContain("Membership plans");
  });

  it("keeps the header while loading", () => {
    const html = render({ loadedRequestId: null, loading: true });
    expect(html).toContain("manage the categories members choose from");
    expect(html).not.toContain('role="tablist"');
  });
});
