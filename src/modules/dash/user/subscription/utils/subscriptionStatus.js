import { SUBSCRIPTION_STATUS } from '../constant/constants';
import { toApiPlan } from './plans';
import { formatDate } from '@/shared/utils/dates/date';

const { TRIAL, ACTIVE, PAST_DUE, CANCELLED, EXPIRED } = SUBSCRIPTION_STATUS;

const formatAccessDate = (value) => formatDate(value, { format: 'short', locale: 'en-GB' });

const LEGACY_PAID_PLANS = new Set(['MONTHLY', 'YEARLY']);

/** What the plan card's main button does for the selected plan. */
export const PLAN_ACTION = {
  CURRENT: 'current',
  /** Same plan while a resumable cancellation is scheduled — undone with `POST /subscriptions/resume`. */
  KEEP: 'keep',
  CHANGE: 'change',
  CHECKOUT: 'checkout',
};

/** Paid plans carry a catalogue code (legacy payloads: MONTHLY / YEARLY); trials have neither. */
const hasPaidPlan = (sub) =>
  Boolean(sub?.planCode) || LEGACY_PAID_PLANS.has(String(sub?.plan || '').toUpperCase());

/** A paid plan that still bills or runs until period end, so it is changed in place. */
export const hasLivePaidPlan = (sub) =>
  hasPaidPlan(sub) && (sub.status === ACTIVE || (Boolean(sub.cancelAtPeriodEnd) && sub.isActive !== false));

/** Same plan by backend code when both sides have one, else by billing interval. */
const isSamePlan = (sub, cycle, plan) =>
  sub?.planCode && plan?.code
    ? sub.planCode === plan.code
    : String(sub?.plan || '').toUpperCase() === toApiPlan(cycle);

/** The backend marks Stripe-billed subscriptions with this payment method (it never exposes the Stripe id). */
const STRIPE_PAYMENT_METHOD = 'stripe';

/**
 * Whether the member can undo a scheduled cancellation: the backend reports a
 * cancellation scheduled on a paid subscription that still has access, billed
 * through Stripe (the only kind `POST /subscriptions/resume` accepts). Past due,
 * expired and unbilled subscriptions never qualify. The backend still has the
 * last word (`NOTHING_TO_RESUME`).
 */
export const canResume = (sub) =>
  sub?.status === CANCELLED &&
  Boolean(sub.cancelAtPeriodEnd) &&
  sub.isActive !== false &&
  hasPaidPlan(sub) &&
  isStripeBilled(sub);

/** `paymentMethod` as the backend reports it, lower-cased; Stripe-billed subscriptions only. */
export const isStripeBilled = (sub) =>
  String(sub?.paymentMethod || '').toLowerCase() === STRIPE_PAYMENT_METHOD;

/**
 * Whether the member has a Stripe billing account to manage. The backend
 * (`POST /subscriptions/billing-portal`) only needs the account's Stripe
 * customer, whatever the subscription status, and never exposes the customer
 * id; a Stripe sync (which creates it) is what sets `paymentMethod: "Stripe"`.
 * So active, scheduled-cancellation, past-due and expired Stripe members
 * qualify, while trials and manually activated plans do not. The backend still
 * has the last word (`NO_BILLING_ACCOUNT`).
 */
export const canManageBilling = (sub) => Boolean(sub) && isStripeBilled(sub);

export const planActionFor = (sub, cycle, plan) => {
  if (!hasLivePaidPlan(sub)) return PLAN_ACTION.CHECKOUT;
  if (isSamePlan(sub, cycle, plan)) {
    return canResume(sub) ? PLAN_ACTION.KEEP : PLAN_ACTION.CURRENT;
  }
  return PLAN_ACTION.CHANGE;
};

/** Active, not cancelling, and already on the selected plan. */
export const isAlreadyOnPlan = (sub, cycle, plan) =>
  sub?.status === ACTIVE && !sub?.cancelAtPeriodEnd && isSamePlan(sub, cycle, plan);

export const canCancel = (sub) =>
  sub?.status === ACTIVE ||
  sub?.status === TRIAL ||
  sub?.status === PAST_DUE ||
  (sub?.status === CANCELLED && sub?.cancelAtPeriodEnd);

/** The Cancel button only shows for a running trial or membership. */
export const showCancelButton = (sub) =>
  (sub?.status === ACTIVE || sub?.status === TRIAL || sub?.status === PAST_DUE) &&
  !sub?.cancelAtPeriodEnd;

export const hasMembershipEnded = (sub) =>
  sub?.status === EXPIRED || (sub?.status === CANCELLED && !sub?.isActive);

export const subscribeLabel = ({ sub, cycle, plan }) => {
  switch (planActionFor(sub, cycle, plan)) {
    case PLAN_ACTION.CURRENT:
      return 'Current plan';
    case PLAN_ACTION.KEEP:
      return 'Resume subscription';
    case PLAN_ACTION.CHANGE:
      return `Switch to ${plan?.label || 'plan'}`;
    default:
      return plan?.subscribeLabel;
  }
};

/** Banner `{ tone, icon, text }` for the current subscription, or null. */
export const statusBanner = (sub, trialDaysLeft) => {
  if (!sub) return null;
  const { status, cancelAtPeriodEnd, accessEndsAt, plan, checkoutPending } = sub;

  if (status === TRIAL && trialDaysLeft > 0) {
    if (checkoutPending) {
      return {
        tone: 'warning',
        icon: 'clock',
        text: 'Your plan will activate once confirmed',
      };
    }
    return {
      tone: 'warning',
      icon: 'clock',
      text: `Free for 1 Year ends in ${trialDaysLeft} days`,
    };
  }
  if (status === ACTIVE && !cancelAtPeriodEnd) {
    return {
      tone: 'success',
      text: `Active · ${plan === 'YEARLY' ? 'Yearly' : 'Monthly'} membership`,
    };
  }
  if (status === PAST_DUE && cancelAtPeriodEnd) {
    return { tone: 'danger', text: 'Payment overdue · cancellation scheduled' };
  }
  if (status === PAST_DUE) {
    return {
      tone: 'danger',
      text: 'Payment problem — update your payment method to restore access',
    };
  }
  if (status === CANCELLED && cancelAtPeriodEnd) {
    return {
      tone: 'warning',
      text: `Cancels at period end${
        accessEndsAt ? ` · access until ${formatAccessDate(accessEndsAt)}` : ''
      }`,
    };
  }
  if (status === EXPIRED || status === CANCELLED) {
    return {
      tone: 'danger',
      text: status === EXPIRED ? 'Membership expired' : 'Membership cancelled',
    };
  }
  return null;
};
