import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import { adminAdsReducer } from "@/features/dash/admin/advertisements";
import AdminAdvertisementView from "../pages/AdminAdvertisementView";
import AdminAdvertisementDetailView from "../pages/AdminAdvertisementDetailView";
import ReviewActions from "../components/detail/ReviewActions";

const render = (element, { path = "/admin/advertisement", route = path, state = {} } = {}) => {
  const store = configureStore({
    reducer: { adminAds: adminAdsReducer },
    preloadedState: {
      adminAds: { ...adminAdsReducer(undefined, { type: "@@init" }), ...state },
    },
  });
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={element} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

const apiAd = {
  id: "ad1",
  title: "New HPLC column",
  status: "ACTIVE",
  category: "PRODUCT",
  description: "Sharper peaks.",
};

describe("AdminAdvertisementView", () => {
  const summary = { total: 12, active: 7, pending: 3, expired: 2 };

  it("shows skeletons instead of zero counts until the first list has loaded", () => {
    const html = render(<AdminAdvertisementView />, { state: { adsLoading: true } });
    expect(html).toContain('aria-busy="true"');
    // "Active" / "Pending" / "Expired" also appear in the table's status filter, so use the unique label and the zeros.
    expect(html).not.toContain("Total ads");
    expect(html).not.toMatch(/text-\[22px\][^>]*>0</);
    expect(html.match(/animate-pulse/g)?.length).toBeGreaterThanOrEqual(4 * 3);
  });

  it("shows the counts once loaded, and keeps them while a filter or page reloads", () => {
    const state = { ads: [apiAd], adsMeta: { page: 1, total: 1, summary }, adsLoaded: true };
    for (const adsLoading of [false, true]) {
      const html = render(<AdminAdvertisementView />, { state: { ...state, adsLoading } });
      expect(html).toContain("Total ads");
      expect(html).toContain(">12<");
      expect(html).toContain(">7<");
    }
  });

  it("falls back to the cards, not an endless skeleton, when the first load failed", () => {
    const html = render(<AdminAdvertisementView />, { state: { error: "Server down" } });
    expect(html).toContain("Total ads");
    expect(html).toContain("Server down");
  });

  it("lists the User column before the Advertisement column", () => {
    const html = render(<AdminAdvertisementView />, {
      state: { ads: [apiAd], adsMeta: { page: 1, total: 1 }, adsLoading: false },
    });
    const headers = [...html.matchAll(/<th[^>]*>(.*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
    expect(headers.indexOf("User")).toBeGreaterThan(-1);
    expect(headers.indexOf("User")).toBeLessThan(headers.indexOf("Advertisement"));
  });

  it("links the supplier to their user page, or shows plain text when the id is unknown", () => {
    const linked = render(<AdminAdvertisementView />, {
      state: {
        ads: [{ ...apiAd, supplier: { id: "sup1", firstName: "Ana", lastName: "Lee" } }],
        adsMeta: { page: 1, total: 1 },
        adsLoading: false,
      },
    });
    expect(linked).toContain('href="/admin/users/sup1"');
    expect(linked).toContain('aria-label="Open Ana Lee"');

    const plain = render(<AdminAdvertisementView />, {
      state: { ads: [apiAd], adsMeta: { page: 1, total: 1 }, adsLoading: false },
    });
    expect(plain).not.toContain('href="/admin/users/');
  });

  it("renders the header, search and ad rows", () => {
    const html = render(<AdminAdvertisementView />, {
      state: { ads: [apiAd], adsMeta: { page: 1, total: 1 }, adsLoading: false },
    });
    expect(html).toContain("Manage advertisement post");
    expect(html).toContain("Search advertisements...");
    expect(html).toContain("New HPLC column");
  });

  it("shows the store error above the table", () => {
    const html = render(<AdminAdvertisementView />, { state: { error: "Server down" } });
    expect(html).toContain("Server down");
  });
});

describe("AdminAdvertisementDetailView", () => {
  const renderDetail = (selectedAd) =>
    render(<AdminAdvertisementDetailView />, {
      path: "/admin/advertisement/ad1",
      route: "/admin/advertisement/:adId",
      state: { selectedAd },
    });

  it("renders the ad and the review buttons once loaded", () => {
    const html = renderDetail(apiAd);
    expect(html).toContain("New HPLC column");
    expect(html).toContain("Approve");
    expect(html).toContain("Mark expired");
    expect(html).toContain("Reject");
  });

  it("does not show another ad's details while loading", () => {
    const html = renderDetail({ ...apiAd, id: "other" });
    expect(html).not.toContain("New HPLC column");
  });
});

describe("ReviewActions", () => {
  it("disables the current status and everything while busy", () => {
    const idle = renderToStaticMarkup(<ReviewActions status="Active" busy={false} />);
    expect(idle.match(/disabled=""/g)).toHaveLength(1);
    const busy = renderToStaticMarkup(<ReviewActions status="Active" busy />);
    expect(busy.match(/disabled=""/g)).toHaveLength(3);
  });
});
