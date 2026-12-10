import { describe, expect, it } from 'vitest';
import {
  PLAN_ACTION,
  canCancel,
  hasLivePaidPlan,
  hasMembershipEnded,
  isAlreadyOnPlan,
  planActionFor,
  showCancelButton,
  statusBanner,
  subscribeLabel,
} from '../utils/subscriptionStatus';

const monthlyPlan = { code: 'MEMBER_MONTHLY', label: 'Monthly', subscribeLabel: 'Subscribe monthly' };
const yearlyPlan = { code: 'MEMBER_YEARLY', label: 'Yearly', subscribeLabel: 'Subscribe yearly' };
const paidMonthly = { status: 'ACTIVE', isActive: true, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY' };

describe('plan action', () => {
  it('starts checkout without a live paid plan', () => {
    for (const sub of [
      null,
      { status: 'TRIAL', isActive: true, plan: 'FREE', planCode: null },
      { status: 'EXPIRED', isActive: false, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY' },
      { status: 'CANCELLED', isActive: false, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY' },
      { status: 'PAST_DUE', isActive: false, plan: 'MONTHLY', planCode: 'MEMBER_MONTHLY' },
    ]) {
      expect(planActionFor(sub, 'yearly', yearlyPlan)).toBe(PLAN_ACTION.CHECKOUT);
    }
  });

  it('changes a live paid plan in place', () => {
    expect(hasLivePaidPlan(paidMonthly)).toBe(true);
    expect(planActionFor(paidMonthly, 'yearly', yearlyPlan)).toBe(PLAN_ACTION.CHANGE);
    expect(planActionFor(paidMonthly, 'monthly', monthlyPlan)).toBe(PLAN_ACTION.CURRENT);
  });

  it('offers resume for the same plan while a resumable cancellation is scheduled', () => {
    const cancelling = { ...paidMonthly, status: 'CANCELLED', cancelAtPeriodEnd: true, paymentMethod: 'Stripe' };
    expect(planActionFor(cancelling, 'monthly', monthlyPlan)).toBe(PLAN_ACTION.KEEP);
    expect(planActionFor(cancelling, 'yearly', yearlyPlan)).toBe(PLAN_ACTION.CHANGE);
    expect(subscribeLabel({ sub: cancelling, cycle: 'monthly', plan: monthlyPlan })).toBe('Resume subscription');
  });

  it('does not offer resume when the scheduled cancellation cannot be undone', () => {
    const unbilled = { ...paidMonthly, status: 'CANCELLED', cancelAtPeriodEnd: true, paymentMethod: null };
    expect(planActionFor(unbilled, 'monthly', monthlyPlan)).toBe(PLAN_ACTION.CURRENT);
  });

  it('matches the current plan by backend code before the interval', () => {
    const standard = { ...paidMonthly, planCode: 'MEMBER_STANDARD_MONTHLY' };
    expect(isAlreadyOnPlan(standard, 'monthly', monthlyPlan)).toBe(false);
    expect(planActionFor(standard, 'monthly', monthlyPlan)).toBe(PLAN_ACTION.CHANGE);
    expect(isAlreadyOnPlan(paidMonthly, 'monthly', monthlyPlan)).toBe(true);
  });

  it('labels each action', () => {
    expect(subscribeLabel({ sub: paidMonthly, cycle: 'yearly', plan: yearlyPlan })).toBe('Switch to Yearly');
    expect(subscribeLabel({ sub: paidMonthly, cycle: 'monthly', plan: monthlyPlan })).toBe('Current plan');
    expect(subscribeLabel({ sub: { status: 'TRIAL', plan: 'FREE' }, cycle: 'yearly', plan: yearlyPlan })).toBe(
      'Subscribe yearly',
    );
  });
});

const active = { status: 'ACTIVE', plan: 'MONTHLY', cancelAtPeriodEnd: false };
const cancelling = { status: 'CANCELLED', plan: 'MONTHLY', cancelAtPeriodEnd: true, isActive: true };

describe('subscription status', () => {
  it('detects the current plan', () => {
    expect(isAlreadyOnPlan(active, 'monthly')).toBe(true);
    expect(isAlreadyOnPlan(active, 'yearly')).toBe(false);
    expect(isAlreadyOnPlan(cancelling, 'monthly')).toBe(false);
  });

  it('labels the subscribe button', () => {
    const plan = { label: 'Yearly', subscribeLabel: 'Start yearly' };
    expect(subscribeLabel({ sub: active, cycle: 'monthly', plan })).toBe('Current plan');
    expect(subscribeLabel({ sub: active, cycle: 'yearly', plan })).toBe('Switch to Yearly');
    expect(subscribeLabel({ sub: null, cycle: 'yearly', plan })).toBe('Start yearly');
  });

  it('allows cancelling running or cancelling memberships, but shows the button only for running ones', () => {
    expect(canCancel(cancelling)).toBe(true);
    expect(showCancelButton(cancelling)).toBe(false);
    expect(showCancelButton({ status: 'TRIAL' })).toBe(true);
    expect(canCancel({ status: 'EXPIRED' })).toBe(false);
    expect(canCancel({ status: 'PAST_DUE' })).toBe(true);
    expect(showCancelButton({ status: 'PAST_DUE' })).toBe(true);
    expect(showCancelButton({ status: 'PAST_DUE', cancelAtPeriodEnd: true })).toBe(false);
  });

  it('detects an ended membership', () => {
    expect(hasMembershipEnded({ status: 'EXPIRED' })).toBe(true);
    expect(hasMembershipEnded({ status: 'CANCELLED', isActive: false })).toBe(true);
    expect(hasMembershipEnded(cancelling)).toBe(false);
  });
});

describe('statusBanner', () => {
  it('returns nothing without a subscription or for an expired trial', () => {
    expect(statusBanner(null, 3)).toBeNull();
    expect(statusBanner({ status: 'TRIAL' }, 0)).toBeNull();
  });

  it.each([
    [{ status: 'TRIAL' }, 3, 'warning', 'Free for 1 Year ends in 3 days'],
    [{ ...active, plan: 'YEARLY' }, 0, 'success', 'Active · Yearly membership'],
    [cancelling, 0, 'warning', 'Cancels at period end'],
    [{ status: 'EXPIRED' }, 0, 'danger', 'Membership expired'],
    [{ status: 'CANCELLED' }, 0, 'danger', 'Membership cancelled'],
    [{ status: 'PAST_DUE' }, 0, 'danger', 'Payment problem — update your payment method to restore access'],
    [{ status: 'PAST_DUE', cancelAtPeriodEnd: true }, 0, 'danger', 'Payment overdue · cancellation scheduled'],
    [
      { status: 'TRIAL', checkoutPending: true },
      5,
      'warning',
      'Your plan will activate once confirmed',
    ],
  ])('%o → %s', (sub, days, tone, text) => {
    expect(statusBanner(sub, days)).toMatchObject({ tone, text });
  });

  it('adds the access end date when cancelling', () => {
    const banner = statusBanner({ ...cancelling, accessEndsAt: '2026-11-05T00:00:00Z' }, 0);
    expect(banner.text).toMatch(/^Cancels at period end · access until \d{1,2} Nov 2026$/);
  });
});
