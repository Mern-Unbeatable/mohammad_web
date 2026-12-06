import { createAsyncThunk } from "@reduxjs/toolkit";
import * as subscriptionsApi from "./subscriptionsApi";
import { toEntitlementsModel } from "./subscriptionsMappers";
import { toSubscriptionError } from "./subscriptionErrors";
import { ENTITLEMENTS_TTL_MS } from "./entitlementCatalog";

/**
 * User subscriptions async thunks — orchestration only; HTTP in subscriptionsApi.
 */

/**
 * Per-feature access for the signed-in account. Deduplicated: skipped while a
 * request is in flight, and while the last result is fresh unless `force` is
 * set or the data was marked stale (subscription change, unexpected 403).
 */
export const fetchEntitlements = createAsyncThunk(
  "userSubscriptions/fetchEntitlements",
  async (_options, { rejectWithValue }) => {
    try {
      return toEntitlementsModel(await subscriptionsApi.getEntitlements());
    } catch (err) {
      return rejectWithValue(
        toSubscriptionError(err, "Failed to load your plan access"),
      );
    }
  },
  {
    condition: ({ force = false } = {}, { getState }) => {
      const state = getState().userSubscriptions;
      if (!state || state.entitlementsLoading) return false;
      if (force || state.entitlementsStale || !state.entitlementsFetchedAt) return true;
      return Date.now() - state.entitlementsFetchedAt >= ENTITLEMENTS_TTL_MS;
    },
  },
);

export const fetchMySubscription = createAsyncThunk(
  "userSubscriptions/fetchMySubscription",
  async (_, { rejectWithValue }) => {
    try {
      return await subscriptionsApi.getMySubscription();
    } catch (err) {
      return rejectWithValue(
        subscriptionsApi.getApiErrorMessage(
          err,
          "Failed to load subscription",
        ),
      );
    }
  },
);

export const fetchPlans = createAsyncThunk(
  "userSubscriptions/fetchPlans",
  async (_, { rejectWithValue }) => {
    try {
      return await subscriptionsApi.getPlans();
    } catch (err) {
      return rejectWithValue(
        subscriptionsApi.getApiErrorMessage(err, "Failed to load plans"),
      );
    }
  },
);

/**
 * Start Stripe Checkout. `selection` is `{ planCode }` (preferred) or the
 * legacy `{ plan: "MONTHLY" | "YEARLY" }`. Grants nothing: access changes only
 * after the backend confirms payment (`confirmCheckout` / webhook). Ignored
 * while another subscription change is in flight, so repeat clicks never
 * send a second request.
 */
export const subscribe = createAsyncThunk(
  "userSubscriptions/subscribe",
  async (selection, { rejectWithValue }) => {
    try {
      return await subscriptionsApi.subscribe(selection);
    } catch (err) {
      return rejectWithValue({
        ...toSubscriptionError(err, "Checkout could not be started. Please try again."),
        accessEndsAt: err?.details?.accessEndsAt ?? null,
      });
    }
  },
  {
    condition: (_selection, { getState }) => !getState().userSubscriptions?.saving,
  },
);

/**
 * Switch the live paid subscription to another plan (`planCode`). Upgrades are
 * invoiced at once, downgrades credited to the next invoice; choosing the
 * current plan while a cancellation is scheduled resumes it. If the upgrade
 * payment needs action, the current plan stays until it is paid. Ignored while
 * another subscription change is in flight.
 */
export const changePlan = createAsyncThunk(
  "userSubscriptions/changePlan",
  async (planCode, { rejectWithValue }) => {
    try {
      return await subscriptionsApi.changePlan(planCode);
    } catch (err) {
      return rejectWithValue(
        toSubscriptionError(err, "Your plan could not be changed. Please try again."),
      );
    }
  },
  {
    condition: (_planCode, { getState }) => !getState().userSubscriptions?.saving,
  },
);

export const confirmCheckout = createAsyncThunk(
  "userSubscriptions/confirmCheckout",
  async (sessionId, { rejectWithValue }) => {
    try {
      return await subscriptionsApi.confirmCheckout(sessionId);
    } catch (err) {
      return rejectWithValue(
        subscriptionsApi.getApiErrorMessage(
          err,
          "Failed to confirm checkout",
        ),
      );
    }
  },
);

/**
 * Cancel the signed-in account's subscription (`POST /subscriptions/cancel`,
 * no body). The backend decides the effect: a Stripe-billed plan is cancelled
 * at period end, a trial without billing ends now. Resolves with the
 * backend-confirmed subscription. Skipped while another subscription change is
 * in flight, or when a cancellation is already scheduled.
 */
export const cancelSubscription = createAsyncThunk(
  "userSubscriptions/cancelSubscription",
  async (_, { rejectWithValue }) => {
    try {
      return await subscriptionsApi.cancelSubscription();
    } catch (err) {
      return rejectWithValue(
        toSubscriptionError(err, "Your subscription could not be cancelled. Please try again."),
      );
    }
  },
  {
    condition: (_arg, { getState }) => {
      const state = getState().userSubscriptions;
      return !state?.saving && !state?.subscription?.cancelAtPeriodEnd;
    },
  },
);
