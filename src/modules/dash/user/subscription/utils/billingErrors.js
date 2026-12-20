import { SUBSCRIPTION_ERROR_CODES as CODES } from '@/features/dash/user/subscriptions';
import { formatDate } from '@/shared/utils/dates/date';
import { say } from './subscriptionCopy';

/** What to reload after a refused billing action so the page matches the backend again. */
export const BILLING_REFRESH = { SUBSCRIPTION: 'subscription', PLANS: 'plans' };

export const untilDate = (value, t, locale = 'en-GB') => {
  const formatted = formatDate(value, { format: 'short', locale });
  if (!formatted) return '';
  return say(t, 'dash.subscriptionPage.errors.until', ` until ${formatted}`, { date: formatted });
};

export const refreshSubscription = (message) => ({ message, refresh: BILLING_REFRESH.SUBSCRIPTION });

/** Guidance shared by every billing action, keyed by backend billing code. */
const sharedGuidance = (t) => ({
  [CODES.PAYMENT_METHOD_UPDATE_REQUIRED]: () =>
    refreshSubscription(say(t, 'dash.subscriptionPage.errors.paymentUpdate', "Your last payment didn't go through. Update your payment method to restore access.")),
  [CODES.NOTHING_TO_RESUME]: () =>
    refreshSubscription(say(t, 'dash.subscriptionPage.errors.nothingToResume', "There's no scheduled cancellation to undo.")),
  [CODES.SUBSCRIPTION_ENDED]: () =>
    refreshSubscription(say(t, 'dash.subscriptionPage.errors.endedStartNew', 'This subscription has already ended. Start a new subscription instead.')),
  [CODES.PLAN_UNAVAILABLE]: () => ({
    message: say(t, 'dash.subscriptionPage.errors.planUnavailable', "This plan isn't available right now. Please choose another plan."),
    refresh: BILLING_REFRESH.PLANS,
  }),
  [CODES.PLAN_FAMILY_MISMATCH]: () => ({
    message: say(t, 'dash.subscriptionPage.errors.planAccount', "This plan isn't available for your account type."),
    refresh: null,
  }),
  [CODES.SUBSCRIPTION_NOT_APPLICABLE]: () => ({
    message: say(t, 'dash.subscriptionPage.errors.planAccount', "This plan isn't available for your account type."),
    refresh: null,
  }),
  [CODES.SUBSCRIPTION_OUT_OF_SYNC]: () => ({
    message: say(t, 'dash.subscriptionPage.errors.billingAttention', 'Your billing records need attention before this can be done. Please contact support.'),
    refresh: null,
  }),
});

/**
 * `{ message, refresh }` for a refused billing request: the action's own
 * guidance first, then the shared guidance, then the backend message. A 404
 * (plan not found) reloads the plans.
 */
export const resolveBillingError = (error, actionGuidance, fallbackMessage, t) => {
  const code = error?.code ?? null;
  const shared = sharedGuidance(t);
  const resolve = (code && (actionGuidance[code] || shared[code])) || null;
  if (resolve) return resolve(error);
  return {
    message: error?.message || fallbackMessage,
    refresh: error?.status === 404 ? BILLING_REFRESH.PLANS : null,
  };
};
