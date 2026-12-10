import { SUBSCRIPTION_ERROR_CODES as CODES } from '@/features/dash/user/subscriptions';
import { BILLING_REFRESH, refreshSubscription, resolveBillingError, untilDate } from './billingErrors';

export const CHECKOUT_FAILED_MESSAGE = 'Checkout could not be started. Please try again.';

/** What to reload after a refused checkout so the page matches the backend again. */
export const CHECKOUT_REFRESH = BILLING_REFRESH;

const CHECKOUT_GUIDANCE = {
  [CODES.SUBSCRIPTION_ALREADY_ACTIVE]: () => refreshSubscription("You're already subscribed to this plan."),
  [CODES.SUBSCRIPTION_RESUME_AVAILABLE]: (error) =>
    refreshSubscription(
      `Your subscription is still active${untilDate(error.accessEndsAt)}. Resume it instead of starting a new one.`,
    ),
  [CODES.PLAN_CHANGE_REQUIRED]: () =>
    refreshSubscription('You already have an active subscription. Change your plan instead of starting a new one.'),
  [CODES.CHECKOUT_IN_PROGRESS]: () => ({
    message: 'A checkout is already in progress. Complete it in your other tab, or try again in a few minutes.',
    refresh: null,
  }),
};

/**
 * User-facing guidance for a refused `POST /subscriptions/subscribe`, keyed by
 * the backend billing code. Account-state conflicts (409) mean the page was
 * out of date, so they also ask for a subscription refresh.
 *
 * @returns {{ message: string, refresh: string | null }}
 */
export const resolveCheckoutError = (error) =>
  resolveBillingError(error, CHECKOUT_GUIDANCE, CHECKOUT_FAILED_MESSAGE);

/** Only follow an absolute HTTPS URL from the backend (never `javascript:` and the like). */
export const isSafeCheckoutUrl = (url) => {
  if (typeof url !== 'string' || !url) return false;
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
};
