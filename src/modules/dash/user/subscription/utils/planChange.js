import {
  PLAN_CHANGE_STATUS,
  SUBSCRIPTION_ERROR_CODES as CODES,
} from '@/features/dash/user/subscriptions';
import { refreshSubscription, resolveBillingError } from './billingErrors';
import { isSafeCheckoutUrl } from './checkout';
import { say } from './subscriptionCopy';

export const PLAN_CHANGE_FAILED_MESSAGE = 'Your plan could not be changed. Please try again.';

const planChangeGuidance = (t) => ({
  [CODES.SUBSCRIPTION_ALREADY_ACTIVE]: () =>
    refreshSubscription(say(t, 'dash.subscriptionPage.errors.alreadyOnPlan', "You're already on this plan.")),
  [CODES.NO_ACTIVE_SUBSCRIPTION]: () =>
    refreshSubscription(
      say(t, 'dash.subscriptionPage.errors.noPaidToChange', "You don't have an active paid subscription to change. Start a subscription instead."),
    ),
  [CODES.SUBSCRIPTION_NOT_ACTIVE]: () =>
    refreshSubscription(
      say(t, 'dash.subscriptionPage.errors.noLongerActive', 'Your subscription is no longer active. Start a new subscription to continue.'),
    ),
});

/**
 * User-facing guidance for a refused `POST /subscriptions/change-plan`.
 *
 * @returns {{ message: string, refresh: string | null }}
 */
export const resolvePlanChangeError = (error, t) =>
  resolveBillingError(
    error,
    planChangeGuidance(t),
    say(t, 'dash.subscriptionPage.errors.changeFailed', PLAN_CHANGE_FAILED_MESSAGE),
    t,
  );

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
export const intervalChangeBilling = (invoice, t) => {
  if (!invoice) return say(t, 'dash.subscriptionPage.notice.intervalRestart', 'Your billing period restarts today.');
  const { amountDue, currency, creditBalance } = invoice;
  if (amountDue > 0) {
    const amount = formatMoney(amountDue, currency);
    return say(
      t,
      'dash.subscriptionPage.notice.intervalCharged',
      `Your billing period restarts today and ${amount} was charged, after crediting the unused time on your previous plan.`,
      { amount },
    );
  }
  if (creditBalance > 0) {
    const amount = formatMoney(creditBalance, currency);
    return say(
      t,
      'dash.subscriptionPage.notice.intervalCredit',
      `Your billing period restarts today. The unused time on your previous plan covered the new price, so nothing was charged and ${amount} credit stays on your account.`,
      { amount },
    );
  }
  return say(
    t,
    'dash.subscriptionPage.notice.intervalCovered',
    'Your billing period restarts today. The unused time on your previous plan covered the new price, so nothing was charged.',
  );
};

/** Success toast for an applied change or resume; null when payment is still required. */
export const planChangeSuccessMessage = (change, planLabel = 'your new plan', t) => {
  const plan = planLabel || say(t, 'dash.subscriptionPage.yourNewPlan', 'your new plan');
  if (change?.status === PLAN_CHANGE_STATUS.RESUMED) {
    return say(
      t,
      'dash.subscriptionPage.notice.switchedResume',
      `Your ${plan} plan will continue — the scheduled cancellation was undone.`,
      { plan },
    );
  }
  if (change?.status !== PLAN_CHANGE_STATUS.APPLIED) return null;
  if (change.proration === 'interval_change') {
    const billing = intervalChangeBilling(change.invoice, t);
    return say(t, 'dash.subscriptionPage.notice.switchedInterval', `Switched to ${plan}. ${billing}`, { plan, billing });
  }
  if (change.proration === 'invoiced_now') {
    return say(t, 'dash.subscriptionPage.notice.switchedInvoiced', `Switched to ${plan}. The prorated difference has been charged.`, { plan });
  }
  if (change.proration === 'credited_next_invoice') {
    return say(t, 'dash.subscriptionPage.notice.switchedCredited', `Switched to ${plan}. Unused time is credited to your next invoice.`, { plan });
  }
  return say(t, 'dash.subscriptionPage.notice.switched', `Switched to ${plan}.`, { plan });
};

/**
 * Notice for a change that waits for payment: the current plan stays active
 * until the invoice is paid. `invoiceUrl` is only kept when it is a safe https URL.
 */
export const pendingPaymentNotice = (planChange, planLabel = 'the new plan', t) => {
  if (planChange?.status !== PLAN_CHANGE_STATUS.PAYMENT_REQUIRED) return null;
  const invoiceUrl = isSafeCheckoutUrl(planChange.invoiceUrl) ? planChange.invoiceUrl : null;
  const plan = planLabel || say(t, 'dash.subscriptionPage.theNewPlan', 'the new plan');
  return {
    tone: 'warning',
    text: invoiceUrl
      ? say(t, 'dash.subscriptionPage.notice.pendingPay', `Complete the payment to switch to ${plan}. Your current plan stays active until then.`, { plan })
      : say(
          t,
          'dash.subscriptionPage.notice.pendingEmail',
          `Payment is needed to switch to ${plan}. Check your email for the invoice — your current plan stays active until it is paid.`,
          { plan },
        ),
    link: invoiceUrl ? { href: invoiceUrl, label: say(t, 'dash.subscriptionPage.notice.payInvoice', 'Pay invoice') } : null,
  };
};
