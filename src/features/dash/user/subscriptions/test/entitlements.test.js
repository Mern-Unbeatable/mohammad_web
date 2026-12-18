import { afterEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('../subscriptionsApi', () => ({
  getEntitlements: vi.fn(),
  getMySubscription: vi.fn(),
  getPlans: vi.fn(),
  subscribe: vi.fn(),
  confirmCheckout: vi.fn(),
  cancelSubscription: vi.fn(),
}));

import * as subscriptionsApi from '../subscriptionsApi';
import reducer, { entitlementDenied, invalidateEntitlements } from '../subscriptionsSlice';
import {
  cancelSubscription,
  confirmCheckout,
  fetchEntitlements,
  fetchMySubscription,
} from '../subscriptionsThunks';
import { toCatalogue, toEntitlementsModel, toSubscriptionModel } from '../subscriptionsMappers';
import { ACCESS_STATUS, resolveFeatureAccess } from '../entitlementAccess';
import {
  getDeniedFeature,
  getSubscriptionErrorCode,
  isFeatureDenial,
  toSubscriptionError,
} from '../subscriptionErrors';
import { ENTITLEMENTS_TTL_MS, FEATURES } from '../entitlementCatalog';
import { logoutUser, loginUser } from '@/features/auth/authThunks';
import { ENTITLEMENT_PAYLOADS, featureDenialError } from './fixtures';

const init = () => reducer(undefined, { type: '@@init' });
const loaded = (payload) =>
  reducer(init(), fetchEntitlements.fulfilled(toEntitlementsModel(payload), 'r1', undefined));

const makeStore = (userSubscriptions = init()) =>
  configureStore({
    reducer: { userSubscriptions: reducer },
    preloadedState: { userSubscriptions },
  });

afterEach(() => vi.clearAllMocks());

describe('toEntitlementsModel', () => {
  it('keys backend decisions by feature and normalizes the subscription', () => {
    const model = toEntitlementsModel(ENTITLEMENT_PAYLOADS.pastDue);
    expect(model.subscription).toMatchObject({ status: 'PAST_DUE', isActive: false, planCode: 'MEMBER_MONTHLY' });
    expect(model.features[FEATURES.FEED_READ]).toEqual({
      key: 'feed.read',
      label: 'feed.read',
      allowed: true,
      source: 'COMMUNITY_BASE',
      code: null,
    });
    expect(model.features[FEATURES.MARKETPLACE_BROWSE]).toEqual({
      key: 'marketplace.browse',
      label: 'marketplace.browse',
      allowed: false,
      source: null,
      code: 'SUBSCRIPTION_REQUIRED',
    });
  });

  it('keeps the allow source and handles an account without a subscription', () => {
    expect(toEntitlementsModel(ENTITLEMENT_PAYLOADS.trial).features['search.global']).toMatchObject({
      allowed: true,
      source: 'TRIAL',
      code: null,
    });
    expect(toEntitlementsModel(ENTITLEMENT_PAYLOADS.noSubscription).subscription).toBeNull();
    expect(toEntitlementsModel(null)).toBeNull();
  });
});

describe('toCatalogue', () => {
  it('maps the backend catalogue without inventing plans', () => {
    const catalogue = toCatalogue({
      catalogue: [
        { code: 'MEMBER_MONTHLY', id: 'monthly', family: 'MEMBER', tier: 'BASIC', label: 'Monthly', price: 19.99, currency: 'EUR', available: true },
        { code: 'MEMBER_PREMIUM_MONTHLY', tier: 'PREMIUM', price: 39.99, available: false },
      ],
    });
    expect(catalogue).toHaveLength(2);
    expect(catalogue[1]).toMatchObject({ code: 'MEMBER_PREMIUM_MONTHLY', price: 39.99, available: false });
  });

  it('returns an empty list for an older payload without a catalogue', () => {
    expect(toCatalogue({ plans: [] })).toEqual([]);
  });
});

describe('subscription error helpers', () => {
  it('reads the billing code from details, not the generic HTTP code', () => {
    const err = featureDenialError('marketplace.sell');
    expect(getSubscriptionErrorCode(err)).toBe('SUBSCRIPTION_REQUIRED');
    expect(getDeniedFeature(err)).toBe('marketplace.sell');
    expect(isFeatureDenial(err)).toBe(true);
  });

  it('recognizes 409 billing codes', () => {
    const err = { status: 409, code: 'CONFLICT', message: 'x', details: { code: 'PLAN_CHANGE_REQUIRED' } };
    expect(getSubscriptionErrorCode(err)).toBe('PLAN_CHANGE_REQUIRED');
    expect(isFeatureDenial(err)).toBe(false);
  });

  it('does not treat other 403s as subscription denials', () => {
    expect(isFeatureDenial({ status: 403, code: 'FORBIDDEN', details: null })).toBe(false);
  });

  it('keeps message, code and status for thunks', () => {
    expect(toSubscriptionError(featureDenialError('feed.read'), 'fallback')).toEqual({
      message: 'An active subscription is required to access this feature',
      code: 'SUBSCRIPTION_REQUIRED',
      status: 403,
    });
  });
});

describe('resolveFeatureAccess', () => {
  const access = (payload, feature = FEATURES.FEED_READ) =>
    resolveFeatureAccess({ entitlements: toEntitlementsModel(payload) }, feature);

  it.each([
    ['trial', ENTITLEMENT_PAYLOADS.trial],
    ['paid', ENTITLEMENT_PAYLOADS.paid],
    ['supplier (existing bypass)', ENTITLEMENT_PAYLOADS.supplier],
    ['admin', ENTITLEMENT_PAYLOADS.admin],
  ])('allows a %s account', (_label, payload) => {
    expect(access(payload)).toMatchObject({ status: ACCESS_STATUS.ALLOWED, allowed: true });
  });

  it.each([
    ['expired trial', ENTITLEMENT_PAYLOADS.expiredTrial],
    ['expired plan', ENTITLEMENT_PAYLOADS.expiredPaid],
    ['past-due plan', ENTITLEMENT_PAYLOADS.pastDue],
    ['account without subscription', ENTITLEMENT_PAYLOADS.noSubscription],
  ])('keeps community features for an %s', (_label, payload) => {
    expect(access(payload, FEATURES.FEED_READ)).toMatchObject({
      status: ACCESS_STATUS.ALLOWED,
      allowed: true,
      source: 'COMMUNITY_BASE',
    });
    expect(access(payload, FEATURES.MESSAGING_USE).allowed).toBe(true);
    expect(access(payload, FEATURES.CONTACTS_MANAGE).allowed).toBe(true);
  });

  it.each([
    ['expired trial', ENTITLEMENT_PAYLOADS.expiredTrial],
    ['expired plan', ENTITLEMENT_PAYLOADS.expiredPaid],
    ['past-due plan', ENTITLEMENT_PAYLOADS.pastDue],
    ['account without subscription', ENTITLEMENT_PAYLOADS.noSubscription],
  ])('denies paid features for an %s with SUBSCRIPTION_REQUIRED', (_label, payload) => {
    expect(access(payload, FEATURES.MARKETPLACE_BROWSE)).toMatchObject({
      status: ACCESS_STATUS.DENIED,
      allowed: false,
      code: 'SUBSCRIPTION_REQUIRED',
    });
  });

  it('reports PLAN_UPGRADE_REQUIRED per feature', () => {
    expect(access(ENTITLEMENT_PAYLOADS.upgrade, FEATURES.MARKETPLACE_SELL).code).toBe('PLAN_UPGRADE_REQUIRED');
    expect(access(ENTITLEMENT_PAYLOADS.upgrade, FEATURES.MARKETPLACE_BROWSE).allowed).toBe(true);
  });

  it('never locks while loading, after a failed load, or for an unreported feature', () => {
    expect(resolveFeatureAccess({ entitlements: null, loading: true }, 'feed.read')).toMatchObject({
      status: ACCESS_STATUS.LOADING,
      allowed: true,
    });
    expect(resolveFeatureAccess({ entitlements: null, error: { message: 'x' } }, 'feed.read')).toMatchObject({
      status: ACCESS_STATUS.ERROR,
      allowed: true,
    });
    expect(access(ENTITLEMENT_PAYLOADS.expiredTrial, 'future.feature').allowed).toBe(true);
  });
});

describe('subscriptions slice — entitlements', () => {
  it('stores decisions and clears the stale flag on success', () => {
    const state = loaded(ENTITLEMENT_PAYLOADS.trial);
    expect(state.entitlements.features['feed.read'].allowed).toBe(true);
    expect(state.entitlementsFetchedAt).toEqual(expect.any(Number));
    expect(state.entitlementsStale).toBe(false);
  });

  it('keeps the structured error on failure', () => {
    const state = reducer(
      init(),
      fetchEntitlements.rejected(null, 'r1', undefined, { message: 'Down', code: null, status: 500 }),
    );
    expect(state.entitlementsError).toEqual({ message: 'Down', code: null, status: 500 });
    expect(state.entitlementsLoading).toBe(false);
  });

  it('marks decisions stale after checkout confirmation and cancellation', () => {
    let state = loaded(ENTITLEMENT_PAYLOADS.trial);
    state = reducer(state, confirmCheckout.fulfilled({ status: 'ACTIVE', isActive: true }, 'r2', 'cs_1'));
    expect(state.entitlementsStale).toBe(true);

    state = loaded(ENTITLEMENT_PAYLOADS.paid);
    state = reducer(state, cancelSubscription.fulfilled({ status: 'CANCELLED', isActive: true }, 'r3'));
    expect(state.entitlementsStale).toBe(true);
  });

  it('marks decisions stale only when /me reports a different access state', () => {
    let state = loaded(ENTITLEMENT_PAYLOADS.trial);
    state = reducer(state, fetchMySubscription.fulfilled({ status: 'TRIAL', isActive: true, planCode: null }, 'r4'));
    expect(state.subscriptionReady).toBe(true);
    expect(state.entitlementsStale).toBe(false);

    state = reducer(state, fetchMySubscription.fulfilled({ status: 'EXPIRED', isActive: false, planCode: null }, 'r5'));
    expect(state.entitlementsStale).toBe(true);
  });

  it('marks /subscriptions/me ready after a failed load', () => {
    let state = reducer(undefined, { type: '@@init' });
    state = reducer(
      state,
      fetchMySubscription.rejected(null, 'r-fail', undefined, 'Failed to load subscription'),
    );
    expect(state.subscriptionReady).toBe(true);
    expect(state.subscription).toBeNull();
  });

  it('does not refetch for a paid member when /me reports the same plan', () => {
    let state = loaded(ENTITLEMENT_PAYLOADS.paid);
    const me = toSubscriptionModel({ status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY' });
    state = reducer(state, fetchMySubscription.fulfilled(me, 'r8'));
    expect(state.entitlementsStale).toBe(false);
  });

  it('keeps the scheduled-cancellation flag of a past-due subscription', () => {
    const payload = { status: 'past_due', isActive: false, planCode: 'MEMBER_MONTHLY', cancelAtPeriodEnd: true };
    expect(toSubscriptionModel(payload)).toMatchObject({ status: 'PAST_DUE', isActive: false, cancelAtPeriodEnd: true });
    expect(toSubscriptionModel({ ...payload, cancelAtPeriodEnd: undefined }).cancelAtPeriodEnd).toBe(false);
  });

  it('locks a feature immediately when the backend refuses it unexpectedly', () => {
    let state = loaded(ENTITLEMENT_PAYLOADS.trial);
    state = reducer(state, entitlementDenied({ feature: 'marketplace.sell', code: 'SUBSCRIPTION_REQUIRED' }));
    expect(state.entitlements.features['marketplace.sell']).toMatchObject({ allowed: false, code: 'SUBSCRIPTION_REQUIRED' });
    expect(state.entitlements.features['feed.read'].allowed).toBe(true);
    expect(state.entitlementsStale).toBe(true);
  });

  it('can be invalidated explicitly', () => {
    expect(reducer(loaded(ENTITLEMENT_PAYLOADS.trial), invalidateEntitlements()).entitlementsStale).toBe(true);
  });

  it('resets on logout and login so access never leaks between accounts', () => {
    const state = loaded(ENTITLEMENT_PAYLOADS.paid);
    expect(reducer(state, logoutUser.fulfilled(undefined, 'r6')).entitlements).toBeNull();
    expect(reducer(state, loginUser.fulfilled({}, 'r7', {})).entitlements).toBeNull();
  });
});

describe('fetchEntitlements — request deduplication', () => {
  it('loads once and reuses fresh decisions', async () => {
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.trial);
    const store = makeStore();

    await Promise.all([store.dispatch(fetchEntitlements()), store.dispatch(fetchEntitlements())]);
    await store.dispatch(fetchEntitlements());

    expect(subscriptionsApi.getEntitlements).toHaveBeenCalledTimes(1);
    expect(store.getState().userSubscriptions.entitlements.features['feed.read'].allowed).toBe(true);
  });

  it('refetches when forced, stale or expired', async () => {
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore(loaded(ENTITLEMENT_PAYLOADS.trial));

    await store.dispatch(fetchEntitlements({ force: true }));
    store.dispatch(invalidateEntitlements());
    await store.dispatch(fetchEntitlements());
    expect(subscriptionsApi.getEntitlements).toHaveBeenCalledTimes(2);

    const old = { ...store.getState().userSubscriptions, entitlementsFetchedAt: Date.now() - ENTITLEMENTS_TTL_MS - 1 };
    const expiredStore = makeStore(old);
    await expiredStore.dispatch(fetchEntitlements());
    expect(subscriptionsApi.getEntitlements).toHaveBeenCalledTimes(3);
  });

  it('surfaces an API failure without throwing', async () => {
    subscriptionsApi.getEntitlements.mockRejectedValue({ status: 500, message: 'Server error' });
    const store = makeStore();

    await store.dispatch(fetchEntitlements());

    expect(store.getState().userSubscriptions).toMatchObject({
      entitlements: null,
      entitlementsLoading: false,
      entitlementsError: { message: 'Server error', status: 500 },
    });
  });
});
