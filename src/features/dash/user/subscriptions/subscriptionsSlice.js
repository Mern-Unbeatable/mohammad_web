import { createSlice } from "@reduxjs/toolkit";
import { loginUser, logoutUser, registerUser } from "@/features/auth/authThunks";
import {
  fetchMySubscription,
  fetchPlans,
  fetchEntitlements,
  subscribe,
  confirmCheckout,
  cancelSubscription,
} from "./subscriptionsThunks";

const initialState = {
  subscription: null,
  plans: null,
  loading: false,
  plansLoading: false,
  saving: false,
  error: null,
  /** Backend access decisions (`toEntitlementsModel`), or null until loaded. */
  entitlements: null,
  entitlementsLoading: false,
  /** `{ message, code, status }` from the last failed entitlements request. */
  entitlementsError: null,
  entitlementsFetchedAt: null,
  /** Set when access may have changed; the next `fetchEntitlements` bypasses the cache. */
  entitlementsStale: false,
};

/** Fields of a subscription that can change what the account may access. */
const accessSignature = (subscription) =>
  subscription
    ? [
        String(subscription.status || "").toUpperCase(),
        Boolean(subscription.isActive),
        subscription.planCode || null,
      ].join("|")
    : null;

const markStaleIfAccessChanged = (state, subscription) => {
  const known = state.entitlements?.subscription;
  if (!state.entitlements) return;
  if (!known || accessSignature(known) !== accessSignature(subscription)) {
    state.entitlementsStale = true;
  }
};

const subscriptionsSlice = createSlice({
  name: "userSubscriptions",
  initialState,
  reducers: {
    clearSubscriptionsError: (state) => {
      state.error = null;
    },
    /** Force the next entitlements read to hit the backend. */
    invalidateEntitlements: (state) => {
      state.entitlementsStale = true;
    },
    /**
     * A feature request was refused with a 403 the cached decisions did not
     * predict: lock that feature now and refresh everything from the backend.
     */
    entitlementDenied: (state, action) => {
      const { feature, code } = action.payload || {};
      if (feature && state.entitlements) {
        const current = state.entitlements.features[feature];
        state.entitlements.features[feature] = {
          key: feature,
          label: current?.label || feature,
          allowed: false,
          source: null,
          code: code || "SUBSCRIPTION_REQUIRED",
        };
      }
      state.entitlementsStale = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMySubscription.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMySubscription.fulfilled, (state, action) => {
        state.loading = false;
        state.subscription = action.payload;
        markStaleIfAccessChanged(state, action.payload);
      })
      .addCase(fetchMySubscription.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPlans.pending, (state) => {
        state.plansLoading = true;
        state.error = null;
      })
      .addCase(fetchPlans.fulfilled, (state, action) => {
        state.plansLoading = false;
        state.plans = action.payload;
      })
      .addCase(fetchPlans.rejected, (state, action) => {
        state.plansLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchEntitlements.pending, (state) => {
        state.entitlementsLoading = true;
        state.entitlementsError = null;
      })
      .addCase(fetchEntitlements.fulfilled, (state, action) => {
        state.entitlementsLoading = false;
        state.entitlements = action.payload;
        state.entitlementsFetchedAt = Date.now();
        state.entitlementsStale = false;
      })
      .addCase(fetchEntitlements.rejected, (state, action) => {
        state.entitlementsLoading = false;
        state.entitlementsError = action.payload || {
          message: "Failed to load your plan access",
          code: null,
          status: null,
        };
        state.entitlementsStale = false;
      })
      .addCase(subscribe.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(subscribe.fulfilled, (state, action) => {
        state.saving = false;
        state.subscription =
          action.payload?.subscription || action.payload || null;
      })
      .addCase(subscribe.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(confirmCheckout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(confirmCheckout.fulfilled, (state, action) => {
        state.loading = false;
        state.subscription = action.payload;
        state.entitlementsStale = true;
      })
      .addCase(confirmCheckout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(cancelSubscription.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(cancelSubscription.fulfilled, (state, action) => {
        state.saving = false;
        state.subscription = action.payload;
        state.entitlementsStale = true;
      })
      .addCase(cancelSubscription.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      // Never carry one account's plan or access into another session.
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(logoutUser.rejected, () => initialState)
      .addCase(loginUser.fulfilled, () => initialState)
      .addCase(registerUser.fulfilled, () => initialState);
  },
});

export const {
  clearSubscriptionsError,
  invalidateEntitlements,
  entitlementDenied,
} = subscriptionsSlice.actions;
export default subscriptionsSlice.reducer;
