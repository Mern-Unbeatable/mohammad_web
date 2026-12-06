import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import {
  fetchPlans,
  fetchMySubscription,
  clearCancellation,
  clearPlanChange,
  clearSubscriptionsError,
  toSubscriptionModel,
} from '@/features/dash/user/subscriptions';
import { fetchUserProfile, toProfilePageUser } from '@/features/dash/user/profile';
import { planFeatures, toPlanOptions, toSubscribeSelection } from '../utils/plans';
import { resolveCheckoutError } from '../utils/checkout';
import {
  pendingPaymentNotice,
  planChangeSuccessMessage,
  resolvePlanChangeError,
} from '../utils/planChange';
import { cancellationOutcome, formatAccessDate, resolveCancelError } from '../utils/cancellation';
import {
  PLAN_ACTION,
  canCancel,
  hasMembershipEnded,
  planActionFor,
  showCancelButton,
  subscribeLabel,
} from '../utils/subscriptionStatus';
import { SUBSCRIPTION_STATUS } from '../constant/constants';
import { useBillingCycle } from './useBillingCycle';
import { useCheckoutReturn } from './useCheckoutReturn';
import { runCheckout } from './runCheckout';
import { runPlanChange } from './runPlanChange';
import { runCancellation } from './runCancellation';

const REDIRECTING_LABEL = 'Redirecting to secure checkout…';
const CHANGING_LABEL = 'Updating your plan…';

const planLabelFor = (planOptions, code) =>
  Object.values(planOptions || {}).find((option) => option.code === code)?.label;

/** Plans, current subscription, billing cycle, subscribe, change plan and cancel. */
export const useSubscriptionPage = () => {
  const dispatch = useDispatch();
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
  } = useSelector((state) => state.userSubscriptions);
  const { user } = useSelector((state) => state.userProfile);
  const profileUser = useMemo(() => toProfilePageUser(user), [user]);
  const planOptions = useMemo(() => toPlanOptions(plans), [plans]);
  const currentSub = useMemo(
    () => toSubscriptionModel(subscription || profileUser?.raw?.subscription),
    [subscription, profileUser],
  );
  const [cycle, chooseCycle] = useBillingCycle({ planOptions, subscriptionPlan: currentSub?.plan });
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmChangeOpen, setConfirmChangeOpen] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    dispatch(clearSubscriptionsError());
    dispatch(clearPlanChange());
    dispatch(clearCancellation());
    dispatch(fetchPlans());
    dispatch(fetchMySubscription());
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
  const paymentConfigured = plans?.paymentConfigured !== false;
  const planAction = planActionFor(currentSub, cycle, plan);
  const cancellable = canCancel(currentSub);
  const busy = saving || redirecting || changing;

  const setCycle = (next) => {
    if (checkoutError || planChangeError || cancelError) dispatch(clearSubscriptionsError());
    chooseCycle(next);
  };

  const startCheckout = async () => {
    const outcome = await runCheckout({
      dispatch,
      selection: toSubscribeSelection(plan, cycle),
      redirect: (url) => {
        setRedirecting(true);
        toast('Redirecting to Stripe Checkout…');
        window.location.assign(url);
      },
    });
    if (outcome.status === 'failed' && !outcome.refused) toast.error(outcome.message);
  };

  const applyPlanChange = async () => {
    if (busy) return;
    if (!plan?.code) {
      toast.error('This plan cannot be changed right now. Refresh the page and try again.');
      return;
    }
    setChanging(true);
    const outcome = await runPlanChange({ dispatch, planCode: plan.code });
    setChanging(false);
    if (outcome.status === 'skipped') return;
    setConfirmChangeOpen(false);
    const success = planChangeSuccessMessage(outcome.change, plan.label);
    if (success) {
      toast.success(success);
      dispatch(fetchUserProfile());
    }
  };

  const onPrimaryAction = () => {
    if (!plan || busy || !paymentConfigured) return;
    if (planAction === PLAN_ACTION.CHECKOUT) void startCheckout();
    else if (planAction === PLAN_ACTION.CHANGE) setConfirmChangeOpen(true);
    else if (planAction === PLAN_ACTION.KEEP) void applyPlanChange();
  };

  // Backend state only: `cancelAtPeriodEnd` stays set after reloads, including for PAST_DUE.
  const cancelRequested = Boolean(currentSub?.cancelAtPeriodEnd);

  const openCancel = () => {
    if (cancelRequested || busy) return;
    setConfirmCancelOpen(true);
  };

  // The outcome (status and effective date) is shown in the notice from the
  // backend-confirmed subscription; refusals are shown there too.
  const confirmCancel = async () => {
    if (!cancellable || busy) return;
    const outcome = await runCancellation({ dispatch });
    if (outcome.status !== 'skipped') setConfirmCancelOpen(false);
  };

  const notice = (() => {
    if (cancelError) return { tone: 'danger', text: resolveCancelError(cancelError).message };
    const cancelled = cancellationOutcome(cancellation);
    if (cancelled) return { tone: cancelled.tone, text: cancelled.message };
    if (planChangeError) return { tone: 'danger', text: resolvePlanChangeError(planChangeError).message };
    const pending = pendingPaymentNotice(planChange, planLabelFor(planOptions, planChange?.planCode));
    if (pending) return pending;
    if (checkoutError) return { tone: 'danger', text: resolveCheckoutError(checkoutError).message };
    return null;
  })();

  const primaryLabel = (() => {
    if (redirecting) return REDIRECTING_LABEL;
    if (changing) return CHANGING_LABEL;
    return subscribeLabel({ sub: currentSub, cycle, plan });
  })();

  return {
    showBanner: Boolean(loading || profileUser),
    currentSub,
    trialDaysLeft: currentSub?.trialDaysLeft ?? profileUser?.trialDaysLeft ?? 0,
    paymentConfigured,
    plansLoading: plansLoading && !planOptions,
    planOptions,
    plan,
    features: planFeatures(plans, plan),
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
    changeTarget: plan,
    currentPlanLabel: planLabelFor(planOptions, currentSub?.planCode) || null,
    closeChange: () => {
      if (!busy) setConfirmChangeOpen(false);
    },
    confirmChange: applyPlanChange,
    showCancel: cancellable && showCancelButton(currentSub) && !cancelRequested,
    membershipEnded: hasMembershipEnded(currentSub),
    isTrial: currentSub?.status === SUBSCRIPTION_STATUS.TRIAL,
    isPastDue: currentSub?.status === SUBSCRIPTION_STATUS.PAST_DUE,
    cancelAccessUntil: formatAccessDate(currentSub?.accessEndsAt) || null,
    confirmCancelOpen,
    openCancel,
    closeCancel: () => {
      if (!busy) setConfirmCancelOpen(false);
    },
    confirmCancel,
  };
};
