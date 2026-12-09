import { createSlice } from "@reduxjs/toolkit";
import { loginUser, logoutUser, registerUser } from "@/features/auth/authThunks";
import {
  fetchMySubscription,
  fetchPlans,
  fetchEntitlements,
  subscribe,
  changePlan,
  confirmCheckout,
  cancelSubscription,
  resumeSubscription,
  openBillingPortal,
} from "./subscriptionsThunks";
import { PLAN_CHANGE_STATUS, toSubscriptionModel } from "./subscriptionsMappers";

const initialState = {
  subscription: null,
  /** True after `/subscriptions/me` has settled (success or failure). */
  subscriptionReady: false,
  plans: null,
  loading: false,
  plansLoading: false,
  saving: false,
  error: null,
  /** `{ message, code, status, accessEndsAt }` from the last refused checkout. */
  checkoutError: null,
  /** `{ message, code, status }` from the last refused plan change. */
  planChangeError: null,
  /** Last plan-change outcome: `{ planCode, status, proration, invoiceUrl }`. */
  planChange: null,
  /** `{ message, code, status }` from the last refused cancellation. */
  cancelError: null,
  /** Backend-confirmed state after the last cancellation: `{ status, isActive, cancelAtPeriodEnd, accessEndsAt, planCode }`. */
  cancellation: null,
  /** `{ message, code, status }` from the last refused resume. */
  resumeError: null,
  /** Backend-confirmed state after the last resume: `{ status, isActive, cancelAtPeriodEnd, accessEndsAt, planCode }`. */
  resumption: null,
  /** True while a billing-portal session is being created (also sets `saving`). The session URL is never stored. */
  portalLoading: false,
  /** `{ message, code, status }` from the last refused billing-portal request. */
  portalError: null,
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
      state.checkoutError = null;
      state.planChangeError = null;
      state.cancelError = null;
      state.resumeError = null;
      state.portalError = null;
    },
    clearPlanChange: (state) => {
      state.planChange = null;
    },
    clearCancellation: (state) => {
      state.cancellation = null;
    },
    clearResumption: (state) => {
      state.resumption = null;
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
        state.subscriptionReady = true;
        state.subscription = toSubscriptionModel(action.payload) || action.payload;
        markStaleIfAccessChanged(state, state.subscription);
      })
      .addCase(fetchMySubscription.rejected, (state, action) => {
        state.loading = false;
        state.subscriptionReady = true;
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
        state.checkoutError = null;
        state.portalError = null;
      })
      // The returned subscription is still the pre-payment one (checkout
      // pending); entitlements are untouched until payment is confirmed.
      .addCase(subscribe.fulfilled, (state, action) => {
        state.saving = false;
        state.subscription = action.payload?.subscription || state.subscription;
      })
      .addCase(subscribe.rejected, (state, action) => {
        state.saving = false;
        state.checkoutError = action.payload || {
          message: "Checkout could not be started. Please try again.",
          code: null,
          status: null,
          accessEndsAt: null,
        };
      })
      .addCase(changePlan.pending, (state) => {
        state.saving = true;
        state.planChangeError = null;
        state.portalError = null;
        state.planChange = null;
      })
      // A payment-pending change leaves the current plan (and access) as it is;
      // only an applied change or resume can alter what the account may use.
      .addCase(changePlan.fulfilled, (state, action) => {
        const { subscription, change } = action.payload;
        state.saving = false;
        state.subscription = subscription || state.subscription;
        state.planChange = { planCode: action.meta.arg, ...change };
        if (change.status !== PLAN_CHANGE_STATUS.PAYMENT_REQUIRED) {
          state.entitlementsStale = true;
        }
      })
      .addCase(changePlan.rejected, (state, action) => {
        state.saving = false;
        state.planChangeError = action.payload || {
          message: "Your plan could not be changed. Please try again.",
          code: null,
          status: null,
        };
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
        state.cancelError = null;
        state.portalError = null;
        state.cancellation = null;
        state.resumption = null;
      })
      // Access is not revoked here: the confirmed subscription is stored and the
      // entitlements are reloaded from the backend.
      .addCase(cancelSubscription.fulfilled, (state, action) => {
        const confirmed = action.payload || null;
        state.saving = false;
        state.subscription = confirmed || state.subscription;
        state.cancellation = confirmed
          ? {
              status: String(confirmed.status || "").toUpperCase(),
              isActive: Boolean(confirmed.isActive),
              cancelAtPeriodEnd: Boolean(confirmed.cancelAtPeriodEnd),
              accessEndsAt: confirmed.accessEndsAt || null,
              planCode: confirmed.planCode || null,
            }
          : null;
        state.entitlementsStale = true;
      })
      .addCase(cancelSubscription.rejected, (state, action) => {
        state.saving = false;
        state.cancelError = action.payload || {
          message: "Your subscription could not be cancelled. Please try again.",
          code: null,
          status: null,
        };
      })
      .addCase(resumeSubscription.pending, (state) => {
        state.saving = true;
        state.resumeError = null;
        state.portalError = null;
        state.resumption = null;
        state.cancellation = null;
      })
      // Only the backend-confirmed subscription is stored; access is decided by
      // the entitlements reload that follows.
      .addCase(resumeSubscription.fulfilled, (state, action) => {
        const confirmed = action.payload || null;
        state.saving = false;
        state.subscription = confirmed || state.subscription;
        state.resumption = confirmed
          ? {
              status: String(confirmed.status || "").toUpperCase(),
              isActive: Boolean(confirmed.isActive),
              cancelAtPeriodEnd: Boolean(confirmed.cancelAtPeriodEnd),
              accessEndsAt: confirmed.accessEndsAt || null,
              planCode: confirmed.planCode || null,
            }
          : null;
        state.entitlementsStale = true;
      })
      .addCase(resumeSubscription.rejected, (state, action) => {
        state.saving = false;
        state.resumeError = action.payload || {
          message: "Your subscription could not be resumed. Please try again.",
          code: null,
          status: null,
        };
      })
      // Opening the portal changes nothing about the subscription or access, and
      // the session URL is handed to the caller only (never stored).
      .addCase(openBillingPortal.pending, (state) => {
        state.saving = true;
        state.portalLoading = true;
        state.portalError = null;
      })
      .addCase(openBillingPortal.fulfilled, (state) => {
        state.saving = false;
        state.portalLoading = false;
      })
      .addCase(openBillingPortal.rejected, (state, action) => {
        state.saving = false;
        state.portalLoading = false;
        state.portalError = action.payload || {
          message: "The billing portal could not be opened. Please try again.",
          code: null,
          status: null,
        };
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
  clearPlanChange,
  clearCancellation,
  clearResumption,
  invalidateEntitlements,
  entitlementDenied,
} = subscriptionsSlice.actions;
export default subscriptionsSlice.reducer;
