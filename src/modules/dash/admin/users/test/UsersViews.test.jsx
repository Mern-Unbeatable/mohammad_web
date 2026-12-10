import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "@/features/auth";
import { adminUsersReducer } from "@/features/dash/admin/users";
import { userFeedReducer } from "@/features/dash/user/feed";
import { userSubscriptionsReducer } from "@/features/dash/user/subscriptions";
import AdminUsersView from "../pages/AdminUsersView";
import AdminUserDetailView from "../pages/AdminUserDetailView";
import AccountDetailsCard from "../components/detail/AccountDetailsCard";
import ProfileActivityTabs from "../components/detail/ProfileActivityTabs";

const render = (element, { path = "/admin/users", route = path, state = {} } = {}) => {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      adminUsers: adminUsersReducer,
      userFeed: userFeedReducer,
      userSubscriptions: userSubscriptionsReducer,
    },
    preloadedState: {
      auth: { ...authReducer(undefined, { type: "@@init" }), user: { id: "admin-1", role: "ADMIN" } },
      adminUsers: { ...adminUsersReducer(undefined, { type: "@@init" }), ...state },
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

const apiUser = {
  id: "u1",
  email: "ana@biolab.eu",
  role: "USER",
  status: "ACTIVE",
  profile: { firstName: "Ana", lastName: "Lee", company: "BioLab" },
  subscription: { plan: "MONTHLY" },
};

describe("AdminUsersView", () => {
  const summary = { total: 40, users: 31, suppliers: 9, active: 28 };

  it("shows skeletons instead of zero counts until the first list has loaded", () => {
    const html = render(<AdminUsersView />, { state: { usersLoading: true } });
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("Loading customers");
    expect(html).not.toContain("Total members");
    expect(html).not.toContain("Total Customers");
    expect(html).not.toMatch(/text-\[22px\][^>]*>0</);
    expect(html.match(/animate-pulse/g)?.length).toBeGreaterThanOrEqual(4 * 3);
  });

  it("shows the counts once loaded, and keeps them while a tab or filter reloads", () => {
    const state = {
      users: [apiUser],
      usersMeta: { total: 40, page: 1, pageSize: 10, summary },
      usersLoaded: true,
    };
    for (const usersLoading of [false, true]) {
      const html = render(<AdminUsersView />, { state: { ...state, usersLoading } });
      expect(html).toContain("Total members");
      expect(html).toContain(">40<");
      expect(html).toContain(">31<");
      expect(html).toContain("40 Total Customers");
      expect(html).not.toContain("Loading customers");
    }
  });

  it("falls back to the cards, not an endless skeleton, when the first load failed", () => {
    const html = render(<AdminUsersView />, { state: { error: "Server down" } });
    expect(html).toContain("Total members");
    expect(html).toContain("Server down");
  });

  it("renders the header, tabs, filters and rows", () => {
    const html = render(<AdminUsersView />, {
      state: { users: [apiUser], usersMeta: { total: 1, page: 1, pageSize: 10 }, usersLoading: false, usersLoaded: true },
    });
    expect(html).toContain("Users &amp; Subscriptions");
    expect(html).toContain("1 Total Customers");
    expect(html).toContain("All Users");
    expect(html).toContain("All Subscription");
    expect(html).toContain("Ana Lee");
    expect(html).toContain("BioLab");
    expect(html).toContain("Monthly");
  });

  it("offers an eye button on each row that opens the details page", () => {
    const html = render(<AdminUsersView />, {
      state: { users: [apiUser], usersMeta: { total: 1, page: 1, pageSize: 10 }, usersLoading: false, usersLoaded: true },
    });
    expect(html).toContain('aria-label="See Details"');
    expect(html).toContain("aria-haspopup");
  });

  it("links the avatar and name to the user's details page", () => {
    const html = render(<AdminUsersView />, {
      state: { users: [apiUser], usersMeta: { total: 1, page: 1, pageSize: 10 }, usersLoading: false, usersLoaded: true },
    });
    const link = html.match(/<a\b[^>]*aria-label="Open Ana Lee"[^>]*>/)?.[0];
    expect(link).toContain('href="/admin/users/u1"');
  });

  it("hides the subscription filter on the supplier tab", () => {
    const html = render(<AdminUsersView />, {
      path: "/admin/users?tab=supplier",
      route: "/admin/users",
      state: { users: [], usersLoading: false },
    });
    expect(html).not.toContain("All Subscription");
    expect(html).toContain("All Statuses");
  });

  it("shows the store error when not loading", () => {
    const html = render(<AdminUsersView />, { state: { error: "Server down", usersLoading: false } });
    expect(html).toContain("Server down");
  });
});

describe("AdminUserDetailView", () => {
  const detail = { path: "/admin/users/u1", route: "/admin/users/:userId" };

  it("shows the error card", () => {
    const html = render(<AdminUserDetailView />, { ...detail, state: { error: "User not found" } });
    expect(html).toContain("User not found");
  });

  it("renders the profile with the account card", () => {
    const html = render(<AdminUserDetailView />, {
      ...detail,
      state: { selectedUser: { ...apiUser, profileType: "LABORATORY" } },
    });
    expect(html).toContain("Account details");
    expect(html).toContain("Suspend user");
  });

  it("puts the account controls before the activity on small screens, and keeps the reference cards after it", () => {
    const html = render(<AdminUserDetailView />, {
      ...detail,
      state: { selectedUser: { ...apiUser, profileType: "LABORATORY" } },
    });
    const account = html.indexOf("Account details");
    const activity = html.indexOf('role="tablist"');
    const payments = html.indexOf("Payment history");
    expect(account).toBeGreaterThan(-1);
    expect(account).toBeLessThan(activity);
    expect(activity).toBeLessThan(payments);
  });

  it("shows a layout-matching skeleton while loading", () => {
    const html = render(<AdminUserDetailView />, { ...detail, state: { selectedUserLoading: true } });
    expect(html).toContain('aria-busy="true"');
    expect(html).not.toContain("Account details");
  });
});

describe("AccountDetailsCard", () => {
  it("offers activation for suspended users", () => {
    const html = renderToStaticMarkup(
      <AccountDetailsCard user={{ status: "SUSPENDED", role: "USER" }} updating={false} />,
    );
    expect(html).toContain("Suspended");
    expect(html).toContain("Activate user");
    expect(html).not.toContain("Suspend user");
  });

  it("highlights warnings only when there are some", () => {
    const render = (warnings) =>
      renderToStaticMarkup(
        <AccountDetailsCard user={{ status: "ACTIVE", role: "USER", warnings }} updating={false} />,
      );
    expect(render(2)).toContain("text-[#B54708]");
    expect(render(0)).not.toContain("text-[#B54708]");
  });
});

describe("ProfileActivityTabs", () => {
  const renderTabs = (path, props) =>
    renderToStaticMarkup(
      <MemoryRouter initialEntries={[path]}>
        <ProfileActivityTabs posts={<p>POSTS</p>} postsTotal={2} {...props} />
      </MemoryRouter>,
    );

  it("shows posts by default", () => {
    expect(renderTabs("/admin/users/u1", {})).toContain("POSTS");
  });

  it("shows content as cards with status, stats and a View link, plus a 'Latest n of m' note", () => {
    const html = renderTabs("/admin/users/u1?tab=ads", {
      kinds: ["advertisements"],
      content: {
        advertisements: {
          total: 5,
          items: [
            { id: "ad1", title: "New HPLC column", status: "ACTIVE", category: "PRODUCT", views: 12, clicks: 3 },
            { id: "ad2", title: "Spare pump", status: "PENDING", category: "PRODUCT", imageUrl: "/pump.png" },
          ],
        },
      },
    });
    expect(html).toContain("Advertisements");
    expect(html).toContain("Latest 2 of 5");
    expect(html).toContain("New HPLC column");
    expect(html).toContain("12 views");
    expect(html).toContain("3 clicks");
    expect(html).toContain('aria-label="View New HPLC column"');
    expect(html).toContain('src="/pump.png"');
    expect(html.match(/<li /g)).toHaveLength(2);
  });

  it("says how many there are when everything fits", () => {
    const html = renderTabs("/admin/users/u1?tab=ads", {
      kinds: ["advertisements"],
      content: { advertisements: { total: 1, items: [{ id: "ad1", title: "Only one", status: "ACTIVE" }] } },
    });
    expect(html).toContain("1 in total");
    expect(html).not.toContain("Latest");
  });

  it("shows card skeletons while the content loads", () => {
    const html = renderTabs("/admin/users/u1?tab=ads", {
      kinds: ["advertisements"],
      contentLoading: true,
    });
    expect(html.match(/aspect-\[16\/9\]/g)).toHaveLength(3);
    expect(html).not.toContain("No advertisements yet.");
  });

  it("opens the tab named in ?tab=", () => {
    const html = renderTabs("/admin/users/u1?tab=ads", {
      kinds: ["advertisements", "listings", "jobs"],
      content: { advertisements: { total: 0, items: [] } },
    });
    expect(html).not.toContain("POSTS");
    expect(html).toContain("No advertisements yet.");
  });
});
