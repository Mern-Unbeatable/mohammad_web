import { SUBSCRIPTION_ERROR_CODES as CODES } from '@/features/dash/user/subscriptions';
import { BILLING_REFRESH, resolveBillingError } from './billingErrors';
import { isSafeCheckoutUrl } from './checkout';
import { say } from './subscriptionCopy';

export const BILLING_PORTAL_FAILED_MESSAGE = 'The billing portal could not be opened. Please try again.';
export const BILLING_PORTAL_NO_URL_MESSAGE = 'The billing portal link was not valid. Please try again.';

/** Same rule as Checkout: only an absolute HTTPS URL returned by the backend is followed. */
export const isSafePortalUrl = isSafeCheckoutUrl;

const portalGuidance = (t) => ({
  [CODES.NO_BILLING_ACCOUNT]: () => ({
    message: say(
      t,
      'dash.subscriptionPage.errors.noBillingAccount',
      "You don't have a billing account yet. Billing management is available after your first paid subscription.",
    ),
    refresh: null,
  }),
});

/**
 * User-facing guidance for a refused `POST /subscriptions/billing-portal`.
 * Billing-code errors use their own or the shared guidance; the code-less
 * refusals (400 Stripe not configured, 404 no subscription) show the backend
 * message, and a 404 reloads the subscription.
 *
 * @returns {{ message: string, refresh: string | null }}
 */
export const resolveBillingPortalError = (error, t) => {
  const resolved = resolveBillingError(
    error,
    portalGuidance(t),
    say(t, 'dash.subscriptionPage.errors.portalFailed', BILLING_PORTAL_FAILED_MESSAGE),
    t,
  );
  // The generic 404 rule reloads the plans; here the missing record is the subscription.
  if (!error?.code && error?.status === 404) {
    return { message: resolved.message, refresh: BILLING_REFRESH.SUBSCRIPTION };
  }
  return resolved;
};
