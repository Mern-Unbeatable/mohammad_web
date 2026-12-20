import { DEFAULT_TRIAL_DAYS } from "@/components/navigation/constant/constants";
import { canManageBilling, canResume } from "@/modules/dash/user/subscription/utils/subscriptionStatus";
import { toDate } from "@/shared/utils/dates/date";
import {
  EMPTY_SUBSCRIPTION,
  EMPTY_VALUE,
  SUBSCRIPTION_CARD_STATUSES,
  SUBSCRIPTION_STATUS_CLASS,
  SUBSCRIPTION_STATUS_FALLBACK_CLASS,
} from "../constant/constants";

const MS_PER_DAY = 86_400_000;

/** The profile page shows the card for any trial / paid membership, including ended or overdue ones. */
export const showsSubscriptionCard = (user) =>
  Boolean(user?.subscription) && SUBSCRIPTION_CARD_STATUSES.includes(user?.membershipStatus);

/** Subscription with "—" for every missing field. */
export const withSubscriptionDefaults = (subscription) => ({
  ...EMPTY_SUBSCRIPTION,
  ...(subscription || {}),
});

export const subscriptionStatusKey = (details) =>
  String(details.statusKey || details.status || "").toUpperCase();

/** Active or trial plans that are not already set to end. */
export const canCancelSubscription = (details) => {
  const key = subscriptionStatusKey(details);
  return (key === "ACTIVE" || key === "TRIAL") && !details.cancelAtPeriodEnd;
};

/** A scheduled cancellation the member can undo (same rule as the subscription page). */
export const canResumeSubscription = (details) =>
  canResume({
    status: subscriptionStatusKey(details),
    cancelAtPeriodEnd: details.cancelAtPeriodEnd,
    isActive: details.isActive,
    plan: details.plan,
    planCode: details.planCode,
    paymentMethod: details.paymentMethod,
  });

/** A Stripe billing account exists to manage (same rule as the subscription page). */
export const canManageBillingSubscription = (details) =>
  canManageBilling({ paymentMethod: details.paymentMethod });

/** Expired, or cancelled with access already over. */
export const hasSubscriptionEnded = (details) => {
  const key = subscriptionStatusKey(details);
  return key === "EXPIRED" || (key === "CANCELLED" && details.isActive === false);
};

/** Link to the membership page in place of Cancel, or null while Cancel applies. */
export const renewActionLabel = (details) => {
  if (hasSubscriptionEnded(details)) {
    return details.trialEnded ? "Choose a plan" : "Renew membership";
  }
  if (subscriptionStatusKey(details) === "PAST_DUE" && !details.cancelAtPeriodEnd) {
    return "View membership";
  }
  return null;
};

export const subscriptionStatusClass = (statusKey) =>
  SUBSCRIPTION_STATUS_CLASS[statusKey] || SUBSCRIPTION_STATUS_FALLBACK_CLASS;

/**
 * Remaining-time bar for an active trial or paid period (same shape as the
 * sidebar trial card). `null` when ended / overdue / dates missing.
 */
export const subscriptionPeriodProgress = (details, now = Date.now()) => {
  const key = subscriptionStatusKey(details);
  if (key === "EXPIRED" || key === "PAST_DUE") return null;

  if (key === "TRIAL") {
    const total = details.trialDaysTotal || DEFAULT_TRIAL_DAYS;
    const left = Math.max(0, details.trialDaysLeft ?? 0);
    if (!total) return null;
    const remainingPercent = Math.min(100, Math.max(0, (left / total) * 100));
    return { total, left, remainingPercent, label: "trial" };
  }

  const start = toDate(details.periodStartAt);
  const end = toDate(details.periodEndAt);
  if (!start || !end || end.getTime() <= start.getTime()) return null;

  const totalMs = end.getTime() - start.getTime();
  const leftMs = Math.max(0, end.getTime() - now);
  const total = Math.max(1, Math.round(totalMs / MS_PER_DAY));
  const left = Math.max(0, Math.ceil(leftMs / MS_PER_DAY));
  const remainingPercent = Math.min(100, Math.max(0, (leftMs / totalMs) * 100));
  return { total, left, remainingPercent, label: "period" };
};

/** `fallback` when the field is missing or still the "—" default. */
const orPlaceholder = (value, fallback) =>
  !value || value === EMPTY_VALUE ? fallback : value;

const row = (icon, label, value, isStatus = false, at = null) => ({
  icon,
  label,
  value,
  isStatus,
  at,
});

/** Detail rows for the subscription card (`icon` key → Lucide in the card). */
export const subscriptionRows = (details) => {
  const key = subscriptionStatusKey(details);
  const isTrial = key === "TRIAL";
  const ended = hasSubscriptionEnded(details);
  const cancelling = Boolean(details.cancelAtPeriodEnd);
  const endDate = orPlaceholder(details.accessEndsAt || details.renewalDate, EMPTY_VALUE);
  const endAt = details.accessAt || details.renewalAt || null;

  // Trial / FREE has no Stripe billing yet — renewal, cycle, next charge, and
  // payment method stay empty in the API. Show trial end + clear placeholders.
  if (isTrial) {
    return [
      row("plan", "Plan Name", details.planName),
      row("status", "Status", details.status, true),
      row("start", "Start Date", details.startDate, false, details.startAt),
      row("trial", "Trial Ends", endDate, false, endAt),
      row("amount", "Amount", details.amount),
      row("cycle", "Billing Cycle", orPlaceholder(details.billingCycle, "Not billed yet")),
      row("next", "Next Payment", "After you subscribe"),
      row("method", "Payment Method", orPlaceholder(details.paymentMethod, "None (trial)")),
    ];
  }

  // Nothing was ever billed, so only the trial dates apply.
  if (details.trialEnded) {
    return [
      row("plan", "Plan Name", details.planName),
      row("status", "Status", details.status, true),
      row("start", "Start Date", details.startDate, false, details.startAt),
      row("trial", "Trial Ended", endDate, false, endAt),
    ];
  }

  const endRow = (() => {
    if (ended) return row("access", "Access Ended", endDate, false, endAt);
    if (cancelling) {
      return details.isActive === false
        ? row("access", "Ends On", endDate, false, endAt)
        : row("access", "Access Until", endDate, false, endAt);
    }
    return row("renewal", "Renewal Date", details.renewalDate, false, details.renewalAt);
  })();

  return [
    row("plan", "Plan Name", details.planName),
    row("status", "Status", details.status, true),
    row("start", "Start Date", details.startDate, false, details.startAt),
    endRow,
    row("amount", "Amount", details.amount),
    row("cycle", "Billing Cycle", details.billingCycle),
    row("next", "Next Payment", ended || cancelling ? EMPTY_VALUE : details.nextPayment, false, ended || cancelling ? null : details.nextPaymentAt),
    row("method", "Payment Method", details.paymentMethod),
  ];
};
