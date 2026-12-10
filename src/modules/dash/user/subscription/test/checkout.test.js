import { afterEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('@/features/dash/user/subscriptions/subscriptionsApi', () => ({
  subscribe: vi.fn(),
  getMySubscription: vi.fn(),
  getPlans: vi.fn(),
  getEntitlements: vi.fn(),
  confirmCheckout: vi.fn(),
  cancelSubscription: vi.fn(),
}));

import * as subscriptionsApi from '@/features/dash/user/subscriptions/subscriptionsApi';
import {
  fetchEntitlements,
  toEntitlementsModel,
  userSubscriptionsReducer,
} from '@/features/dash/user/subscriptions';
import { ENTITLEMENT_PAYLOADS } from '@/features/dash/user/subscriptions/test/fixtures';
import {
  CHECKOUT_FAILED_MESSAGE,
  CHECKOUT_REFRESH,
  isSafeCheckoutUrl,
  resolveCheckoutError,
} from '../utils/checkout';
import { runCheckout } from '../hooks/runCheckout';

const CHECKOUT_URL = 'https://checkout.stripe.com/c/pay/cs_test_123';
const TRIAL_SUBSCRIPTION = { status: 'TRIAL', isActive: true, plan: null, planCode: null };

/** Normalized API error as produced by `normalizeAxiosError` for a billing refusal. */
const billingError = (status, code, extra = {}) => ({
  status,
  code: status === 409 ? 'CONFLICT' : 'BAD_REQUEST',
  message: `backend: ${code}`,
  details: { code, ...extra },
});

/** Signed-in trial member with loaded entitlements. */
const makeStore = () => {
  let state = userSubscriptionsReducer(undefined, { type: '@@init' });
  state = userSubscriptionsReducer(
    state,
    fetchEntitlements.fulfilled(toEntitlementsModel(ENTITLEMENT_PAYLOADS.trial), 'r', undefined),
  );
  return configureStore({
    reducer: { userSubscriptions: userSubscriptionsReducer },
    preloadedState: { userSubscriptions: { ...state, subscription: TRIAL_SUBSCRIPTION } },
  });
};

const checkout = (store, selection = { planCode: 'MEMBER_MONTHLY' }) => {
  const redirect = vi.fn();
  const outcome = runCheckout({ dispatch: store.dispatch, selection, redirect });
  return { redirect, outcome };
};

afterEach(() => vi.clearAllMocks());

describe('resolveCheckoutError', () => {
  it.each([
    ['SUBSCRIPTION_ALREADY_ACTIVE', "You're already subscribed", CHECKOUT_REFRESH.SUBSCRIPTION],
    ['PLAN_CHANGE_REQUIRED', 'Change your plan', CHECKOUT_REFRESH.SUBSCRIPTION],
    ['PAYMENT_METHOD_UPDATE_REQUIRED', 'Update your payment method', CHECKOUT_REFRESH.SUBSCRIPTION],
    ['SUBSCRIPTION_RESUME_AVAILABLE', 'Resume it', CHECKOUT_REFRESH.SUBSCRIPTION],
    ['CHECKOUT_IN_PROGRESS', 'already in progress', null],
    ['PLAN_UNAVAILABLE', "isn't available right now", CHECKOUT_REFRESH.PLANS],
    ['PLAN_FAMILY_MISMATCH', 'account type', null],
    ['SUBSCRIPTION_NOT_APPLICABLE', 'account type', null],
  ])('explains %s', (code, text, refresh) => {
    const resolved = resolveCheckoutError({ code, message: 'backend', status: 409 });
    expect(resolved.message).toContain(text);
    expect(resolved.refresh).toBe(refresh);
  });

  it('includes the access end date when a cancelled plan can be resumed', () => {
    const { message } = resolveCheckoutError({
      code: 'SUBSCRIPTION_RESUME_AVAILABLE',
      accessEndsAt: '2027-01-12T00:00:00.000Z',
    });
    expect(message).toContain('until 12 Jan 2027');
  });

  it('falls back to the backend message, refreshing plans for a missing plan', () => {
    expect(resolveCheckoutError({ code: null, status: 400, message: 'Stripe payment is not configured' })).toEqual({
      message: 'Stripe payment is not configured',
      refresh: null,
    });
    expect(resolveCheckoutError({ code: null, status: 404, message: 'Plan not found' }).refresh).toBe(
      CHECKOUT_REFRESH.PLANS,
    );
    expect(resolveCheckoutError(null).message).toBe(CHECKOUT_FAILED_MESSAGE);
  });
});

describe('isSafeCheckoutUrl', () => {
  it('accepts only absolute https URLs', () => {
    expect(isSafeCheckoutUrl(CHECKOUT_URL)).toBe(true);
    expect(isSafeCheckoutUrl('http://checkout.stripe.com/x')).toBe(false);
    expect(isSafeCheckoutUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeCheckoutUrl('/subscription')).toBe(false);
    expect(isSafeCheckoutUrl(undefined)).toBe(false);
  });
});

describe('runCheckout', () => {
  it('sends the plan code and redirects to Stripe Checkout', async () => {
    subscriptionsApi.subscribe.mockResolvedValue({
      subscription: { ...TRIAL_SUBSCRIPTION, checkoutPending: true },
      payment: { required: true, mode: 'checkout', checkoutUrl: CHECKOUT_URL, sessionId: 'cs_test_123' },
    });
    const store = makeStore();

    const { redirect, outcome } = checkout(store);

    expect(store.getState().userSubscriptions.saving).toBe(true);
    await expect(outcome).resolves.toEqual({ status: 'redirecting' });
    expect(subscriptionsApi.subscribe).toHaveBeenCalledWith({ planCode: 'MEMBER_MONTHLY' });
    expect(redirect).toHaveBeenCalledWith(CHECKOUT_URL);
  });

  it('grants nothing before payment is confirmed', async () => {
    subscriptionsApi.subscribe.mockResolvedValue({
      subscription: { ...TRIAL_SUBSCRIPTION, checkoutPending: true },
      payment: { checkoutUrl: CHECKOUT_URL },
    });
    const store = makeStore();
    const before = store.getState().userSubscriptions.entitlements;

    await checkout(store).outcome;

    const state = store.getState().userSubscriptions;
    expect(state.subscription).toMatchObject({ status: 'TRIAL', checkoutPending: true });
    expect(state.entitlements).toBe(before);
    expect(state.entitlementsStale).toBe(false);
    expect(state.saving).toBe(false);
  });

  it('supports the legacy interval selection', async () => {
    subscriptionsApi.subscribe.mockResolvedValue({ subscription: TRIAL_SUBSCRIPTION, payment: { checkoutUrl: CHECKOUT_URL } });
    await checkout(makeStore(), { plan: 'YEARLY' }).outcome;
    expect(subscriptionsApi.subscribe).toHaveBeenCalledWith({ plan: 'YEARLY' });
  });

  it('sends a single request for repeated clicks', async () => {
    subscriptionsApi.subscribe.mockResolvedValue({ subscription: TRIAL_SUBSCRIPTION, payment: { checkoutUrl: CHECKOUT_URL } });
    const store = makeStore();

    const first = checkout(store);
    const second = checkout(store);

    await expect(second.outcome).resolves.toEqual({ status: 'skipped' });
    await expect(first.outcome).resolves.toEqual({ status: 'redirecting' });
    expect(subscriptionsApi.subscribe).toHaveBeenCalledTimes(1);
    expect(second.redirect).not.toHaveBeenCalled();
  });

  it('does not redirect without a safe Checkout URL', async () => {
    const store = makeStore();
    for (const payment of [null, { checkoutUrl: '' }, { checkoutUrl: 'javascript:alert(1)' }]) {
      subscriptionsApi.subscribe.mockResolvedValueOnce({ subscription: TRIAL_SUBSCRIPTION, payment });
      const { redirect, outcome } = checkout(store);
      await expect(outcome).resolves.toEqual({ status: 'failed', message: CHECKOUT_FAILED_MESSAGE, refused: false });
      expect(redirect).not.toHaveBeenCalled();
    }
    expect(store.getState().userSubscriptions.saving).toBe(false);
  });

  it.each([
    'PLAN_CHANGE_REQUIRED',
    'SUBSCRIPTION_ALREADY_ACTIVE',
    'PAYMENT_METHOD_UPDATE_REQUIRED',
    'SUBSCRIPTION_RESUME_AVAILABLE',
  ])('keeps %s and reloads the out-of-date subscription', async (code) => {
    subscriptionsApi.subscribe.mockRejectedValue(billingError(409, code));
    subscriptionsApi.getMySubscription.mockResolvedValue({ status: 'ACTIVE', isActive: true, planCode: 'MEMBER_MONTHLY' });
    const store = makeStore();

    const { redirect, outcome } = checkout(store);
    const result = await outcome;

    expect(result).toMatchObject({ status: 'failed', refused: true });
    expect(redirect).not.toHaveBeenCalled();
    expect(subscriptionsApi.getMySubscription).toHaveBeenCalledTimes(1);
    const state = store.getState().userSubscriptions;
    expect(state.checkoutError).toMatchObject({ code, status: 409 });
    expect(state.error).toBeNull();
  });

  it('keeps the resume date from the refusal', async () => {
    subscriptionsApi.subscribe.mockRejectedValue(
      billingError(409, 'SUBSCRIPTION_RESUME_AVAILABLE', { accessEndsAt: '2027-03-01T00:00:00.000Z' }),
    );
    subscriptionsApi.getMySubscription.mockResolvedValue(TRIAL_SUBSCRIPTION);
    const store = makeStore();

    const { message } = await checkout(store).outcome;

    expect(store.getState().userSubscriptions.checkoutError.accessEndsAt).toBe('2027-03-01T00:00:00.000Z');
    expect(message).toContain('until 1 Mar 2027');
  });

  it('refreshes the plans when the plan is no longer sold', async () => {
    subscriptionsApi.subscribe.mockRejectedValue(billingError(400, 'PLAN_UNAVAILABLE'));
    subscriptionsApi.getPlans.mockResolvedValue({ plans: [] });
    const store = makeStore();

    await checkout(store).outcome;

    expect(subscriptionsApi.getPlans).toHaveBeenCalledTimes(1);
    expect(subscriptionsApi.getMySubscription).not.toHaveBeenCalled();
  });

  it('does not reload anything for a checkout already in progress', async () => {
    subscriptionsApi.subscribe.mockRejectedValue(billingError(409, 'CHECKOUT_IN_PROGRESS'));
    const store = makeStore();

    const { message } = await checkout(store).outcome;

    expect(message).toContain('already in progress');
    expect(subscriptionsApi.getMySubscription).not.toHaveBeenCalled();
    expect(subscriptionsApi.getPlans).not.toHaveBeenCalled();
  });

  it('reports a network failure with the API message', async () => {
    subscriptionsApi.subscribe.mockRejectedValue({ status: 0, code: 'NETWORK_ERROR', message: 'Network error' });
    const store = makeStore();

    const { message } = await checkout(store).outcome;

    expect(message).toBe('Network error');
    expect(store.getState().userSubscriptions).toMatchObject({ saving: false, checkoutError: { code: null } });
  });

  it('clears the previous refusal when a new checkout starts', async () => {
    subscriptionsApi.subscribe.mockRejectedValueOnce(billingError(409, 'CHECKOUT_IN_PROGRESS'));
    const store = makeStore();
    await checkout(store).outcome;
    expect(store.getState().userSubscriptions.checkoutError).not.toBeNull();

    subscriptionsApi.subscribe.mockResolvedValueOnce({ subscription: TRIAL_SUBSCRIPTION, payment: { checkoutUrl: CHECKOUT_URL } });
    await checkout(store).outcome;
    expect(store.getState().userSubscriptions.checkoutError).toBeNull();
  });
});
