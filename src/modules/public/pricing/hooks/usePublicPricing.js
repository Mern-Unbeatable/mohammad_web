import { useCallback, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '@/modules/auth';
import { clearSubscriptionsError, fetchPlans, toPlanComparison } from '@/features/dash/user/subscriptions';
import { useBillingCycle } from '@/modules/dash/user/subscription/hooks/useBillingCycle';
import { SUBSCRIPTION_PATH } from '@/modules/dash/user/subscription/constant/constants';
import {
  marketingComparisonRows,
  plansForDisplay,
} from '@/modules/dash/user/subscription/constant/demoPlans';
import {
  canonicalPlanParams,
  catalogueEntryFor,
  planFeatures,
  planKeyForTier,
  planKeyFromParams,
  readPlanParams,
  subscriptionPlanLink,
  toMemberPlanOptions,
  toPricingTiers,
  toTierPanel,
  toTierTabs,
  vatNote,
  withPlanParams,
} from '@/modules/dash/user/subscription/utils/plans';
import { pricingAction } from '../utils/pricingAction';

/**
 * Public plans. With several member tiers: subscription-style cards, Monthly /
 * Yearly tabs, and the marketing comparison table. No checkout here.
 * `?billing=monthly|yearly` (and optional `?plan=`) drive the interval like /subscription.
 */
export const usePublicPricing = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useAuth();
  const { plans, plansLoading, error } = useSelector((state) => state.userSubscriptions);
  const displayPlans = useMemo(() => plansForDisplay(plans), [plans]);
  const planOptions = useMemo(() => toMemberPlanOptions(displayPlans), [displayPlans]);
  const [chosenCycle, chooseCycle] = useBillingCycle({ planOptions, subscriptionPlan: null });
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedKey = planKeyFromParams(planOptions, readPlanParams(searchParams), null);
  const cycle = linkedKey ?? chosenCycle;
  const action = pricingAction(auth);
  const planLink = (tier, period) =>
    action.to === SUBSCRIPTION_PATH ? subscriptionPlanLink(SUBSCRIPTION_PATH, tier, period) : action.to;

  const comparison = useMemo(() => toPlanComparison(displayPlans), [displayPlans]);
  const pricingTiers = useMemo(() => toPricingTiers(displayPlans, comparison), [displayPlans, comparison]);
  const tierTabs = useMemo(() => toTierTabs(displayPlans, planOptions), [displayPlans, planOptions]);
  const multiTier = Boolean(tierTabs) || pricingTiers.length > 1;
  const cardLayout = Boolean(tierTabs);

  useEffect(() => {
    const option = planOptions?.[cycle];
    const canonical = option ? canonicalPlanParams(searchParams, option, { tier: !cardLayout }) : null;
    if (!canonical) return;
    if (cardLayout && readPlanParams(searchParams).plan) chooseCycle(cycle);
    setSearchParams(canonical, { replace: true });
  }, [planOptions, cycle, cardLayout, searchParams, setSearchParams, chooseCycle]);

  const setCycle = (next) => {
    if (!next || !planOptions?.[next]) return;
    chooseCycle(next);
    setSearchParams((prev) => withPlanParams(prev, planOptions[next], { tier: !cardLayout }), {
      replace: true,
    });
  };

  const plan = planOptions?.[cycle];
  const selectedTier = plan?.tier || tierTabs?.[0]?.tier || null;
  const shownPeriod = plan?.period || 'month';

  const periods = useMemo(
    () =>
      ['month', 'year'].filter((period) =>
        Object.values(planOptions || {}).some((option) => option.period === period),
      ),
    [planOptions],
  );

  const setPeriod = (period) => {
    if (!planOptions) return;
    const preferred = planKeyForTier(planOptions, selectedTier, period, null);
    const next =
      planOptions[preferred]?.period === period
        ? preferred
        : Object.keys(planOptions).find((key) => planOptions[key].period === period);
    if (next && next !== cycle) setCycle(next);
  };

  const selectTier = (tab) => {
    if (!tab?.available) return;
    const key = planKeyForTier(planOptions, tab.tier, shownPeriod, null) ?? tab.defaultKey;
    if (key && key !== cycle) setCycle(key);
  };

  const planCards = useMemo(() => {
    if (!tierTabs) return null;
    return tierTabs.map((tab) => {
      const key = planKeyForTier(planOptions, tab.tier, shownPeriod, null);
      const option = key ? planOptions[key] : null;
      return {
        tier: tab.tier,
        label: tab.label,
        key,
        plan: option,
        available: Boolean(option),
        selected: tab.tier === selectedTier,
        current: false,
        acting: false,
        buttonLabel: !option ? 'Coming soon' : action.label,
        disabled: !option,
        vatNote: vatNote(catalogueEntryFor(displayPlans, option?.code), comparison),
        panel: toTierPanel(comparison, tab.tier),
      };
    });
  }, [tierTabs, planOptions, shownPeriod, selectedTier, action.label, displayPlans, comparison]);

  const rows = useMemo(
    () => (multiTier ? marketingComparisonRows((tierTabs || pricingTiers).map((tier) => tier.tier)) : []),
    [multiTier, tierTabs, pricingTiers],
  );

  const load = useCallback(() => {
    dispatch(clearSubscriptionsError());
    dispatch(fetchPlans());
  }, [dispatch]);

  useEffect(load, [load]);

  return {
    loading: plansLoading && !planOptions,
    error: planOptions ? null : error,
    retry: load,
    planOptions,
    plan,
    features: planFeatures(displayPlans, plan),
    cycle,
    setCycle,
    multiTier,
    tiers: pricingTiers,
    tierTabs,
    selectedTier,
    selectTier,
    planCards,
    periods,
    shownPeriod,
    setPeriod,
    sharedFeatures: planFeatures(displayPlans, plan),
    rows,
    trialDays: Number.isInteger(displayPlans?.trialDays) ? displayPlans.trialDays : null,
    actionLabel: action.label,
    onAction: () => navigate(planLink(null, plan?.period)),
    onChooseTier: (tier) => navigate(planLink(tier?.tier, shownPeriod)),
    onCardAction: (key) => {
      const option = planOptions?.[key];
      if (!option) return;
      navigate(planLink(option.tier, option.period));
    },
  };
};
