import { describe, expect, it } from "vitest";
import { logoutUser, resetAuth } from "@/features/auth";
import reducer, { setProfileField } from "./profileSlice";
import { fetchAdminProfile } from "./profileThunks";

const init = () => reducer(undefined, { type: "@@init" });
const user = (firstName, lastName = "") => ({
  id: "u1",
  email: "root@lab.test",
  profile: { firstName, lastName },
});

describe("adminProfile refresh", () => {
  it("fills the form on the first load", () => {
    const state = reducer(init(), fetchAdminProfile.fulfilled(user("Root", "Admin"), "r1"));
    expect(state.form.name).toBe("Root Admin");
    expect(state.user.email).toBe("root@lab.test");
  });

  it("keeps a name typed but not saved when the profile is refreshed on a later visit", () => {
    let state = reducer(init(), fetchAdminProfile.fulfilled(user("Root", "Admin"), "r1"));
    state = reducer(state, setProfileField({ key: "name", value: "Typing…" }));
    state = reducer(state, fetchAdminProfile.fulfilled(user("Root", "Admin"), "r2"));
    expect(state.form.name).toBe("Typing…");
  });

  it("takes the server's name when nothing was typed", () => {
    let state = reducer(init(), fetchAdminProfile.fulfilled(user("Root", "Admin"), "r1"));
    state = reducer(state, fetchAdminProfile.fulfilled(user("Renamed", "Elsewhere"), "r2"));
    expect(state.form.name).toBe("Renamed Elsewhere");
  });

  it("does not show a loading state again once a profile is stored", () => {
    let state = reducer(init(), fetchAdminProfile.fulfilled(user("Root"), "r1"));
    state = reducer(state, fetchAdminProfile.pending("r2"));
    expect(state.loading).toBe(true);
    expect(state.user).not.toBeNull();
  });
});

describe("adminProfile on sign-out", () => {
  const signedIn = () =>
    reducer(
      reducer(init(), fetchAdminProfile.fulfilled(user("Root", "Admin"), "r1")),
      setProfileField({ key: "name", value: "Draft" }),
    );

  it.each([
    ["logout", logoutUser.fulfilled(null, "r")],
    ["a failed logout request", logoutUser.rejected(null, "r")],
    ["a reset of the auth state", resetAuth()],
  ])("forgets the profile and any draft after %s", (_, action) => {
    expect(reducer(signedIn(), action)).toEqual(init());
  });
});
