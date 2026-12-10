import { afterEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('@/features/dash/user/subscriptions/subscriptionsApi', () => ({
  createBillingPortalSession: vi.fn(),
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
  openBillingPortal,
  resumeSubscription,
  subscribe,
  toEntitlementsModel,
  userSubscriptionsReducer,
} from '@/features/dash/user/subscriptions';
import { ENTITLEMENT_PAYLOADS } from '@/features/dash/user/subscriptions/test/fixtures';
import {
  BILLING_PORTAL_FAILED_MESSAGE,
  BILLING_PORTAL_NO_URL_MESSAGE,
  isSafePortalUrl,
  resolveBillingPortalError,
} from '../utils/billingPortal';
import { BILLING_REFRESH } from '../utils/billingErrors';
import { canManageBilling } from '../utils/subscriptionStatus';
import { runBillingPortal } from '../hooks/runBillingPortal';
import { runCancellation } from '../hooks/runCancellation';
import { runResume } from '../hooks/runResume';

const PORTAL_URL = 'https://billing.stripe.com/p/session/test_123';
const ACTIVE = {
  status: 'ACTIVE',
  isActive: true,
  plan: 'MONTHLY',
  planCode: 'MEMBER_MONTHLY',
  paymentMethod: 'Stripe',
  cancelAtPeriodEnd: false,
  accessEndsAt: '2027-01-15T00:00:00.000Z',
};
const SCHEDULED = { ...ACTIVE, status: 'CANCELLED', cancelAtPeriodEnd: true };
const PAST_DUE = { ...ACTIVE, status: 'PAST_DUE', isActive: false };
const EXPIRED = { ...ACTIVE, status: 'EXPIRED', isActive: false };

const refusal = (status, code, message = `backend: ${code}`) => ({
  status,
  code: status === 409 ? 'CONFLICT' : 'BAD_REQUEST',
  message,
  details: code ? { code } : null,
});

const makeStore = (subscription = ACTIVE) => {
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
const portal = (store, redirect = vi.fn()) => runBillingPortal({ dispatch: store.dispatch, redirect });

afterEach(() => vi.clearAllMocks());

describe('canManageBilling', () => {
  it.each([
    ['an active paid subscription', ACTIVE],
    ['a scheduled cancellation', SCHEDULED],
    ['a past-due subscription', PAST_DUE],
    ['an expired subscription', EXPIRED],
    ['a lower-case payment method', { ...ACTIVE, paymentMethod: 'stripe' }],
  ])('is true for %s with a Stripe billing account', (_label, sub) => {
    expect(canManageBilling(sub)).toBe(true);
  });

  it.each([
    ['a trial without a Stripe customer', { status: 'TRIAL', isActive: true, plan: 'FREE', paymentMethod: null }],
    ['a manually activated subscription', { ...ACTIVE, paymentMethod: 'Manual' }],
    ['a paid subscription without a payment method', { ...ACTIVE, paymentMethod: null }],
    ['no payment method field', { status: 'ACTIVE' }],
    ['no subscription', null],
  ])('is false for %s', (_label, sub) => {
    expect(canManageBilling(sub)).toBe(false);
  });
});

describe('isSafePortalUrl', () => {
  it('accepts an absolute HTTPS URL', () => {
    expect(isSafePortalUrl(PORTAL_URL)).toBe(true);
  });

  it.each([
    ['http://billing.stripe.com/p/session/x'],
    ['javascript:alert(1)'],
    ['data:text/html,hi'],
    ['ftp://billing.stripe.com/x'],
    ['//billing.stripe.com/x'],
    ['/subscription'],
    ['https://'],
    ['not a url'],
    [''],
    [null],
    [undefined],
    [42],
    [{ href: PORTAL_URL }],
  ])('rejects %j', (url) => {
    expect(isSafePortalUrl(url)).toBe(false);
  });
});

describe('resolveBillingPortalError', () => {
  it('explains a missing billing account without reloading anything', () => {
    expect(resolveBillingPortalError({ status: 409, code: 'NO_BILLING_ACCOUNT', message: 'x' })).toEqual({
      message: "You don't have a billing account yet. Billing management is available after your first paid subscription.",
      refresh: null,
    });
  });

  it('shows the backend message for Stripe not configured', () => {
    expect(
      resolveBillingPortalError({ status: 400, code: null, message: 'Stripe payment is not configured' }),
    ).toEqual({ message: 'Stripe payment is not configured', refresh: null });
  });

  it('shows the backend message and reloads the subscription for a missing subscription (404)', () => {
    expect(resolveBillingPortalError({ status: 404, code: null, message: 'Subscription not found' })).toEqual({
      message: 'Subscription not found',
      refresh: BILLING_REFRESH.SUBSCRIPTION,
    });
  });

  it('uses the shared guidance for other billing codes', () => {
    expect(resolveBillingPortalError({ status: 409, code: 'SUBSCRIPTION_OUT_OF_SYNC', message: 'x' }).message).toContain(
      'contact support',
    );
  });

  it('falls back for network failures and empty errors', () => {
    expect(resolveBillingPortalError({ status: 0, code: null, message: 'Network error' }).message).toBe('Network error');
    expect(resolveBillingPortalError(null).message).toBe(BILLING_PORTAL_FAILED_MESSAGE);
  });
});

describe('runBillingPortal', () => {
  const portalSession = (url = PORTAL_URL) => subscriptionsApi.createBillingPortalSession.mockResolvedValue({ url });

  it('creates a session without a payload and redirects to the backend URL', async () => {
    portalSession();
    const store = makeStore();
    const redirect = vi.fn();

    const result = await portal(store, redirect);

    expect(result).toEqual({ status: 'redirecting' });
    expect(subscriptionsApi.createBillingPortalSession).toHaveBeenCalledTimes(1);
    expect(subscriptionsApi.createBillingPortalSession).toHaveBeenCalledWith();
    expect(redirect).toHaveBeenCalledTimes(1);
    expect(redirect).toHaveBeenCalledWith(PORTAL_URL);
  });

  it('shows progress while the session is created', async () => {
    let resolve;
    subscriptionsApi.createBillingPortalSession.mockReturnValue(new Promise((r) => (resolve = r)));
    const store = makeStore();

    const pending = portal(store);
    expect(subs(store)).toMatchObject({ saving: true, portalLoading: true, portalError: null });

    resolve({ url: PORTAL_URL });
    await pending;
    expect(subs(store)).toMatchObject({ saving: false, portalLoading: false });
  });

  it.each([
    ['active', ACTIVE],
    ['cancellation scheduled', SCHEDULED],
    ['past due', PAST_DUE],
    ['expired', EXPIRED],
  ])('asks the backend for a session for a %s subscription', async (_label, subscription) => {
    portalSession();
    const redirect = vi.fn();
    await expect(portal(makeStore(subscription), redirect)).resolves.toEqual({ status: 'redirecting' });
    expect(redirect).toHaveBeenCalledWith(PORTAL_URL);
  });

  describe('does not change the subscription or access', () => {
    it('on success', async () => {
      portalSession();
      const store = makeStore();
      const before = subs(store);

      await portal(store);

      const after = subs(store);
      expect(after.subscription).toBe(before.subscription);
      expect(after.entitlements).toBe(before.entitlements);
      expect(after.entitlementsStale).toBe(false);
      expect(after.cancellation).toBeNull();
      expect(after.resumption).toBeNull();
      expect(after.planChange).toBeNull();
      expect(subscriptionsApi.getMySubscription).not.toHaveBeenCalled();
      expect(subscriptionsApi.getEntitlements).not.toHaveBeenCalled();
      expect(fetchUserProfile).not.toHaveBeenCalled();
    });

    it('and does not keep the portal URL in the store', async () => {
      portalSession();
      const store = makeStore();
      await portal(store);
      expect(JSON.stringify(store.getState())).not.toContain('billing.stripe.com');
      expect(JSON.stringify(store.getState())).not.toContain('test_123');
    });

    it('on a refusal', async () => {
      subscriptionsApi.createBillingPortalSession.mockRejectedValue(refusal(409, 'NO_BILLING_ACCOUNT'));
      const store = makeStore(PAST_DUE);
      const before = subs(store);

      await portal(store);

      expect(subs(store).subscription).toBe(before.subscription);
      expect(subs(store).entitlements).toBe(before.entitlements);
      expect(subs(store).entitlementsStale).toBe(false);
      expect(subscriptionsApi.getEntitlements).not.toHaveBeenCalled();
    });
  });

  describe('redirect validation', () => {
    it.each([
      ['an HTTP URL', 'http://billing.stripe.com/p/session/x'],
      ['a javascript: URL', 'javascript:alert(1)'],
      ['a relative URL', '/subscription'],
      ['a malformed URL', 'https://'],
      ['an empty URL', ''],
      ['a missing URL', null],
    ])('does not follow %s', async (_label, url) => {
      subscriptionsApi.createBillingPortalSession.mockResolvedValue({ url });
      const store = makeStore();
      const redirect = vi.fn();

      const result = await portal(store, redirect);

      expect(result).toEqual({ status: 'failed', message: BILLING_PORTAL_NO_URL_MESSAGE, refused: false });
      expect(redirect).not.toHaveBeenCalled();
      expect(subs(store).saving).toBe(false);
      expect(subs(store).subscription.status).toBe('ACTIVE');
    });

    it('does not follow a response without a url field', async () => {
      subscriptionsApi.createBillingPortalSession.mockResolvedValue({});
      const redirect = vi.fn();
      expect((await portal(makeStore(), redirect)).status).toBe('failed');
      expect(redirect).not.toHaveBeenCalled();
    });
  });

  describe('duplicate and conflicting requests', () => {
    it('creates one session for repeated clicks', async () => {
      portalSession();
      const store = makeStore();
      const redirect = vi.fn();

      const first = portal(store, redirect);
      const second = portal(store, redirect);

      await expect(second).resolves.toEqual({ status: 'skipped' });
      await expect(first).resolves.toEqual({ status: 'redirecting' });
      expect(subscriptionsApi.createBillingPortalSession).toHaveBeenCalledTimes(1);
      expect(redirect).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['checkout', (store) => store.dispatch(subscribe({ planCode: 'MEMBER_YEARLY' })), 'subscribe', ACTIVE],
      ['a plan change', (store) => store.dispatch(changePlan('MEMBER_YEARLY')), 'changePlan', ACTIVE],
      ['a cancellation', (store) => store.dispatch(cancelSubscription()), 'cancelSubscription', ACTIVE],
      ['a resume', (store) => store.dispatch(resumeSubscription()), 'resumeSubscription', SCHEDULED],
    ])('is skipped while %s is in flight', async (_label, start, api, subscription) => {
      subscriptionsApi[api].mockReturnValue(new Promise(() => {}));
      const store = makeStore(subscription);
      void start(store);
      expect(subs(store).saving).toBe(true);

      const redirect = vi.fn();
      await expect(portal(store, redirect)).resolves.toEqual({ status: 'skipped' });
      expect(subscriptionsApi.createBillingPortalSession).not.toHaveBeenCalled();
      expect(redirect).not.toHaveBeenCalled();
    });

    it.each([
      ['checkout', (store) => store.dispatch(subscribe({ planCode: 'MEMBER_YEARLY' })), 'subscribe'],
      ['a plan change', (store) => store.dispatch(changePlan('MEMBER_YEARLY')), 'changePlan'],
    ])('blocks %s while the portal is opening', async (_label, start, api) => {
      subscriptionsApi.createBillingPortalSession.mockReturnValue(new Promise(() => {}));
      const store = makeStore();
      void portal(store);

      const blocked = await start(store);

      expect(blocked.meta.condition).toBe(true);
      expect(subscriptionsApi[api]).not.toHaveBeenCalled();
    });

    it('blocks a cancellation and a resume while the portal is opening', async () => {
      subscriptionsApi.createBillingPortalSession.mockReturnValue(new Promise(() => {}));
      const store = makeStore(SCHEDULED);
      void portal(store);

      await expect(runCancellation({ dispatch: store.dispatch })).resolves.toEqual({ status: 'skipped' });
      await expect(runResume({ dispatch: store.dispatch })).resolves.toEqual({ status: 'skipped' });
      expect(subscriptionsApi.cancelSubscription).not.toHaveBeenCalled();
      expect(subscriptionsApi.resumeSubscription).not.toHaveBeenCalled();
    });

    it('can be used again after a refusal', async () => {
      subscriptionsApi.createBillingPortalSession
        .mockRejectedValueOnce(refusal(400, null, 'Stripe payment is not configured'))
        .mockResolvedValueOnce({ url: PORTAL_URL });
      const store = makeStore();
      const redirect = vi.fn();

      expect((await portal(store, redirect)).status).toBe('failed');
      expect((await portal(store, redirect)).status).toBe('redirecting');
      expect(subs(store).portalError).toBeNull();
    });
  });

  describe('refusals', () => {
    it('NO_BILLING_ACCOUNT: stored, explained, nothing reloaded (user without a Stripe customer)', async () => {
      subscriptionsApi.createBillingPortalSession.mockRejectedValue(refusal(409, 'NO_BILLING_ACCOUNT'));
      const store = makeStore({ ...ACTIVE, paymentMethod: null });
      const redirect = vi.fn();

      const result = await portal(store, redirect);

      expect(result).toEqual({
        status: 'failed',
        message: resolveBillingPortalError({ status: 409, code: 'NO_BILLING_ACCOUNT' }).message,
        refused: true,
      });
      expect(subs(store).portalError).toMatchObject({ code: 'NO_BILLING_ACCOUNT', status: 409 });
      expect(subs(store)).toMatchObject({ saving: false, portalLoading: false });
      expect(redirect).not.toHaveBeenCalled();
      expect(subscriptionsApi.getMySubscription).not.toHaveBeenCalled();
      expect(fetchUserProfile).not.toHaveBeenCalled();
    });

    it('400 Stripe not configured: backend message, no reload', async () => {
      subscriptionsApi.createBillingPortalSession.mockRejectedValue(
        refusal(400, null, 'Stripe payment is not configured'),
      );
      const store = makeStore();
      const result = await portal(store);
      expect(result).toMatchObject({ status: 'failed', message: 'Stripe payment is not configured', refused: true });
      expect(subscriptionsApi.getMySubscription).not.toHaveBeenCalled();
    });

    it('404 no subscription: backend message and the subscription and profile are reloaded', async () => {
      subscriptionsApi.createBillingPortalSession.mockRejectedValue(refusal(404, null, 'Subscription not found'));
      subscriptionsApi.getMySubscription.mockResolvedValue(ACTIVE);
      const store = makeStore();

      const result = await portal(store);

      expect(result).toMatchObject({ status: 'failed', message: 'Subscription not found', refused: true });
      expect(subscriptionsApi.getMySubscription).toHaveBeenCalledTimes(1);
      expect(fetchUserProfile).toHaveBeenCalledTimes(1);
    });

    it('network failure: message shown, no reload, page usable again', async () => {
      subscriptionsApi.createBillingPortalSession.mockRejectedValue({ status: 0, code: 'NETWORK_ERROR', message: 'Network error' });
      const store = makeStore();
      const result = await portal(store);
      expect(result).toMatchObject({ status: 'failed', message: 'Network error' });
      expect(subs(store).saving).toBe(false);
      expect(subscriptionsApi.getMySubscription).not.toHaveBeenCalled();
    });

    it('a later action clears the portal error', async () => {
      subscriptionsApi.createBillingPortalSession.mockRejectedValue(refusal(409, 'NO_BILLING_ACCOUNT'));
      subscriptionsApi.subscribe.mockReturnValue(new Promise(() => {}));
      const store = makeStore();
      await portal(store);
      expect(subs(store).portalError).not.toBeNull();

      void store.dispatch(subscribe({ planCode: 'MEMBER_YEARLY' }));

      expect(subs(store).portalError).toBeNull();
    });
  });

  describe('after a reload', () => {
    it('keeps no portal state (error, loading or URL) in a fresh store', () => {
      const fresh = makeStore();
      expect(subs(fresh)).toMatchObject({ portalLoading: false, portalError: null, saving: false });
    });
  });
});

describe('openBillingPortal thunk', () => {
  it('stores only what the backend returned as the url, nothing else', async () => {
    subscriptionsApi.createBillingPortalSession.mockResolvedValue({ url: PORTAL_URL });
    const store = makeStore();
    const result = await store.dispatch(openBillingPortal());
    expect(result.payload).toEqual({ url: PORTAL_URL });
  });
});
