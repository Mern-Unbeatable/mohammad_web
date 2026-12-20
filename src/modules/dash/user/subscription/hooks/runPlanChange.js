import {
  PLAN_CHANGE_STATUS,
  changePlan,
  fetchEntitlements,
  fetchMySubscription,
  fetchPlans,
} from '@/features/dash/user/subscriptions';
import { BILLING_REFRESH } from '../utils/billingErrors';
import { uiText } from '@/i18n';
import { resolvePlanChangeError } from '../utils/planChange';

/**
 * Switch the live subscription to `planCode`, then reload the subscription and
 * — when the change took effect — the account's entitlements from the backend.
 *
 * @returns {Promise<{ status: 'applied' | 'payment_required' | 'resumed' | 'failed' | 'skipped', change?: object, message?: string }>}
 *   `skipped` — another subscription change was already in flight.
 *   `failed` — the refusal is in `state.userSubscriptions.planChangeError`.
 */
export async function runPlanChange({ dispatch, planCode }) {
  const result = await dispatch(changePlan(planCode));

  if (changePlan.fulfilled.match(result)) {
    const { change } = result.payload;
    dispatch(fetchMySubscription());
    if (change.status !== PLAN_CHANGE_STATUS.PAYMENT_REQUIRED) {
      dispatch(fetchEntitlements({ force: true }));
    }
    return { status: change.status, change };
  }

  if (result.meta?.condition) return { status: 'skipped' };

  const { message, refresh } = resolvePlanChangeError(result.payload, uiText);
  if (refresh === BILLING_REFRESH.SUBSCRIPTION) dispatch(fetchMySubscription());
  if (refresh === BILLING_REFRESH.PLANS) dispatch(fetchPlans());
  return { status: 'failed', message };
}
