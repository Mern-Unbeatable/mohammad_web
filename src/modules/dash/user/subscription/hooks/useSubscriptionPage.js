import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router';
import { toast } from 'react-hot-toast';
import { useLocale, useT } from '@/i18n';
import {
  fetchPlans,
  fetchMySubscription,
  clearCancellation,
  clearPlanChange,
  clearResumption,
  clearSubscriptionsError,
  toPlanComparison,
  toSubscriptionModel,
} from '@/features/dash/user/subscriptions';
import { fetchUserProfile, toProfilePageUser } from '@/features/dash/user/profile';
import {
  catalogueEntryFor,
  cycleKey,
  planFeatures,
  planKeyForTier,
  planKeyFromParams,
  readPlanParams,
  toMemberPlanOptions,
  toSubscribeSelection,
  toTierPanel,
  toTierTabs,
  vatNote,
  canonicalPlanParams,
  withPlanParams,
} from '../utils/plans';
import { resolveCheckoutError } from '../utils/checkout';
import {
  pendingPaymentNotice,
  planChangeSuccessMessage,
  resolvePlanChangeError,
} from '../utils/planChange';
import { cancellationOutcome, formatAccessDate, resolveCancelError } from '../utils/cancellation';
import { resolveResumeError, resumeOutcome } from '../utils/resume';
import { resolveBillingPortalError } from '../utils/billingPortal';
import {
  PLAN_ACTION,
  canCancel,
  canManageBilling,
  hasMembershipEnded,
  planActionFor,
  showCancelButton,
  subscribeLabel,
} from '../utils/subscriptionStatus';
import { LAYOUT_CLASSIC, LAYOUT_PARAM, SUBSCRIPTION_STATUS } from '../constant/constants';
import { plansForDisplay } from '../constant/demoPlans';
import { useBillingCycle } from './useBillingCycle';
import { useCheckoutReturn } from './useCheckoutReturn';
import { runCheckout } from './runCheckout';
import { runPlanChange } from './runPlanChange';
import { runCancellation } from './runCancellation';
import { runResume } from './runResume';
import { useBillingPortal } from './useBillingPortal';
import { featureDisplayLabel, planDisplayLabel, priceDisplayLabel } from '../utils/subscriptionCopy';

const planLabelFor = (planOptions, code) =>
  Object.values(planOptions || {}).find((option) => option.code === code)?.label;

/** Plans, current subscription, billing cycle, subscribe, change plan and cancel. */
export const useSubscriptionPage = () => {
  const t = useT();
  const { dateLocale } = useLocale();
  const dispatch = useDispatch();
  const vatFormat = (price, rate) => t('pricing.vatNote', { price, rate });
  const {
    plans,
    plansLoading,
    saving,
    subscription,
    loading,
    error,
    checkoutError,
    planChangeError,
    planChange,
    cancelError,
    cancellation,
    resumeError,
    resumption,
    portalError,
  } = useSelector((state) => state.userSubscriptions);
  const { user } = useSelector((state) => state.userProfile);
  const profileUser = useMemo(() => toProfilePageUser(user), [user]);
  const displayPlans = useMemo(() => plansForDisplay(plans), [plans]);
  const planOptions = useMemo(() => toMemberPlanOptions(displayPlans), [displayPlans]);
  const currentSub = useMemo(
    () => toSubscriptionModel(subscription || profileUser?.raw?.subscription),
    [subscription, profileUser],
  );
  // Key of the member's own plan among the offered options (selects its tier on load).
  const currentKey = useMemo(() => {
    const match = Object.values(planOptions || {}).find(
      (option) => option.code && option.code === currentSub?.planCode,
    );
    return match ? cycleKey(match.id) : null;
  }, [planOptions, currentSub?.planCode]);
  const [chosenCycle, chooseCycle] = useBillingCycle({
    planOptions,
    subscriptionPlan: currentSub?.plan,
    currentKey,
  });
  // `?plan=standard&billing=yearly` selects a tab and interval, and follows every choice made here.
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedKey = planKeyFromParams(planOptions, readPlanParams(searchParams), currentKey);
  const cycle = linkedKey ?? chosenCycle;
  // Several tiers: one card per tier, so the address bar keeps only `billing`.
  const tierTabs = useMemo(() => toTierTabs(displayPlans, planOptions), [displayPlans, planOptions]);
  const cardLayout = Boolean(tierTabs) && searchParams.get(LAYOUT_PARAM) !== LAYOUT_CLASSIC;
  useEffect(() => {
    const option = planOptions?.[cycle];
    const canonical = option ? canonicalPlanParams(searchParams, option, { tier: !cardLayout }) : null;
    if (!canonical) return;
    // Moving `plan` out of the URL: keep the selection in page state so the page does not change.
    if (cardLayout && readPlanParams(searchParams).plan) chooseCycle(cycle);
    setSearchParams(canonical, { replace: true });
  }, [planOptions, cycle, cardLayout, searchParams, setSearchParams, chooseCycle]);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmChangeOpen, setConfirmChangeOpen] = useState(false);
  const [confirmResumeOpen, setConfirmResumeOpen] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [changing, setChanging] = useState(false);
  const [changeKey, setChangeKey] = useState(null);
  // Card whose button was pressed: it alone shows the busy state (the highlighted card may be another one).
  const [actingKey, setActingKey] = useState(null);

  useEffect(() => {
    dispatch(clearSubscriptionsError());
    dispatch(clearPlanChange());
    dispatch(clearCancellation());
    dispatch(clearResumption());
    dispatch(fetchPlans());
    dispatch(fetchMySubscription());
  }, [dispatch]);

  // Separate so the profile arriving doesn't refetch the plans and subscription a second time.
  useEffect(() => {
    if (!user) dispatch(fetchUserProfile());
  }, [dispatch, user]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  // Coming back from Stripe with the browser's Back button restores this page from cache.
  useEffect(() => {
    const onPageShow = (event) => {
      if (event.persisted) setRedirecting(false);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  useCheckoutReturn();

  const plan = planOptions?.[cycle];
  const comparison = useMemo(() => toPlanComparison(displayPlans), [displayPlans]);
  const planTier = plan?.tier || null;
  const planPanel = useMemo(() => toTierPanel(comparison, planTier), [comparison, planTier]);
  const currentPlanOption = Object.values(planOptions || {}).find(
    (option) => option.code && option.code === currentSub?.planCode,
  );
  const paymentConfigured = displayPlans?.paymentConfigured !== false;
  const planAction = planActionFor(currentSub, cycle, plan);
  const cancellable = canCancel(currentSub);
  const billingPortal = useBillingPortal();
  const busy = saving || redirecting || changing || billingPortal.redirecting;

  const setCycle = (next) => {
    if (checkoutError || planChangeError || cancelError || resumeError || portalError) dispatch(clearSubscriptionsError());
    chooseCycle(next);
    setSearchParams((prev) => withPlanParams(prev, planOptions?.[next], { tier: !cardLayout }), { replace: true });
  };

  // Tier selector: only present when the backend lists more than one tier.
  const selectedTier = plan?.tier || null;
  const currentTier = (currentKey && planOptions?.[currentKey]?.tier) || null;
  const intervalOptions =
    tierTabs && selectedTier
      ? Object.fromEntries(
          Object.entries(planOptions || {}).filter(([, option]) => option.tier === selectedTier),
        )
      : planOptions;
  const selectTier = (tab) => {
    if (busy || !tab?.available || tab.tier === selectedTier) return;
    setCycle(planKeyForTier(planOptions, tab.tier, plan?.period, currentKey) ?? tab.defaultKey);
  };

  const startCheckout = async (target = plan, targetKey = cycle) => {
    const outcome = await runCheckout({
      dispatch,
      selection: toSubscribeSelection(target, targetKey),
      redirect: (url) => {
        setRedirecting(true);
        toast(t('dash.subscriptionPage.toast.redirecting'));
        window.location.assign(url);
      },
    });
    if (outcome.status === 'failed' && !outcome.refused) toast.error(outcome.message);
  };

  // The plan a confirmed change switches to: the one whose button opened the dialog.
  const changePlan = planOptions?.[changeKey] ?? plan;

  const applyPlanChange = async () => {
    if (busy) return;
    if (!changePlan?.code) {
      toast.error(t('dash.subscriptionPage.toast.cannotChange'));
      return;
    }
    setChanging(true);
    const outcome = await runPlanChange({ dispatch, planCode: changePlan.code });
    setChanging(false);
    if (outcome.status === 'skipped') return;
    setConfirmChangeOpen(false);
    const success = planChangeSuccessMessage(outcome.change, planDisplayLabel(t, changePlan.label), t);
    if (success) {
      toast.success(success);
      dispatch(fetchUserProfile());
    }
  };

  // What a plan's button does (checkout, change or resume), selecting that plan first.
  const runPlanAction = (key) => {
    const target = planOptions?.[key];
    if (!target || busy || !paymentConfigured) return;
    const action = planActionFor(currentSub, key, target);
    setActingKey(key);
    if (key !== cycle) setCycle(key);
    if (action === PLAN_ACTION.CHECKOUT) void startCheckout(target, key);
    else if (action === PLAN_ACTION.CHANGE) {
      setChangeKey(key);
      setConfirmChangeOpen(true);
    } else if (action === PLAN_ACTION.KEEP) setConfirmResumeOpen(true);
  };
  const onPrimaryAction = () => runPlanAction(cycle);

  // Resume is only offered for a resumable scheduled cancellation (backend state).
  const confirmResume = async () => {
    if (planAction !== PLAN_ACTION.KEEP || busy) return;
    const outcome = await runResume({ dispatch });
    if (outcome.status === 'skipped') return;
    setConfirmResumeOpen(false);
    if (outcome.status === 'done' && outcome.outcome?.kind === 'resumed') toast.success(outcome.outcome.message);
  };

  // Backend state only: `cancelAtPeriodEnd` stays set after reloads, including for PAST_DUE.
  const cancelRequested = Boolean(currentSub?.cancelAtPeriodEnd);

  const openCancel = () => {
    if (cancelRequested || busy) return;
    setActingKey(null);
    setConfirmCancelOpen(true);
  };

  // The outcome (status and effective date) is shown in the notice from the
  // backend-confirmed subscription; refusals are shown there too.
  const confirmCancel = async () => {
    if (!cancellable || busy) return;
    const outcome = await runCancellation({ dispatch });
    if (outcome.status !== 'skipped') setConfirmCancelOpen(false);
  };

  // The portal changes nothing here; it only needs the plan card to be idle.
  const manageBilling = () => {
    if (busy) return;
    setActingKey(null);
    void billingPortal.open();
  };

  const notice = (() => {
    if (portalError) return { tone: 'danger', text: resolveBillingPortalError(portalError, t).message };
    if (resumeError) return { tone: 'danger', text: resolveResumeError(resumeError, t).message };
    const resumed = resumeOutcome(resumption, t, dateLocale);
    if (resumed) return { tone: resumed.tone, text: resumed.message };
    if (cancelError) return { tone: 'danger', text: resolveCancelError(cancelError, t).message };
    const cancelled = cancellationOutcome(cancellation, t, dateLocale);
    if (cancelled) return { tone: cancelled.tone, text: cancelled.message };
    if (planChangeError) return { tone: 'danger', text: resolvePlanChangeError(planChangeError, t).message };
    const pending = pendingPaymentNotice(
      planChange,
      planDisplayLabel(t, planLabelFor(planOptions, planChange?.planCode)) || t('dash.subscriptionPage.theNewPlan'),
      t,
    );
    if (pending) return pending;
    if (checkoutError) return { tone: 'danger', text: resolveCheckoutError(checkoutError, t, dateLocale).message };
    return null;
  })();

  const primaryLabel = (() => {
    if (redirecting) return t('dash.subscriptionPage.redirecting');
    if (changing) return t('dash.subscriptionPage.updating');
    return subscribeLabel({ sub: currentSub, cycle, plan }, t);
  })();

  // Card layout: one card per tier, each priced at the interval on screen (its own plan when the
  // tier doesn't sell that interval). Every card acts on its own plan; the selected one keeps the busy label.
  const shownPeriod = plan?.period || null;
  const periods = ['month', 'year'].filter((period) =>
    Object.values(planOptions || {}).some((option) => option.period === period),
  );
  const setPeriod = (period) => {
    if (busy || !planOptions) return;
    const preferred = planKeyForTier(planOptions, selectedTier, period, currentKey);
    const next =
      planOptions[preferred]?.period === period
        ? preferred
        : Object.keys(planOptions).find((key) => planOptions[key].period === period);
    if (next && next !== cycle) setCycle(next);
  };
  const planCards = tierTabs
    ? tierTabs.map((tab) => {
        const key = planKeyForTier(planOptions, tab.tier, shownPeriod, currentKey);
        const option = key ? planOptions[key] : null;
        const selected = tab.tier === selectedTier;
        const acting = Boolean(key) && key === (changing ? changeKey : actingKey);
        return {
          tier: tab.tier,
          label: tab.label,
          key,
          plan: option,
          available: Boolean(option),
          selected,
          current: tab.tier === currentTier,
          acting,
          // Temporary marketing state — re-enable + restore labels when paid plans launch.
          buttonLabel: !option ? t('pricing.actions.comingSoon') : t('dash.subscriptionPage.upcoming'),
          disabled: true,
          vatNote: vatNote(catalogueEntryFor(displayPlans, option?.code), comparison, vatFormat),
          panel: toTierPanel(comparison, tab.tier),
        };
      })
    : null;

  return {
    // Cards are the default with several tiers; `?layout=classic` shows the previous tabs-and-panel design.
    cardLayout,
    sharedFeatures: planFeatures(displayPlans, plan),
    planCards,
    periods,
    shownPeriod,
    setPeriod,
    runPlanAction,
    showBanner: Boolean(loading || profileUser),
    currentSub,
    trialDaysLeft: currentSub?.trialDaysLeft ?? profileUser?.trialDaysLeft ?? 0,
    paymentConfigured,
    plansLoading: plansLoading && !planOptions,
    planOptions,
    intervalOptions,
    tierTabs,
    selectedTier,
    currentTier,
    selectTier,
    plan,
    planVatNote: vatNote(catalogueEntryFor(displayPlans, plan?.code), comparison, vatFormat),
    features: [
      ...planFeatures(displayPlans, plan).map((feature) => featureDisplayLabel(t, null, feature)),
      ...(plan?.tier
        ? (comparison?.usageLimits || []).map((metric) => {
            const limit = metric.limits?.[plan.tier];
            const label = featureDisplayLabel(t, metric.key, metric.label);
            const value =
              limit == null
                ? t('dash.subscriptionPage.usage.unlimited')
                : t('dash.subscriptionPage.usage.upTo', { count: limit });
            return t('dash.subscriptionPage.usage.line', { label, value });
          })
        : []),
    ],
    // Right-hand plan details: depends on the tier only, so the Monthly/Yearly toggle never changes it.
    planPanel,
    cycle,
    setCycle,
    saving: busy,
    planAction,
    alreadyOnPlan: planAction === PLAN_ACTION.CURRENT,
    subscribeDisabled: planAction === PLAN_ACTION.CURRENT || !paymentConfigured,
    subscribeLabel: primaryLabel,
    checkoutNotice: notice,
    startCheckout: onPrimaryAction,
    confirmChangeOpen,
    changeTarget: changePlan,
    // Monthly ↔ yearly restarts the billing period, which Stripe bills differently from a same-interval change.
    changeIsIntervalSwitch: Boolean(
      currentPlanOption?.period && changePlan?.period && currentPlanOption.period !== changePlan.period,
    ),
    currentPlanLabel: planLabelFor(planOptions, currentSub?.planCode) || null,
    closeChange: () => {
      if (!busy) setConfirmChangeOpen(false);
    },
    confirmChange: applyPlanChange,
    showCancel: cancellable && showCancelButton(currentSub) && !cancelRequested,
    membershipEnded: hasMembershipEnded(currentSub),
    isTrial: currentSub?.status === SUBSCRIPTION_STATUS.TRIAL,
    isPastDue: currentSub?.status === SUBSCRIPTION_STATUS.PAST_DUE,
    cancelAccessUntil: formatAccessDate(currentSub?.accessEndsAt, dateLocale) || null,
    confirmResumeOpen,
    resumePlanLabel: planLabelFor(planOptions, currentSub?.planCode) || null,
    resumePrice: currentPlanOption?.fullPrice ? priceDisplayLabel(t, currentPlanOption.fullPrice) : null,
    resumeAccessUntil: formatAccessDate(currentSub?.accessEndsAt, dateLocale) || null,
    closeResume: () => {
      if (!busy) setConfirmResumeOpen(false);
    },
    confirmResume,
    confirmCancelOpen,
    openCancel,
    closeCancel: () => {
      if (!busy) setConfirmCancelOpen(false);
    },
    confirmCancel,
    showBilling: canManageBilling(currentSub),
    billingOpening: billingPortal.opening,
    manageBilling,
  };
};
