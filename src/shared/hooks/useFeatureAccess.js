import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  ACCESS_STATUS,
  resolveFeatureAccess,
  selectSubscriptionStatus,
} from '@/features/dash/user/subscriptions';
import { getDenialCopy } from '@/shared/constants/subscriptionDenials';
import { useEntitlements } from './useEntitlements';

/**
 * Access to one backend feature for the signed-in account.
 *
 * `allowed` stays true while decisions load or if they could not be loaded —
 * the backend still refuses the request (403) when access is really missing.
 * `copy` explains a denial (title, message, call to action).
 */
export const useFeatureAccess = (feature) => {
  const { entitlements, loading, error, refresh } = useEntitlements();
  const subscriptionStatus = useSelector(selectSubscriptionStatus);
  const planCode = useSelector(
    (state) => state.userSubscriptions?.entitlements?.subscription?.planCode ?? null,
  );

  return useMemo(() => {
    const access = resolveFeatureAccess({ entitlements, loading, error }, feature);
    return {
      ...access,
      feature,
      denied: !access.allowed,
      loading: access.status === ACCESS_STATUS.LOADING,
      error: access.status === ACCESS_STATUS.ERROR ? error : null,
      subscriptionStatus,
      copy: access.allowed ? null : getDenialCopy(access.code, { status: subscriptionStatus, planCode }),
      refresh,
    };
  }, [entitlements, loading, error, feature, subscriptionStatus, planCode, refresh]);
};

export default useFeatureAccess;
