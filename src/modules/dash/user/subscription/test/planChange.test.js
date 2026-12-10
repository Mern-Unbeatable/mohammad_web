import { afterEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('@/features/dash/user/subscriptions/subscriptionsApi', () => ({
  changePlan: vi.fn(),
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
  subscribe,
  toEntitlementsModel,
  toPlanChangeResult,
  userSubscriptionsReducer,
} from '@/features/dash/user/subscriptions';
import { ENTITLEMENT_PAYLOADS } from '@/features/dash/user/subscriptions/test/fixtures';
import {
  PLAN_CHANGE_FAILED_MESSAGE,
  pendingPaymentNotice,
  planChangeSuccessMessage,
  resolvePlanChangeError,
} from '../utils/planChange';
import { BILLING_REFRESH } from '../utils/billingErrors';
import { runPlanChange } from '../hooks/runPlanChange';

const MONTHLY = { status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY', tier: 'BASIC' };
const YEARLY = { ...MONTHLY, plan: 'YEARLY', planCode: 'MEMBER_YEARLY' };
const INVOICE_URL = 'https://invoice.stripe.com/i/acct_1/test_123';

const changeResult = (subscription, change) => ({ subscription, change: { proration: null, invoiceUrl: null, ...change } });

const billingError = (status, code) => ({
  status,
  code: status === 409 ? 'CONFLICT' : 'BAD_REQUEST',
  message: `backend: ${code}`,
  details: { code },
});

/** Paying monthly member with loaded entitlements. */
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

afterEach(() => vi.clearAllMocks());

describe('toPlanChangeResult', () => {
  it('maps the change-plan response', () => {
    expect(
      toPlanChangeResult({
        subscription: YEARLY,
        change: { status: 'payment_required', invoiceUrl: INVOICE_URL },
      }),
    ).toEqual({
      subscription: YEARLY,
      change: { status: 'payment_required', proration: null, invoiceUrl: INVOICE_URL, invoice: null },
    });
    expect(toPlanChangeResult({ subscription: YEARLY, change: { status: 'applied', proration: 'invoiced_now' } }).change)
      .toEqual({ status: 'applied', proration: 'invoiced_now', invoiceUrl: null, invoice: null });
  });

  it('keeps the invoice Stripe raised for an interval change', () => {
    const change = toPlanChangeResult({
      subscription: YEARLY,
      change: {
        status: 'applied',
        proration: 'interval_change',
        invoice: { amountDue: 229.88, currency: 'EUR', creditBalance: 0 },
      },
    }).change;
    expect(change.invoice).toEqual({ amountDue: 229.88, currency: 'EUR', creditBalance: 0 });
    expect(
      toPlanChangeResult({
        subscription: YEARLY,
        change: { status: 'applied', invoice: { amountDue: 0, currency: 'EUR', creditBalance: null } },
      }).change.invoice.creditBalance,
    ).toBeNull();
  });

  it('ignores a malformed invoice', () => {
    expect(
      toPlanChangeResult({ subscription: YEARLY, change: { status: 'applied', invoice: { amountDue: 'x' } } })
        .change.invoice,
    ).toBeNull();
  });
});

describe('resolvePlanChangeError', () => {
  it.each([
    ['SUBSCRIPTION_ALREADY_ACTIVE', "already on this plan", BILLING_REFRESH.SUBSCRIPTION],
    ['NO_ACTIVE_SUBSCRIPTION', 'Start a subscription instead', BILLING_REFRESH.SUBSCRIPTION],
    ['SUBSCRIPTION_NOT_ACTIVE', 'no longer active', BILLING_REFRESH.SUBSCRIPTION],
    ['PAYMENT_METHOD_UPDATE_REQUIRED', 'Update your payment method', BILLING_REFRESH.SUBSCRIPTION],
    ['NOTHING_TO_RESUME', 'no scheduled cancellation', BILLING_REFRESH.SUBSCRIPTION],
    ['SUBSCRIPTION_ENDED', 'already ended', BILLING_REFRESH.SUBSCRIPTION],
    ['PLAN_UNAVAILABLE', "isn't available right now", BILLING_REFRESH.PLANS],
    ['PLAN_FAMILY_MISMATCH', 'account type', null],
    ['SUBSCRIPTION_NOT_APPLICABLE', 'account type', null],
    ['SUBSCRIPTION_OUT_OF_SYNC', 'contact support', null],
  ])('explains %s', (code, text, refresh) => {
    const resolved = resolvePlanChangeError({ code, status: 409, message: 'backend' });
    expect(resolved.message).toContain(text);
    expect(resolved.refresh).toBe(refresh);
  });

  it('falls back to the backend message, reloading plans for a missing plan', () => {
    expect(resolvePlanChangeError({ code: null, status: 400, message: 'Stripe payment is not configured' })).toEqual({
      message: 'Stripe payment is not configured',
      refresh: null,
    });
    expect(resolvePlanChangeError({ status: 404, message: 'Plan not found' }).refresh).toBe(BILLING_REFRESH.PLANS);
    expect(resolvePlanChangeError(null).message).toBe(PLAN_CHANGE_FAILED_MESSAGE);
  });
});

describe('plan change messages', () => {
  it('describes upgrades, downgrades and resumes from the backend proration', () => {
    expect(planChangeSuccessMessage({ status: 'applied', proration: 'invoiced_now' }, 'Yearly')).toBe(
      'Switched to Yearly. The prorated difference has been charged.',
    );
    expect(planChangeSuccessMessage({ status: 'applied', proration: 'credited_next_invoice' }, 'Monthly')).toBe(
      'Switched to Monthly. Unused time is credited to your next invoice.',
    );
    expect(planChangeSuccessMessage({ status: 'resumed' }, 'Monthly')).toContain('cancellation was undone');
    expect(planChangeSuccessMessage({ status: 'payment_required' }, 'Yearly')).toBeNull();
  });

  describe('monthly ↔ yearly (interval change)', () => {
    const switched = (invoice) =>
      planChangeSuccessMessage({ status: 'applied', proration: 'interval_change', invoice }, 'Basic Yearly');

    it('says the billing period restarts and quotes the amount Stripe charged', () => {
      const message = switched({ amountDue: 229.88, currency: 'EUR', creditBalance: 0 });
      expect(message).toContain('Switched to Basic Yearly.');
      expect(message).toContain('billing period restarts today');
      expect(message).toContain('€229.88');
      expect(message).not.toContain('credited to your next invoice');
    });

    it('explains a switch fully covered by credit, with the remaining balance', () => {
      const message = switched({ amountDue: 0, currency: 'EUR', creditBalance: 99.95 });
      expect(message).toContain('nothing was charged');
      expect(message).toContain('€99.95');
      expect(switched({ amountDue: 0, currency: 'EUR', creditBalance: null })).not.toContain('credit stays');
    });

    it('does not invent an amount when the backend sent none', () => {
      expect(switched(null)).toBe('Switched to Basic Yearly. Your billing period restarts today.');
    });

    it('stays neutral when Stripe raised no invoice and promised no credit', () => {
      expect(planChangeSuccessMessage({ status: 'applied', proration: null }, 'Basic Yearly')).toBe(
        'Switched to Basic Yearly.',
      );
    });
  });

  it('links to the invoice while payment is pending', () => {
    const notice = pendingPaymentNotice({ status: 'payment_required', invoiceUrl: INVOICE_URL }, 'Yearly');
    expect(notice).toMatchObject({ tone: 'warning', link: { href: INVOICE_URL, label: 'Pay invoice' } });
    expect(notice.text).toContain('current plan stays active');
  });

  it('never links to an unsafe or missing invoice URL', () => {
    expect(pendingPaymentNotice({ status: 'payment_required', invoiceUrl: 'javascript:alert(1)' }).link).toBeNull();
    expect(pendingPaymentNotice({ status: 'payment_required', invoiceUrl: null }).text).toContain('Check your email');
    expect(pendingPaymentNotice({ status: 'applied' })).toBeNull();
  });
});

describe('runPlanChange', () => {
  it('upgrades in place and refreshes subscription and entitlements', async () => {
    subscriptionsApi.changePlan.mockResolvedValue(changeResult(YEARLY, { status: 'applied', proration: 'invoiced_now' }));
    subscriptionsApi.getMySubscription.mockResolvedValue(YEARLY);
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore();

    const pending = runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_YEARLY' });
    expect(subs(store).saving).toBe(true);
    const outcome = await pending;

    expect(outcome).toMatchObject({ status: 'applied', change: { proration: 'invoiced_now' } });
    expect(subscriptionsApi.changePlan).toHaveBeenCalledWith('MEMBER_YEARLY');
    expect(subscriptionsApi.getMySubscription).toHaveBeenCalledTimes(1);
    expect(subscriptionsApi.getEntitlements).toHaveBeenCalledTimes(1);
    expect(subs(store)).toMatchObject({
      saving: false,
      subscription: { planCode: 'MEMBER_YEARLY' },
      planChange: { planCode: 'MEMBER_YEARLY', status: 'applied', proration: 'invoiced_now' },
      planChangeError: null,
    });
  });

  it('downgrades in place with the unused time credited', async () => {
    subscriptionsApi.changePlan.mockResolvedValue(
      changeResult(MONTHLY, { status: 'applied', proration: 'credited_next_invoice' }),
    );
    subscriptionsApi.getMySubscription.mockResolvedValue(MONTHLY);
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore(YEARLY);

    const outcome = await runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_MONTHLY' });

    expect(outcome.change.proration).toBe('credited_next_invoice');
    expect(subscriptionsApi.changePlan).toHaveBeenCalledWith('MEMBER_MONTHLY');
    expect(subs(store).subscription.planCode).toBe('MEMBER_MONTHLY');
    expect(subscriptionsApi.getEntitlements).toHaveBeenCalledTimes(1);
  });

  it('keeps the current plan and access while an upgrade payment is pending', async () => {
    subscriptionsApi.changePlan.mockResolvedValue(
      changeResult(MONTHLY, { status: 'payment_required', invoiceUrl: INVOICE_URL }),
    );
    subscriptionsApi.getMySubscription.mockResolvedValue(MONTHLY);
    const store = makeStore();
    const entitlementsBefore = subs(store).entitlements;

    const outcome = await runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_YEARLY' });

    expect(outcome.status).toBe('payment_required');
    const state = subs(store);
    expect(state.subscription.planCode).toBe('MEMBER_MONTHLY');
    expect(state.planChange).toEqual({
      planCode: 'MEMBER_YEARLY',
      status: 'payment_required',
      proration: null,
      invoiceUrl: INVOICE_URL,
    });
    expect(state.entitlements).toBe(entitlementsBefore);
    expect(state.entitlementsStale).toBe(false);
    expect(subscriptionsApi.getEntitlements).not.toHaveBeenCalled();
  });

  it('resumes a scheduled cancellation when the current plan is chosen again', async () => {
    const cancelling = { ...MONTHLY, status: 'CANCELLED', cancelAtPeriodEnd: true };
    subscriptionsApi.changePlan.mockResolvedValue(changeResult(MONTHLY, { status: 'resumed' }));
    subscriptionsApi.getMySubscription.mockResolvedValue(MONTHLY);
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore(cancelling);

    const outcome = await runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_MONTHLY' });

    expect(outcome.status).toBe('resumed');
    expect(subs(store).subscription).toMatchObject({ status: 'ACTIVE' });
    expect(subscriptionsApi.getEntitlements).toHaveBeenCalledTimes(1);
  });

  it('grants nothing while the request is in flight', async () => {
    let resolve;
    subscriptionsApi.changePlan.mockReturnValue(new Promise((r) => (resolve = r)));
    const store = makeStore();
    const before = subs(store);

    const pending = runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_YEARLY' });

    expect(subs(store).subscription).toBe(before.subscription);
    expect(subs(store).entitlements).toBe(before.entitlements);
    resolve(changeResult(MONTHLY, { status: 'payment_required' }));
    await pending;
  });

  it('sends a single request for repeated confirmations', async () => {
    subscriptionsApi.changePlan.mockResolvedValue(changeResult(YEARLY, { status: 'applied', proration: 'invoiced_now' }));
    subscriptionsApi.getMySubscription.mockResolvedValue(YEARLY);
    subscriptionsApi.getEntitlements.mockResolvedValue(ENTITLEMENT_PAYLOADS.paid);
    const store = makeStore();

    const first = runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_YEARLY' });
    const second = runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_YEARLY' });

    await expect(second).resolves.toEqual({ status: 'skipped' });
    await expect(first).resolves.toMatchObject({ status: 'applied' });
    expect(subscriptionsApi.changePlan).toHaveBeenCalledTimes(1);
  });

  it('does not start while a checkout is in flight (and vice versa)', async () => {
    subscriptionsApi.subscribe.mockReturnValue(new Promise(() => {}));
    const store = makeStore();
    store.dispatch(subscribe({ planCode: 'MEMBER_YEARLY' }));

    await expect(runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_YEARLY' })).resolves.toEqual({
      status: 'skipped',
    });
    expect(subscriptionsApi.changePlan).not.toHaveBeenCalled();
  });

  it.each([
    'SUBSCRIPTION_ALREADY_ACTIVE',
    'NO_ACTIVE_SUBSCRIPTION',
    'SUBSCRIPTION_NOT_ACTIVE',
    'PAYMENT_METHOD_UPDATE_REQUIRED',
    'NOTHING_TO_RESUME',
    'SUBSCRIPTION_ENDED',
  ])('keeps %s and reloads the subscription without touching access', async (code) => {
    subscriptionsApi.changePlan.mockRejectedValue(billingError(409, code));
    subscriptionsApi.getMySubscription.mockResolvedValue(MONTHLY);
    const store = makeStore();
    const entitlementsBefore = subs(store).entitlements;

    const outcome = await runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_YEARLY' });

    expect(outcome.status).toBe('failed');
    expect(subscriptionsApi.getMySubscription).toHaveBeenCalledTimes(1);
    expect(subscriptionsApi.getEntitlements).not.toHaveBeenCalled();
    const state = subs(store);
    expect(state.planChangeError).toMatchObject({ code, status: 409 });
    expect(state.planChange).toBeNull();
    expect(state.entitlements).toBe(entitlementsBefore);
    expect(state.error).toBeNull();
    expect(state.checkoutError).toBeNull();
  });

  it.each([
    ['PLAN_UNAVAILABLE', 400, 'plans'],
    ['PLAN_FAMILY_MISMATCH', 400, null],
    ['SUBSCRIPTION_NOT_APPLICABLE', 403, null],
    ['SUBSCRIPTION_OUT_OF_SYNC', 409, null],
  ])('handles %s', async (code, status, reload) => {
    subscriptionsApi.changePlan.mockRejectedValue(billingError(status, code));
    subscriptionsApi.getPlans.mockResolvedValue({ plans: [] });
    const store = makeStore();

    const { message } = await runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_YEARLY' });

    expect(message).toBe(resolvePlanChangeError({ code }).message);
    expect(subscriptionsApi.getPlans).toHaveBeenCalledTimes(reload === 'plans' ? 1 : 0);
    expect(subscriptionsApi.getMySubscription).not.toHaveBeenCalled();
  });

  it('reports a network failure with the API message', async () => {
    subscriptionsApi.changePlan.mockRejectedValue({ status: 0, code: 'NETWORK_ERROR', message: 'Network error' });
    const store = makeStore();

    const { message } = await runPlanChange({ dispatch: store.dispatch, planCode: 'MEMBER_YEARLY' });

    expect(message).toBe('Network error');
    expect(subs(store)).toMatchObject({ saving: false, planChangeError: { code: null } });
  });
});
