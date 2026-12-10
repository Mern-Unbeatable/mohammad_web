import {
  PLAN_CHANGE_STATUS,
  SUBSCRIPTION_ERROR_CODES as CODES,
} from '@/features/dash/user/subscriptions';
import { refreshSubscription, resolveBillingError } from './billingErrors';
import { isSafeCheckoutUrl } from './checkout';

export const PLAN_CHANGE_FAILED_MESSAGE = 'Your plan could not be changed. Please try again.';

const PLAN_CHANGE_GUIDANCE = {
  [CODES.SUBSCRIPTION_ALREADY_ACTIVE]: () => refreshSubscription("You're already on this plan."),
  [CODES.NO_ACTIVE_SUBSCRIPTION]: () =>
    refreshSubscription("You don't have an active paid subscription to change. Start a subscription instead."),
  [CODES.SUBSCRIPTION_NOT_ACTIVE]: () =>
    refreshSubscription('Your subscription is no longer active. Start a new subscription to continue.'),
};

/**
 * User-facing guidance for a refused `POST /subscriptions/change-plan`.
 *
 * @returns {{ message: string, refresh: string | null }}
 */
export const resolvePlanChangeError = (error) =>
  resolveBillingError(error, PLAN_CHANGE_GUIDANCE, PLAN_CHANGE_FAILED_MESSAGE);

const formatMoney = (amount, currency) => {
  try {
    return new Intl.NumberFormat('en-IE', { style: 'currency', currency: currency || 'EUR' }).format(amount);
  } catch {
    return `${currency || '€'} ${amount.toFixed(2)}`;
  }
};

/**
 * What a monthly ↔ yearly switch billed, from the invoice Stripe created: the
 * billing period restarts today, unused time on the old plan is credited and
 * the new plan is charged. Amounts are only quoted when the backend sent them.
 */
export const intervalChangeBilling = (invoice) => {
  if (!invoice) return 'Your billing period restarts today.';
  const { amountDue, currency, creditBalance } = invoice;
  if (amountDue > 0) {
    return `Your billing period restarts today and ${formatMoney(amountDue, currency)} was charged, after crediting the unused time on your previous plan.`;
  }
  return creditBalance > 0
    ? `Your billing period restarts today. The unused time on your previous plan covered the new price, so nothing was charged and ${formatMoney(creditBalance, currency)} credit stays on your account.`
    : 'Your billing period restarts today. The unused time on your previous plan covered the new price, so nothing was charged.';
};

/** Success toast for an applied change or resume; null when payment is still required. */
export const planChangeSuccessMessage = (change, planLabel = 'your new plan') => {
  if (change?.status === PLAN_CHANGE_STATUS.RESUMED) {
    return `Your ${planLabel} plan will continue — the scheduled cancellation was undone.`;
  }
  if (change?.status !== PLAN_CHANGE_STATUS.APPLIED) return null;
  if (change.proration === 'interval_change') {
    return `Switched to ${planLabel}. ${intervalChangeBilling(change.invoice)}`;
  }
  if (change.proration === 'invoiced_now') {
    return `Switched to ${planLabel}. The prorated difference has been charged.`;
  }
  if (change.proration === 'credited_next_invoice') {
    return `Switched to ${planLabel}. Unused time is credited to your next invoice.`;
  }
  return `Switched to ${planLabel}.`;
};

/**
 * Notice for a change that waits for payment: the current plan stays active
 * until the invoice is paid. `invoiceUrl` is only kept when it is a safe https URL.
 */
export const pendingPaymentNotice = (planChange, planLabel = 'the new plan') => {
  if (planChange?.status !== PLAN_CHANGE_STATUS.PAYMENT_REQUIRED) return null;
  const invoiceUrl = isSafeCheckoutUrl(planChange.invoiceUrl) ? planChange.invoiceUrl : null;
  return {
    tone: 'warning',
    text: invoiceUrl
      ? `Complete the payment to switch to ${planLabel}. Your current plan stays active until then.`
      : `Payment is needed to switch to ${planLabel}. Check your email for the invoice — your current plan stays active until it is paid.`,
    link: invoiceUrl ? { href: invoiceUrl, label: 'Pay invoice' } : null,
  };
};
