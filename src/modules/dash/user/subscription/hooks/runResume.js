import {
  fetchEntitlements,
  fetchMySubscription,
  fetchPlans,
  resumeSubscription,
} from '@/features/dash/user/subscriptions';
import { fetchUserProfile } from '@/features/dash/user/profile';
import { BILLING_REFRESH } from '../utils/billingErrors';
import { uiText } from '@/i18n';
import { resolveResumeError, resumeOutcome } from '../utils/resume';

/**
 * Undo a scheduled cancellation, then reload subscription, entitlements and
 * profile from the backend. Nothing is granted before that reload.
 *
 * @returns {Promise<{ status: 'done' | 'failed' | 'skipped', outcome?: object, message?: string }>}
 *   `skipped` — another subscription change is in flight or nothing is scheduled.
 *   `failed` — the refusal is in `state.userSubscriptions.resumeError`.
 */
export async function runResume({ dispatch }) {
  const result = await dispatch(resumeSubscription());

  if (resumeSubscription.fulfilled.match(result)) {
    dispatch(fetchMySubscription());
    dispatch(fetchEntitlements({ force: true }));
    dispatch(fetchUserProfile());
    return { status: 'done', outcome: resumeOutcome(result.payload, uiText) };
  }

  if (result.meta?.condition) return { status: 'skipped' };

  const { message, refresh } = resolveResumeError(result.payload, uiText);
  if (refresh === BILLING_REFRESH.SUBSCRIPTION) {
    dispatch(fetchMySubscription());
    dispatch(fetchUserProfile());
  }
  if (refresh === BILLING_REFRESH.PLANS) dispatch(fetchPlans());
  return { status: 'failed', message };
}
