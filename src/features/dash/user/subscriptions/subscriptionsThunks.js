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

export const subscribe = createAsyncThunk(
  "userSubscriptions/subscribe",
  async (plan, { rejectWithValue }) => {
    try {
      return await subscriptionsApi.subscribe(plan);
    } catch (err) {
      return rejectWithValue(
        subscriptionsApi.getApiErrorMessage(err, "Failed to subscribe"),
      );
    }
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

export const cancelSubscription = createAsyncThunk(
  "userSubscriptions/cancelSubscription",
  async (_, { rejectWithValue }) => {
    try {
      return await subscriptionsApi.cancelSubscription();
    } catch (err) {
      return rejectWithValue(
        subscriptionsApi.getApiErrorMessage(
          err,
          "Failed to cancel subscription",
        ),
      );
    }
  },
);
