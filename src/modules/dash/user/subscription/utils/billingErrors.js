import { SUBSCRIPTION_ERROR_CODES as CODES } from '@/features/dash/user/subscriptions';
import { formatDate } from '@/shared/utils/dates/date';

/** What to reload after a refused billing action so the page matches the backend again. */
export const BILLING_REFRESH = { SUBSCRIPTION: 'subscription', PLANS: 'plans' };

export const untilDate = (value) => {
  const formatted = formatDate(value, { format: 'short', locale: 'en-GB' });
  return formatted ? ` until ${formatted}` : '';
};

export const refreshSubscription = (message) => ({ message, refresh: BILLING_REFRESH.SUBSCRIPTION });

/** Guidance shared by every billing action, keyed by backend billing code. */
const SHARED = {
  [CODES.PAYMENT_METHOD_UPDATE_REQUIRED]: () =>
    refreshSubscription("Your last payment didn't go through. Update your payment method to restore access."),
  [CODES.NOTHING_TO_RESUME]: () => refreshSubscription("There's no scheduled cancellation to undo."),
  [CODES.SUBSCRIPTION_ENDED]: () =>
    refreshSubscription('This subscription has already ended. Start a new subscription instead.'),
  [CODES.PLAN_UNAVAILABLE]: () => ({
    message: "This plan isn't available right now. Please choose another plan.",
    refresh: BILLING_REFRESH.PLANS,
  }),
  [CODES.PLAN_FAMILY_MISMATCH]: () => ({ message: "This plan isn't available for your account type.", refresh: null }),
  [CODES.SUBSCRIPTION_NOT_APPLICABLE]: () => ({
    message: "This plan isn't available for your account type.",
    refresh: null,
  }),
  [CODES.SUBSCRIPTION_OUT_OF_SYNC]: () => ({
    message: "Your billing records need attention before this can be done. Please contact support.",
    refresh: null,
  }),
};

/**
 * `{ message, refresh }` for a refused billing request: the action's own
 * guidance first, then the shared guidance, then the backend message. A 404
 * (plan not found) reloads the plans.
 */
export const resolveBillingError = (error, actionGuidance, fallbackMessage) => {
  const code = error?.code ?? null;
  const resolve = (code && (actionGuidance[code] || SHARED[code])) || null;
  if (resolve) return resolve(error);
  return {
    message: error?.message || fallbackMessage,
    refresh: error?.status === 404 ? BILLING_REFRESH.PLANS : null,
  };
};
