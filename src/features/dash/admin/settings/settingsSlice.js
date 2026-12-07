import { createSlice } from "@reduxjs/toolkit";
import { logoutUser, resetAuth } from "@/features/auth";
import {
  fetchAdminSettings,
  fetchMembershipPlans,
  saveAdminSetting,
} from "./settingsThunks";

const initialState = {
  settings: {},
  loading: false,
  /** requestId of the last successful load; set once the settings are available. */
  loadedRequestId: null,
  savingKey: null,
  error: null,
  saveError: null,
  /**
   * Unsaved edits by setting key (`{ [key]: value }`). Kept here, not in the page, so leaving the
   * page and coming back, or a background refresh, does not lose them. Cleared when saved or discarded.
   */
  drafts: {},
  /** Raw `GET /admin/subscriptions/plans` payload; `null` until first loaded. */
  plans: null,
  plansLoading: false,
  plansError: null,
};

const settingsSlice = createSlice({
  name: "adminSettings",
  initialState,
  reducers: {
    clearSettingsError: (state) => {
      state.error = null;
      state.saveError = null;
    },
    setSettingsDraft: (state, action) => {
      const { key, value } = action.payload || {};
      if (key) state.drafts[key] = value;
    },
    discardSettingsDraft: (state, action) => {
      delete state.drafts[action.payload];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.settings = action.payload || {};
        state.loadedRequestId = action.meta.requestId;
      })
      .addCase(fetchAdminSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(saveAdminSetting.pending, (state, action) => {
        state.savingKey = action.meta.arg?.key ?? null;
        state.saveError = null;
      })
      .addCase(saveAdminSetting.fulfilled, (state, action) => {
        state.savingKey = null;
        const { key, value } = action.payload;
        state.settings = { ...state.settings, [key]: value };
        delete state.drafts[key];
      })
      .addCase(saveAdminSetting.rejected, (state, action) => {
        state.savingKey = null;
        state.saveError = action.payload;
      })
      .addCase(fetchMembershipPlans.pending, (state) => {
        state.plansLoading = true;
        state.plansError = null;
      })
      .addCase(fetchMembershipPlans.fulfilled, (state, action) => {
        state.plansLoading = false;
        state.plans = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchMembershipPlans.rejected, (state, action) => {
        state.plansLoading = false;
        state.plansError = action.payload;
      })
      // Nothing from one admin session may show up in the next.
      .addCase(resetAuth, () => initialState)
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(logoutUser.rejected, () => initialState);
  },
});

export const { clearSettingsError, setSettingsDraft, discardSettingsDraft } = settingsSlice.actions;
export default settingsSlice.reducer;
