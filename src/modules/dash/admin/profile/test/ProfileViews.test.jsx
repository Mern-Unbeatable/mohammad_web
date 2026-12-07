import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import { adminProfileReducer } from "@/features/dash/admin/profile";
import AdminProfileView from "../pages/AdminProfileView";
import AdminAccountForm from "../components/form/AdminAccountForm";

const form = {
  name: "Root Admin",
  email: "root@lab.test",
  displayName: "Root Admin",
  displayEmail: "root@lab.test",
  avatar: null,
  initials: "RA",
};

const renderView = (state = {}, url = "/admin/profile") => {
  const store = configureStore({
    reducer: { adminProfile: adminProfileReducer },
    preloadedState: {
      adminProfile: { ...adminProfileReducer(undefined, { type: "@@init" }), ...state },
    },
  });
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter initialEntries={[url]}>
        <AdminProfileView />
      </MemoryRouter>
    </Provider>,
  );
};

const SELECTED = (label) => new RegExp(`aria-selected="true"[^>]*>(<svg.*?</svg>)?${label}`);

describe("AdminProfileView", () => {
  it("opens on the Account tab with the summary and a locked email", () => {
    const html = renderView({ form });
    expect(html).toContain("My Profile");
    expect(html).toContain("Administrator");
    expect(html).toContain('role="tablist"');
    expect(html).toMatch(SELECTED("Account"));
    expect(html).toContain('value="Root Admin"');
    expect(html).toMatch(/<input[^>]*id="admin-email"[^>]*readOnly|<input[^>]*readOnly=""[^>]*id="admin-email"/);
    expect(html).toContain("can&#x27;t be changed here");
    expect(html).not.toContain("Confirm new password");
  });

  it("has Save disabled until the name changes", () => {
    const html = renderView({ form });
    expect(html).toContain("All changes saved");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Save changes/);
    expect(html).not.toContain("Discard");
  });

  it("shows the password form with its requirements on the Security tab", () => {
    const html = renderView({ form }, "/admin/profile?tab=security");
    expect(html).toMatch(SELECTED("Security"));
    expect(html).toContain("Current password");
    expect(html).toContain("Confirm new password");
    for (const rule of ["At least 8 characters", "One uppercase letter", "One number", "One symbol"]) {
      expect(html).toContain(rule);
    }
    expect(html).toContain("Update password");
    expect(html).not.toContain("Account information");
  });

  it("falls back to the Account tab for an unknown tab", () => {
    expect(renderView({ form }, "/admin/profile?tab=nope")).toMatch(SELECTED("Account"));
  });

  it("shows the skeleton instead of the form while loading", () => {
    const html = renderView({ form, loading: true });
    expect(html).not.toContain("Save changes");
    expect(html).not.toContain('role="tablist"');
  });
});

describe("AdminAccountForm", () => {
  const passwords = { current: "", next: "", confirm: "" };

  it("disables the avatar picker and hides the hint without onAvatarChange", () => {
    const html = renderToStaticMarkup(
      <AdminAccountForm profileValues={form} passwordValues={passwords} />,
    );
    expect(html).toMatch(/aria-label="Change profile photo"[^>]*disabled|disabled=""[^>]*aria-label="Change profile photo"/);
    expect(html).not.toContain("Click the photo to change it");
  });

  it("shows the uploading hint", () => {
    const html = renderToStaticMarkup(
      <AdminAccountForm
        profileValues={form}
        passwordValues={passwords}
        onAvatarChange={() => {}}
        avatarUploading
      />,
    );
    expect(html).toContain("Uploading photo…");
  });

  it("offers Save and Discard, and flags the tab, once the name has unsaved changes", () => {
    const html = renderToStaticMarkup(
      <AdminAccountForm
        profileValues={{ ...form, name: "New Name" }}
        passwordValues={passwords}
        profileDirty
      />,
    );
    expect(html).toContain("You have unsaved changes");
    expect(html).toContain("Discard");
    expect(html).toContain("(unsaved changes)");
    expect(html).not.toMatch(/<button[^>]*disabled=""[^>]*>Save changes/);
  });

  it("blocks saving a blank name", () => {
    const html = renderToStaticMarkup(
      <AdminAccountForm profileValues={{ ...form, name: "  " }} passwordValues={passwords} profileDirty />,
    );
    expect(html).toContain("Name is required");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Save changes/);
  });

  it("ticks off the requirements the new password meets and flags a mismatch", () => {
    const html = renderToStaticMarkup(
      <AdminAccountForm
        profileValues={form}
        passwordValues={{ current: "x", next: "Abcdefg1", confirm: "nope" }}
        tab="security"
        passwordChecks={[
          { id: "a", label: "At least 8 characters", met: true },
          { id: "b", label: "One symbol", met: false },
        ]}
        passwordMismatch
      />,
    );
    expect(html).toMatch(/data-met="true"[^>]*>.*At least 8 characters/);
    expect(html).toMatch(/data-met="false"[^>]*>.*One symbol/);
    expect(html).toContain("Passwords do not match");
  });
});
