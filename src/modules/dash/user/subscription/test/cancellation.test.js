import { afterEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('@/features/dash/user/subscriptions/subscriptionsApi', () => ({
  cancelSubscription: vi.fn(),
  changePlan: vi.fn(),
  subscribe: vi.fn(),
  getMySubscription: vi.fn(),
  getPlans: vi.fn(),
  getEntitlements: vi.fn(),
  confirmCheckout: vi.fn(),
}));

vi.mock('@/features/dash/user/profile', () => ({
  fetchUserProfile: vi.fn(() => ({ type: 'test/fetchUserProfile' })),
}));

import * as subscriptionsApi from '@/features/dash/user/subscriptions/subscriptionsApi';
import { fetchUserProfile } from '@/features/dash/user/profile';
import {
  changePlan,
  fetchEntitlements,
  fetchMySubscription,
  subscribe,
  toEntitlementsModel,
  toSubscriptionModel,
  userSubscriptionsReducer,
} from '@/features/dash/user/subscriptions';
import { ENTITLEMENT_PAYLOADS } from '@/features/dash/user/subscriptions/test/fixtures';
import {
  CANCEL_FAILED_MESSAGE,
  CANCEL_OUTCOME,
  cancellationOutcome,
  resolveCancelError,
} from '../utils/cancellation';
import { BILLING_REFRESH } from '../utils/billingErrors';
import { runCancellation } from '../hooks/runCancellation';

const PERIOD_END = '2027-01-15T00:00:00.000Z';
const MONTHLY = { status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY', cancelAtPeriodEnd: false, accessEndsAt: PERIOD_END };
const YEARLY = { ...MONTHLY, plan: 'YEARLY', planCode: 'MEMBER_YEARLY', accessEndsAt: '2027-11-30T00:00:00.000Z' };
const scheduled = (sub) => ({ ...sub, status: 'CANCELLED', cancelAtPeriodEnd: true, isActive: true });
const TRIAL = { status: 'TRIAL', isActive: true, plan: 'FREE', planCode: null, cancelAtPeriodEnd: false };
const PAST_DUE = { ...MONTHLY, status: 'PAST_DUE', isActive: false };

const makeStore = (subscription = MONTHLY) => {
  let state = userSubscriptionsReducer(undefined, { type: '@@init' });
  state = userSubscriptionsReducer(
    state,
    fetchEntitlements.fulfilled(toEntitlementsModel(ENTITLEMENT_PAYLOADS.paid), 'r', undefined),
  );
  return configureStore({
    reducer: { userSubscriptions: userSubscriptionsReducer },
    preloadedState: { userSubscriptions: { ...state, subscription } },
  });
};

const subs = (store) => store.getState().userSubscriptions;
const cancel = (store) => runCancellation({ dispatch: store.dispatch });

afterEach(() => vi.clearAllMocks());

describe('cancellationOutcome', () => {
  it('reports a cancellation at period end with the paid-through date', () => {
    expect(cancellationOutcome(scheduled(MONTHLY))).toEqual({
      kind: CANCEL_OUTCOME.SCHEDULED,
      effectiveDate: '15 Jan 2027',
      tone: 'success',
      message: "Subscription cancelled. You keep full access until 15 Jan 2027 and won't be charged again.",
    });
    expect(cancellationOutcome(scheduled(YEARLY)).effectiveDate).toBe('30 Nov 2027');
  });

  it('falls back to the billing period when no date is returned', () => {
    expect(cancellationOutcome({ ...scheduled(MONTHLY), accessEndsAt: null }).message).toContain(
      'until the end of your billing period',
    );
  });

  it('reports an immediate end only when the backend says access ended', () => {
    const endedTrial = { ...TRIAL, status: 'EXPIRED', isActive: false, accessEndsAt: '2026-12-06T06:00:00.000Z' };
    expect(cancellationOutcome(endedTrial)).toMatchObject({
      kind: CANCEL_OUTCOME.ENDED,
      message: 'Your free year has ended.',
    });
    expect(cancellationOutcome({ ...MONTHLY, status: 'EXPIRED', isActive: false }).message).toBe(
      'Your subscription has ended.',
    );
  });

  it('keeps past-due access paused', () => {
    expect(cancellationOutcome(PAST_DUE)).toMatchObject({ kind: CANCEL_OUTCOME.PAST_DUE, tone: 'warning' });
  });

  it('does not claim more than the backend confirmed', () => {
    expect(cancellationOutcome(MONTHLY).kind).toBe(CANCEL_OUTCOME.REQUESTED);
    expect(cancellationOutcome(null)).toBeNull();
  });
});

describe('resolveCancelError', () => {
  it('shows the backend message and reloads the subscription for 400/404 without a code', () => {
    expect(resolveCancelError({ status: 400, code: null, message: 'There is no active subscription to cancel' })).toEqual({
      message: 'There is no active subscription to cancel',
      refresh: BILLING_REFRESH.SUBSCRIPTION,
    });
    expect(resolveCancelError({ status: 404, code: null, message: 'Subscription not found' }).refresh).toBe(
      BILLING_REFRESH.SUBSCRIPTION,
    );
  });

  it('uses shared billing guidance for coded errors', () => {
    expect(resolveCancelError({ status: 409, code: 'SUBSCRIPTION_OUT_OF_SYNC', message: 'x' })).toEqual({
      message: 'Your billing records need attention before this can be done. Please contact support.',
      refresh: null,
    });
  });

  it('falls back for network and unknown failures', () => {
    expect(resolveCancelError({ status: 0, code: null, message: 'Network error' })).toEqual({
      message: 'Network error',
      refresh: null,
    });
    expect(resolveCancelError(null).message).toBe(CANCEL_FAILED_MESSAGE);
  });
});

describe('runCancellation', () => {
  it.each([
    ['monthly', MONTHLY, '15 Jan 2027'],
    ['yearly', YEARLY, '30 Nov 2027'],
  ])('cancels an active %s plan at period end and reloads from the backend', async (_label, sub, date) => {
    subscriptionsApi.cancelSubscription.mockResolvedValue(scheduled(sub));
    subscriptionsApi.getMySubscription.mockResolvedValue(scheduled(sub));
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore(sub);

    const pending = cancel(store);
    expect(subs(store).saving).toBe(true);
    const result = await pending;

    expect(subscriptionsApi.cancelSubscription).toHaveBeenCalledWith();
    expect(result).toMatchObject({ status: 'done', outcome: { kind: CANCEL_OUTCOME.SCHEDULED, effectiveDate: date } });
    expect(subs(store)).toMatchObject({
      saving: false,
      subscription: { status: 'CANCELLED', cancelAtPeriodEnd: true },
      cancellation: { cancelAtPeriodEnd: true, isActive: true, accessEndsAt: sub.accessEndsAt },
      cancelError: null,
    });
    expect(subscriptionsApi.getMySubscription).toHaveBeenCalledTimes(1);
    expect(subscriptionsApi.getEntitlements).toHaveBeenCalledTimes(1);
    expect(fetchUserProfile).toHaveBeenCalledTimes(1);
  });

  it('keeps access until the backend says otherwise', async () => {
    let resolve;
    subscriptionsApi.cancelSubscription.mockReturnValue(new Promise((r) => (resolve = r)));
    subscriptionsApi.getMySubscription.mockResolvedValue(scheduled(MONTHLY));
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore();
    const entitlementsBefore = subs(store).entitlements;

    const pending = cancel(store);
    expect(subs(store).entitlements).toBe(entitlementsBefore);
    resolve(scheduled(MONTHLY));
    await pending;

    await vi.waitFor(() => expect(subs(store).entitlementsLoading).toBe(false));
    expect(subs(store).entitlements.features['feed.read'].allowed).toBe(true);
  });

  it('reports an immediate trial end from the backend response', async () => {
    const ended = { ...TRIAL, status: 'EXPIRED', isActive: false };
    subscriptionsApi.cancelSubscription.mockResolvedValue(ended);
    subscriptionsApi.getMySubscription.mockResolvedValue(ended);
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.expiredTrial);
    const store = makeStore(TRIAL);

    const result = await cancel(store);

    expect(result.outcome.kind).toBe(CANCEL_OUTCOME.ENDED);
    await vi.waitFor(() => expect(subs(store).entitlements.features['feed.read'].allowed).toBe(false));
  });

  describe('past due', () => {
    const PAST_DUE_SCHEDULED = { ...PAST_DUE, cancelAtPeriodEnd: true };

    const confirmPastDue = () => {
      subscriptionsApi.cancelSubscription.mockResolvedValue(PAST_DUE_SCHEDULED);
      subscriptionsApi.getMySubscription.mockResolvedValue(PAST_DUE_SCHEDULED);
      subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.pastDue);
    };

    it('cancels a past-due plan and keeps the backend scheduling flag', async () => {
      confirmPastDue();
      const store = makeStore(PAST_DUE);

      const result = await cancel(store);

      expect(subscriptionsApi.cancelSubscription).toHaveBeenCalledTimes(1);
      expect(result.outcome.kind).toBe(CANCEL_OUTCOME.PAST_DUE);
      expect(subs(store).subscription).toMatchObject({ status: 'PAST_DUE', cancelAtPeriodEnd: true });
      await vi.waitFor(() => expect(subs(store).loading).toBe(false));
      expect(subs(store).subscription.cancelAtPeriodEnd).toBe(true);
      expect(subs(store).entitlements.features['feed.read'].allowed).toBe(false);
    });

    it('does not cancel again in the same visit', async () => {
      confirmPastDue();
      const store = makeStore(PAST_DUE);
      await cancel(store);

      await expect(cancel(store)).resolves.toEqual({ status: 'skipped' });
      expect(subscriptionsApi.cancelSubscription).toHaveBeenCalledTimes(1);
    });

    it('does not cancel again after a reload', async () => {
      subscriptionsApi.getMySubscription.mockResolvedValue(PAST_DUE_SCHEDULED);
      const store = makeStore(null);
      await store.dispatch(fetchMySubscription());

      await expect(cancel(store)).resolves.toEqual({ status: 'skipped' });
      expect(subscriptionsApi.cancelSubscription).not.toHaveBeenCalled();
    });

    it('does not treat PAST_DUE alone as scheduled', async () => {
      confirmPastDue();
      const store = makeStore(PAST_DUE);
      expect(toSubscriptionModel(subs(store).subscription).cancelAtPeriodEnd).toBe(false);

      await expect(cancel(store)).resolves.toMatchObject({ status: 'done' });
      expect(subscriptionsApi.cancelSubscription).toHaveBeenCalledTimes(1);
    });
  });

  it('does not send another request when a cancellation is already scheduled', async () => {
    const store = makeStore(scheduled(MONTHLY));

    await expect(cancel(store)).resolves.toEqual({ status: 'skipped' });
    expect(subscriptionsApi.cancelSubscription).not.toHaveBeenCalled();
  });

  it('sends a single request for repeated confirmations', async () => {
    subscriptionsApi.cancelSubscription.mockResolvedValue(scheduled(MONTHLY));
    subscriptionsApi.getMySubscription.mockResolvedValue(scheduled(MONTHLY));
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore();

    const first = cancel(store);
    const second = cancel(store);

    await expect(second).resolves.toEqual({ status: 'skipped' });
    await expect(first).resolves.toMatchObject({ status: 'done' });
    expect(subscriptionsApi.cancelSubscription).toHaveBeenCalledTimes(1);
  });

  it('cannot run while a checkout or plan change is in flight, nor start them meanwhile', async () => {
    subscriptionsApi.changePlan.mockReturnValue(new Promise(() => {}));
    const store = makeStore();
    store.dispatch(changePlan('MEMBER_YEARLY'));

    await expect(cancel(store)).resolves.toEqual({ status: 'skipped' });
    expect(subscriptionsApi.cancelSubscription).not.toHaveBeenCalled();

    subscriptionsApi.cancelSubscription.mockReturnValue(new Promise(() => {}));
    const other = makeStore();
    void cancel(other);
    const blocked = await other.dispatch(subscribe({ planCode: 'MEMBER_YEARLY' }));
    expect(blocked.meta.condition).toBe(true);
    expect(subscriptionsApi.subscribe).not.toHaveBeenCalled();
  });

  it.each([
    [{ status: 400, code: 'BAD_REQUEST', details: null, message: 'There is no active subscription to cancel' }, true],
    [{ status: 400, code: 'BAD_REQUEST', details: null, message: 'Stripe payment is not configured' }, true],
    [{ status: 404, code: 'NOT_FOUND', details: null, message: 'Subscription not found' }, true],
    [{ status: 409, code: 'CONFLICT', details: { code: 'SUBSCRIPTION_OUT_OF_SYNC' }, message: 'x' }, false],
    [{ status: 0, code: 'NETWORK_ERROR', message: 'Network error' }, false],
  ])('keeps a refused cancellation (%o) without touching access', async (error, reloads) => {
    subscriptionsApi.cancelSubscription.mockRejectedValue(error);
    subscriptionsApi.getMySubscription.mockResolvedValue(MONTHLY);
    const store = makeStore();
    const entitlementsBefore = subs(store).entitlements;

    const result = await cancel(store);

    expect(result.status).toBe('failed');
    expect(result.message).toBe(resolveCancelError(subs(store).cancelError).message);
    expect(subscriptionsApi.getMySubscription).toHaveBeenCalledTimes(reloads ? 1 : 0);
    expect(subscriptionsApi.getEntitlements).not.toHaveBeenCalled();
    expect(fetchUserProfile).not.toHaveBeenCalled();
    const state = subs(store);
    expect(state.saving).toBe(false);
    expect(state.cancellation).toBeNull();
    expect(state.subscription).toBe(MONTHLY);
    expect(state.entitlements).toBe(entitlementsBefore);
    expect(state.entitlementsStale).toBe(false);
    expect(state.error).toBeNull();
  });
});
