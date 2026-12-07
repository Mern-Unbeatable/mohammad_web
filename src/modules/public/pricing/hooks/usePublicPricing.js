import { useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '@/modules/auth';
import { clearSubscriptionsError, fetchPlans, toPlanComparison } from '@/features/dash/user/subscriptions';
import { useBillingCycle } from '@/modules/dash/user/subscription/hooks/useBillingCycle';
import { SUBSCRIPTION_PATH } from '@/modules/dash/user/subscription/constant/constants';
import {
  planFeatures,
  subscriptionPlanLink,
  toComparisonRows,
  toPlanOptions,
  toPricingTiers,
} from '@/modules/dash/user/subscription/utils/plans';
import { pricingAction } from '../utils/pricingAction';

/**
 * Public plans. With several member tiers: one card per tier and a feature
 * comparison. With a single plan: the billing-cycle toggle. No checkout here.
 */
export const usePublicPricing = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useAuth();
  const { plans, plansLoading, error } = useSelector((state) => state.userSubscriptions);
  const planOptions = useMemo(() => toPlanOptions(plans), [plans]);
  const [cycle, setCycle] = useBillingCycle({ planOptions, subscriptionPlan: null });
  const action = pricingAction(auth);
  // Members land on their subscription page with the plan they picked here already selected.
  const planLink = (tier, period) =>
    action.to === SUBSCRIPTION_PATH ? subscriptionPlanLink(SUBSCRIPTION_PATH, tier, period) : action.to;

  const comparison = useMemo(() => toPlanComparison(plans), [plans]);
  const tiers = useMemo(() => toPricingTiers(plans, comparison), [plans, comparison]);
  const multiTier = tiers.length > 1;
  const rows = useMemo(
    () => (multiTier ? toComparisonRows(comparison, tiers.map((tier) => tier.tier)) : []),
    [multiTier, comparison, tiers],
  );

  const load = useCallback(() => {
    dispatch(clearSubscriptionsError());
    dispatch(fetchPlans());
  }, [dispatch]);

  useEffect(load, [load]);

  const plan = planOptions?.[cycle];
  return {
    loading: plansLoading && !planOptions,
    error: planOptions ? null : error,
    retry: load,
    planOptions,
    plan,
    features: planFeatures(plans, plan),
    cycle,
    setCycle,
    multiTier,
    tiers,
    rows,
    trialDays: Number.isInteger(plans?.trialDays) ? plans.trialDays : null,
    actionLabel: action.label,
    onAction: () => navigate(planLink(null, plan?.period)),
    onChooseTier: (tier) => navigate(planLink(tier?.tier)),
  };
};
