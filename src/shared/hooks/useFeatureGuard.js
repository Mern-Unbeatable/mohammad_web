import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { toast } from 'react-hot-toast';
import {
  entitlementDenied,
  getDeniedFeature,
  getSubscriptionErrorCode,
  isFeatureDenial,
  selectSubscriptionStatus,
} from '@/features/dash/user/subscriptions';
import { getDenialCopy } from '@/shared/constants/subscriptionDenials';
import { PRICING_PATH } from '@/shared/constants/subscriptionAccess';
import { useFeatureAccess } from './useFeatureAccess';

/**
 * Action-level access for one feature: `guard(handler)` runs the handler when
 * the backend allows the feature, otherwise explains why (or calls `onDenied`).
 */
export const useFeatureGuard = (feature, { onDenied } = {}) => {
  const access = useFeatureAccess(feature);
  const navigate = useNavigate();

  const notifyDenied = useCallback(() => {
    if (onDenied) return onDenied(access);
    toast.error(access.copy?.message, { id: `feature-denied-${feature}` });
    return undefined;
  }, [access, feature, onDenied]);

  const guard = useCallback(
    (handler) =>
      (...args) =>
        access.allowed ? handler(...args) : notifyDenied(),
    [access.allowed, notifyDenied],
  );

  const openPricing = useCallback(
    () => navigate(access.copy?.ctaPath || PRICING_PATH),
    [access.copy, navigate],
  );

  return { ...access, guard, openPricing };
};

/**
 * Handles a 403 from a feature gate returned by any API call: locks the denied
 * feature in the shared state (and refreshes all decisions) and tells the user.
 * Returns true when the error was a feature denial, so callers can skip their
 * generic error toast.
 */
export const useFeatureDenialHandler = () => {
  const dispatch = useDispatch();
  const status = useSelector(selectSubscriptionStatus);

  return useCallback(
    (err) => {
      if (!isFeatureDenial(err)) return false;
      const code = getSubscriptionErrorCode(err);
      const feature = getDeniedFeature(err);
      dispatch(entitlementDenied({ feature, code }));
      toast.error(getDenialCopy(code, { status }).message, {
        id: `feature-denied-${feature || code}`,
      });
      return true;
    },
    [dispatch, status],
  );
};

export default useFeatureGuard;
