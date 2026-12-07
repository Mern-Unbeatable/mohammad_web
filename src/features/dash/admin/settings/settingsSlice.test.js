import { describe, expect, it } from "vitest";
import { logoutUser, resetAuth } from "@/features/auth";
import reducer, { discardSettingsDraft, setSettingsDraft } from "./settingsSlice";
import { fetchAdminSettings, fetchMembershipPlans, saveAdminSetting } from "./settingsThunks";

const init = () => reducer(undefined, { type: "@@init" });
const KEY = "marketplaceCategories";

describe("adminSettings drafts", () => {
  it("keeps unsaved edits per setting and drops one when discarded", () => {
    let state = reducer(init(), setSettingsDraft({ key: KEY, value: ["A", "B"] }));
    state = reducer(state, setSettingsDraft({ key: "sponsored", value: [{ id: "d1", price: "9" }] }));
    expect(state.drafts[KEY]).toEqual(["A", "B"]);

    state = reducer(state, discardSettingsDraft(KEY));
    expect(state.drafts[KEY]).toBeUndefined();
    expect(state.drafts.sponsored).toHaveLength(1);
  });

  it("keeps the drafts when the settings are refreshed in the background", () => {
    let state = reducer(init(), setSettingsDraft({ key: KEY, value: ["Mine"] }));
    state = reducer(state, fetchAdminSettings.fulfilled({ [KEY]: ["Saved"] }, "req1"));
    expect(state.settings[KEY]).toEqual(["Saved"]);
    expect(state.loadedRequestId).toBe("req1");
    expect(state.drafts[KEY]).toEqual(["Mine"]);
  });

  it("clears only the saved setting's draft and stores the saved value", () => {
    let state = reducer(init(), setSettingsDraft({ key: KEY, value: ["Mine"] }));
    state = reducer(state, setSettingsDraft({ key: "generalCategories", value: ["Other"] }));
    state = reducer(
      state,
      saveAdminSetting.fulfilled({ key: KEY, value: ["Mine"] }, "req2", { key: KEY, value: ["Mine"] }),
    );
    expect(state.settings[KEY]).toEqual(["Mine"]);
    expect(state.drafts[KEY]).toBeUndefined();
    expect(state.drafts.generalCategories).toEqual(["Other"]);
  });

  it("keeps the drafts when a save fails", () => {
    let state = reducer(init(), setSettingsDraft({ key: KEY, value: ["Mine"] }));
    state = reducer(
      state,
      saveAdminSetting.rejected(null, "req3", { key: KEY, value: ["Mine"] }, "Server down"),
    );
    expect(state.drafts[KEY]).toEqual(["Mine"]);
    expect(state.saveError).toBe("Server down");
  });
});

describe("adminSettings membership plans", () => {
  it("stores the loaded catalogue so a later visit can show it at once", () => {
    let state = reducer(init(), fetchMembershipPlans.pending("r1"));
    expect(state).toMatchObject({ plans: null, plansLoading: true });

    state = reducer(state, fetchMembershipPlans.fulfilled([{ code: "MEMBER_MONTHLY" }], "r1"));
    expect(state).toMatchObject({ plansLoading: false, plans: [{ code: "MEMBER_MONTHLY" }] });

    // A failed refresh keeps the plans that are already stored.
    state = reducer(state, fetchMembershipPlans.rejected(null, "r2", undefined, "Offline"));
    expect(state.plans).toHaveLength(1);
    expect(state.plansError).toBe("Offline");
  });
});

describe("adminSettings on sign-out", () => {
  const dirty = () => {
    let state = reducer(init(), setSettingsDraft({ key: KEY, value: ["Mine"] }));
    state = reducer(state, fetchAdminSettings.fulfilled({ [KEY]: ["Saved"] }, "req1"));
    return reducer(state, fetchMembershipPlans.fulfilled([{ code: "X" }], "r1"));
  };

  it.each([
    ["logout", logoutUser.fulfilled(null, "r")],
    ["a failed logout request", logoutUser.rejected(null, "r")],
    ["a reset of the auth state", resetAuth()],
  ])("forgets settings, plans and drafts after %s", (_, action) => {
    expect(reducer(dirty(), action)).toEqual(init());
  });
});
