import {
  cancelSubscription,
  fetchEntitlements,
  fetchMySubscription,
  fetchPlans,
} from '@/features/dash/user/subscriptions';
import { fetchUserProfile } from '@/features/dash/user/profile';
import { BILLING_REFRESH } from '../utils/billingErrors';
import { uiText } from '@/i18n';
import { cancellationOutcome, resolveCancelError } from '../utils/cancellation';

/**
 * Cancel the subscription, then reload subscription, entitlements and profile
 * from the backend. Access is never revoked before that reload.
 *
 * @returns {Promise<{ status: 'done' | 'failed' | 'skipped', outcome?: object, message?: string }>}
 *   `skipped` — another subscription change is in flight or a cancellation is already scheduled.
 *   `failed` — the refusal is in `state.userSubscriptions.cancelError`.
 */
export async function runCancellation({ dispatch }) {
  const result = await dispatch(cancelSubscription());

  if (cancelSubscription.fulfilled.match(result)) {
    dispatch(fetchMySubscription());
    dispatch(fetchEntitlements({ force: true }));
    dispatch(fetchUserProfile());
    return { status: 'done', outcome: cancellationOutcome(result.payload) };
  }

  if (result.meta?.condition) return { status: 'skipped' };

  const { message, refresh } = resolveCancelError(result.payload, uiText);
  if (refresh === BILLING_REFRESH.SUBSCRIPTION) dispatch(fetchMySubscription());
  if (refresh === BILLING_REFRESH.PLANS) dispatch(fetchPlans());
  return { status: 'failed', message };
}
