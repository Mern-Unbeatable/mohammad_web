import { fetchMySubscription, openBillingPortal } from '@/features/dash/user/subscriptions';
import { fetchUserProfile } from '@/features/dash/user/profile';
import { BILLING_REFRESH } from '../utils/billingErrors';
import { uiText } from '@/i18n';
import {
  BILLING_PORTAL_NO_URL_MESSAGE,
  isSafePortalUrl,
  resolveBillingPortalError,
} from '../utils/billingPortal';

/**
 * Create a Stripe Customer Portal session and hand its URL to `redirect`.
 * Opening the portal changes nothing about the subscription or access, so
 * nothing is reloaded on success (the portal returns to /subscription, which
 * loads fresh state). Only a URL the backend returned over HTTPS is followed.
 *
 * @returns {Promise<{ status: 'redirecting' | 'failed' | 'skipped', message?: string, refused?: boolean }>}
 *   `skipped` — another subscription action was already in flight.
 *   `refused` — the backend refused; the error is in `state.userSubscriptions.portalError`.
 */
export async function runBillingPortal({ dispatch, redirect }) {
  const result = await dispatch(openBillingPortal());

  if (openBillingPortal.fulfilled.match(result)) {
    const url = result.payload?.url;
    if (!isSafePortalUrl(url)) {
      return { status: 'failed', message: uiText('dash.subscriptionPage.errors.portalNoUrl') || BILLING_PORTAL_NO_URL_MESSAGE, refused: false };
    }
    redirect(url);
    return { status: 'redirecting' };
  }

  if (result.meta?.condition) return { status: 'skipped' };

  const { message, refresh } = resolveBillingPortalError(result.payload, uiText);
  if (refresh === BILLING_REFRESH.SUBSCRIPTION) {
    dispatch(fetchMySubscription());
    dispatch(fetchUserProfile());
  }
  return { status: 'failed', message, refused: true };
}
