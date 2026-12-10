import { afterEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('@/features/dash/user/subscriptions/subscriptionsApi', () => ({
  resumeSubscription: vi.fn(),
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
  cancelSubscription,
  changePlan,
  fetchEntitlements,
  fetchMySubscription,
  subscribe,
  toEntitlementsModel,
  userSubscriptionsReducer,
} from '@/features/dash/user/subscriptions';
import { ENTITLEMENT_PAYLOADS } from '@/features/dash/user/subscriptions/test/fixtures';
import { RESUME_FAILED_MESSAGE, RESUME_OUTCOME, resolveResumeError, resumeOutcome } from '../utils/resume';
import { BILLING_REFRESH } from '../utils/billingErrors';
import { canResume } from '../utils/subscriptionStatus';
import { runResume } from '../hooks/runResume';
import { runCancellation } from '../hooks/runCancellation';

const PERIOD_END = '2027-01-15T00:00:00.000Z';
const ACTIVE = {
  status: 'ACTIVE',
  isActive: true,
  plan: 'MONTHLY',
  planCode: 'MEMBER_MONTHLY',
  paymentMethod: 'Stripe',
  cancelAtPeriodEnd: false,
  accessEndsAt: PERIOD_END,
};
const SCHEDULED = { ...ACTIVE, status: 'CANCELLED', cancelAtPeriodEnd: true };
const PAST_DUE_SCHEDULED = { ...SCHEDULED, status: 'PAST_DUE', isActive: false };

const billingError = (status, code, message = `backend: ${code}`) => ({
  status,
  code: status === 409 ? 'CONFLICT' : 'BAD_REQUEST',
  message,
  details: code ? { code } : null,
});

const makeStore = (subscription = SCHEDULED) => {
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
const resume = (store) => runResume({ dispatch: store.dispatch });

afterEach(() => vi.clearAllMocks());

describe('canResume', () => {
  it('needs a scheduled cancellation on a paid, Stripe-billed subscription that still has access', () => {
    expect(canResume(SCHEDULED)).toBe(true);
    expect(canResume({ ...SCHEDULED, paymentMethod: 'stripe' })).toBe(true);
  });

  it.each([
    ['an active subscription without a scheduled cancellation', ACTIVE],
    ['a past-due subscription (even with a cancellation scheduled)', PAST_DUE_SCHEDULED],
    ['an expired subscription', { ...ACTIVE, status: 'EXPIRED', isActive: false }],
    ['a cancelled subscription whose access ended', { ...SCHEDULED, isActive: false }],
    ['a subscription without a Stripe payment method', { ...SCHEDULED, paymentMethod: null }],
    ['a subscription billed another way', { ...SCHEDULED, paymentMethod: 'Manual' }],
    ['a trial', { status: 'TRIAL', isActive: true, plan: 'FREE', planCode: null }],
    ['an unpaid plan', { ...SCHEDULED, plan: 'FREE', planCode: null }],
    ['no subscription', null],
  ])('is false for %s', (_label, sub) => {
    expect(canResume(sub)).toBe(false);
  });
});

describe('resumeOutcome', () => {
  it('confirms a resume only when the backend shows an active, uncancelled subscription', () => {
    expect(resumeOutcome(ACTIVE)).toEqual({
      kind: RESUME_OUTCOME.RESUMED,
      effectiveDate: '15 Jan 2027',
      tone: 'success',
      message: 'Subscription resumed — the scheduled cancellation was removed. Your plan renews on 15 Jan 2027.',
    });
    expect(resumeOutcome({ ...ACTIVE, accessEndsAt: null }).message).toContain('renew automatically');
  });

  it('does not claim success when the response still shows the cancellation', () => {
    expect(resumeOutcome(SCHEDULED)).toMatchObject({ kind: RESUME_OUTCOME.UNCONFIRMED, tone: 'warning' });
    expect(resumeOutcome({ ...ACTIVE, isActive: false })).toMatchObject({ kind: RESUME_OUTCOME.UNCONFIRMED });
    expect(resumeOutcome(null)).toBeNull();
  });
});

describe('resolveResumeError', () => {
  it.each([
    ['NOTHING_TO_RESUME', "There's no scheduled cancellation to undo.", BILLING_REFRESH.SUBSCRIPTION],
    ['SUBSCRIPTION_ENDED', 'This subscription has already ended. Start a new subscription instead.', BILLING_REFRESH.SUBSCRIPTION],
    ['SUBSCRIPTION_OUT_OF_SYNC', 'Your billing records need attention before this can be done. Please contact support.', null],
    ['PAYMENT_METHOD_UPDATE_REQUIRED', "Your last payment didn't go through. Update your payment method to restore access.", BILLING_REFRESH.SUBSCRIPTION],
  ])('%s → guidance', (code, message, refresh) => {
    expect(resolveResumeError({ status: 409, code, message: 'x' })).toEqual({ message, refresh });
  });

  it('shows the backend message and reloads for a code-less 400 / 404', () => {
    expect(resolveResumeError({ status: 400, code: null, message: 'Stripe payment is not configured' })).toEqual({
      message: 'Stripe payment is not configured',
      refresh: BILLING_REFRESH.SUBSCRIPTION,
    });
    expect(resolveResumeError({ status: 404, code: null, message: 'Subscription not found' }).refresh).toBe(
      BILLING_REFRESH.SUBSCRIPTION,
    );
  });

  it('falls back for network failures and empty errors', () => {
    expect(resolveResumeError({ status: 0, code: null, message: 'Network error' })).toEqual({
      message: 'Network error',
      refresh: null,
    });
    expect(resolveResumeError(null).message).toBe(RESUME_FAILED_MESSAGE);
  });
});

describe('runResume', () => {
  const confirmResume = () => {
    subscriptionsApi.resumeSubscription.mockResolvedValue(ACTIVE);
    subscriptionsApi.getMySubscription.mockResolvedValue(ACTIVE);
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
  };

  it('calls the resume endpoint without a payload and waits for the backend before changing state', async () => {
    let resolve;
    subscriptionsApi.resumeSubscription.mockReturnValue(new Promise((r) => (resolve = r)));
    subscriptionsApi.getMySubscription.mockResolvedValue(ACTIVE);
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore();
    const before = subs(store);

    const pending = resume(store);

    expect(subscriptionsApi.resumeSubscription).toHaveBeenCalledWith();
    expect(subs(store)).toMatchObject({ saving: true, resumption: null });
    expect(subs(store).subscription).toBe(before.subscription);
    expect(subs(store).subscription.cancelAtPeriodEnd).toBe(true);
    expect(subs(store).entitlements).toBe(before.entitlements);

    resolve(ACTIVE);
    await pending;
    expect(subs(store).saving).toBe(false);
  });

  it('turns cancelAtPeriodEnd off only after the backend confirms, then reloads everything', async () => {
    confirmResume();
    const store = makeStore();

    const result = await resume(store);

    expect(result).toMatchObject({ status: 'done', outcome: { kind: RESUME_OUTCOME.RESUMED, effectiveDate: '15 Jan 2027' } });
    expect(subs(store)).toMatchObject({
      saving: false,
      subscription: { status: 'ACTIVE', cancelAtPeriodEnd: false },
      resumption: { status: 'ACTIVE', isActive: true, cancelAtPeriodEnd: false },
      resumeError: null,
    });
    expect(subscriptionsApi.getMySubscription).toHaveBeenCalledTimes(1);
    expect(subscriptionsApi.getEntitlements).toHaveBeenCalledTimes(1);
    expect(fetchUserProfile).toHaveBeenCalledTimes(1);
  });

  it('keeps access untouched until the entitlements reload returns', async () => {
    confirmResume();
    const store = makeStore();
    const before = subs(store).entitlements;

    await resume(store);

    expect(before.features['feed.read'].allowed).toBe(true);
    await vi.waitFor(() => expect(subs(store).entitlementsLoading).toBe(false));
    expect(subs(store).entitlements.features['feed.read'].allowed).toBe(true);
  });

  it('does not grant access when a refused resume leaves the cancellation in place', async () => {
    subscriptionsApi.resumeSubscription.mockRejectedValue(billingError(409, 'SUBSCRIPTION_ENDED'));
    subscriptionsApi.getMySubscription.mockResolvedValue({ ...SCHEDULED, status: 'EXPIRED', isActive: false, cancelAtPeriodEnd: false });
    const store = makeStore();
    const before = subs(store).entitlements;

    await resume(store);

    expect(subs(store).entitlements).toBe(before);
    expect(subs(store).entitlementsStale).toBe(false);
    expect(subscriptionsApi.getEntitlements).not.toHaveBeenCalled();
  });

  it('reports an unconfirmed response instead of success', async () => {
    subscriptionsApi.resumeSubscription.mockResolvedValue(SCHEDULED);
    subscriptionsApi.getMySubscription.mockResolvedValue(SCHEDULED);
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore();

    const result = await resume(store);

    expect(result.outcome.kind).toBe(RESUME_OUTCOME.UNCONFIRMED);
    expect(subs(store).subscription.cancelAtPeriodEnd).toBe(true);
  });

  describe('duplicate and conflicting requests', () => {
    it('sends one request for repeated confirmations', async () => {
      confirmResume();
      const store = makeStore();

      const first = resume(store);
      const second = resume(store);

      await expect(second).resolves.toEqual({ status: 'skipped' });
      await expect(first).resolves.toMatchObject({ status: 'done' });
      expect(subscriptionsApi.resumeSubscription).toHaveBeenCalledTimes(1);
    });

    it('does not resume again once the loaded subscription has nothing scheduled', async () => {
      confirmResume();
      const store = makeStore();
      await resume(store);

      await expect(resume(store)).resolves.toEqual({ status: 'skipped' });
      expect(subscriptionsApi.resumeSubscription).toHaveBeenCalledTimes(1);
    });

    it('does not resume an active subscription', async () => {
      const store = makeStore(ACTIVE);
      await expect(resume(store)).resolves.toEqual({ status: 'skipped' });
      expect(subscriptionsApi.resumeSubscription).not.toHaveBeenCalled();
    });

    it.each([
      ['checkout', (store) => store.dispatch(subscribe({ planCode: 'MEMBER_YEARLY' })), 'subscribe'],
      ['a plan change', (store) => store.dispatch(changePlan('MEMBER_YEARLY')), 'changePlan'],
      ['a cancellation', (store) => store.dispatch(cancelSubscription()), 'cancelSubscription'],
    ])('is blocked while %s is in flight', async (_label, start, api) => {
      subscriptionsApi[api].mockReturnValue(new Promise(() => {}));
      const store = makeStore();
      // Cancellation is skipped for a scheduled subscription, so start it from an active one.
      if (api === 'cancelSubscription') store.dispatch({ type: 'userSubscriptions/fetchMySubscription/fulfilled', payload: ACTIVE });
      void start(store);
      if (api === 'cancelSubscription') {
        store.dispatch({ type: 'userSubscriptions/fetchMySubscription/fulfilled', payload: SCHEDULED });
      }

      await expect(resume(store)).resolves.toEqual({ status: 'skipped' });
      expect(subscriptionsApi.resumeSubscription).not.toHaveBeenCalled();
    });

    it.each([
      ['checkout', (store) => store.dispatch(subscribe({ planCode: 'MEMBER_YEARLY' })), 'subscribe'],
      ['a plan change', (store) => store.dispatch(changePlan('MEMBER_YEARLY')), 'changePlan'],
    ])('blocks %s while a resume is in flight', async (_label, start, api) => {
      subscriptionsApi.resumeSubscription.mockReturnValue(new Promise(() => {}));
      const store = makeStore();
      void resume(store);

      const blocked = await start(store);

      expect(blocked.meta.condition).toBe(true);
      expect(subscriptionsApi[api]).not.toHaveBeenCalled();
    });

    it('blocks a cancellation while a resume is in flight', async () => {
      subscriptionsApi.resumeSubscription.mockReturnValue(new Promise(() => {}));
      const store = makeStore();
      void resume(store);

      await expect(runCancellation({ dispatch: store.dispatch })).resolves.toEqual({ status: 'skipped' });
      expect(subscriptionsApi.cancelSubscription).not.toHaveBeenCalled();
    });
  });

  describe('refusals', () => {
    it.each([
      ['NOTHING_TO_RESUME', 409, true],
      ['SUBSCRIPTION_ENDED', 409, true],
      ['SUBSCRIPTION_OUT_OF_SYNC', 409, false],
    ])('%s is stored, explained and handled', async (code, status, reloads) => {
      subscriptionsApi.resumeSubscription.mockRejectedValue(billingError(status, code));
      subscriptionsApi.getMySubscription.mockResolvedValue(ACTIVE);
      const store = makeStore();
      const entitlementsBefore = subs(store).entitlements;

      const result = await resume(store);

      expect(result.status).toBe('failed');
      expect(result.message).toBe(resolveResumeError(subs(store).resumeError).message);
      expect(subs(store).resumeError).toMatchObject({ code, status });
      expect(subscriptionsApi.getMySubscription).toHaveBeenCalledTimes(reloads ? 1 : 0);
      expect(fetchUserProfile).toHaveBeenCalledTimes(reloads ? 1 : 0);
      const state = subs(store);
      expect(state.saving).toBe(false);
      expect(state.resumption).toBeNull();
      expect(state.entitlements).toBe(entitlementsBefore);
      expect(state.error).toBeNull();
      expect(state.cancelError).toBeNull();
    });

    it('refreshes the subscription and explains a past-due NOTHING_TO_RESUME', async () => {
      subscriptionsApi.resumeSubscription.mockRejectedValue(billingError(409, 'NOTHING_TO_RESUME'));
      subscriptionsApi.getMySubscription.mockResolvedValue(PAST_DUE_SCHEDULED);
      const store = makeStore(SCHEDULED);

      const result = await resume(store);

      expect(result).toEqual({ status: 'failed', message: "There's no scheduled cancellation to undo." });
      await vi.waitFor(() => expect(subs(store).subscription.status).toBe('PAST_DUE'));
      expect(canResume(subs(store).subscription)).toBe(false);
    });

    it('shows the backend message for Stripe not configured and a network failure', async () => {
      subscriptionsApi.resumeSubscription.mockRejectedValueOnce(
        billingError(400, null, 'Stripe payment is not configured'),
      );
      subscriptionsApi.getMySubscription.mockResolvedValue(SCHEDULED);
      const store = makeStore();
      expect((await resume(store)).message).toBe('Stripe payment is not configured');

      subscriptionsApi.resumeSubscription.mockRejectedValueOnce({ status: 0, code: 'NETWORK_ERROR', message: 'Network error' });
      expect((await resume(store)).message).toBe('Network error');
      expect(subs(store).saving).toBe(false);
    });
  });

  describe('after a reload', () => {
    it('keeps the scheduled cancellation visible and resumable from the backend state', async () => {
      subscriptionsApi.getMySubscription.mockResolvedValue(SCHEDULED);
      const store = makeStore(null);
      await store.dispatch(fetchMySubscription());

      expect(subs(store).subscription.cancelAtPeriodEnd).toBe(true);
      expect(canResume(subs(store).subscription)).toBe(true);
    });

    it('shows the resumed state from the backend after a reload', async () => {
      subscriptionsApi.getMySubscription.mockResolvedValue(ACTIVE);
      const store = makeStore(null);
      await store.dispatch(fetchMySubscription());

      expect(canResume(subs(store).subscription)).toBe(false);
      await expect(resume(store)).resolves.toEqual({ status: 'skipped' });
    });
  });
});

describe('cancel and resume together', () => {
  it('can cancel again after a resume (Step 3 regression)', async () => {
    subscriptionsApi.resumeSubscription.mockResolvedValue(ACTIVE);
    subscriptionsApi.cancelSubscription.mockResolvedValue(SCHEDULED);
    subscriptionsApi.getMySubscription.mockResolvedValueOnce(ACTIVE).mockResolvedValue(SCHEDULED);
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore();

    await resume(store);
    await vi.waitFor(() => expect(subs(store).loading).toBe(false));
    const cancelled = await runCancellation({ dispatch: store.dispatch });

    expect(cancelled.status).toBe('done');
    expect(subscriptionsApi.cancelSubscription).toHaveBeenCalledTimes(1);
    expect(subs(store).resumption).toBeNull();
  });
});
