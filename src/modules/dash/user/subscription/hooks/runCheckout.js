import { fetchMySubscription, fetchPlans, subscribe } from '@/features/dash/user/subscriptions';
import { BILLING_REFRESH } from '../utils/billingErrors';
import { uiText } from '@/i18n';
import { CHECKOUT_FAILED_MESSAGE, isSafeCheckoutUrl, resolveCheckoutError } from '../utils/checkout';

/**
 * Start Stripe Checkout for `selection` and hand the URL to `redirect`.
 *
 * @returns {Promise<{ status: 'redirecting' | 'failed' | 'skipped', message?: string, refused?: boolean }>}
 *   `skipped` — another subscription change was already in flight.
 *   `refused` — the backend refused the checkout; the error is in `state.userSubscriptions.checkoutError`.
 */
export async function runCheckout({ dispatch, selection, redirect }) {
  const result = await dispatch(subscribe(selection));

  if (subscribe.fulfilled.match(result)) {
    const url = result.payload?.payment?.checkoutUrl;
    if (!isSafeCheckoutUrl(url)) {
      return { status: 'failed', message: uiText('dash.subscriptionPage.errors.checkoutFailed') || CHECKOUT_FAILED_MESSAGE, refused: false };
    }
    redirect(url);
    return { status: 'redirecting' };
  }

  if (result.meta?.condition) return { status: 'skipped' };

  const { message, refresh } = resolveCheckoutError(result.payload, uiText);
  if (refresh === BILLING_REFRESH.SUBSCRIPTION) dispatch(fetchMySubscription());
  if (refresh === BILLING_REFRESH.PLANS) dispatch(fetchPlans());
  return { status: 'failed', message, refused: true };
}
