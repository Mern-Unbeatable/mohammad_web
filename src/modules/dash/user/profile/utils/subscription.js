import { canManageBilling, canResume } from "@/modules/dash/user/subscription/utils/subscriptionStatus";
import {
  EMPTY_SUBSCRIPTION,
  EMPTY_VALUE,
  SUBSCRIPTION_CARD_STATUSES,
  SUBSCRIPTION_STATUS_CLASS,
  SUBSCRIPTION_STATUS_FALLBACK_CLASS,
} from "../constant/constants";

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

/** `fallback` when the field is missing or still the "—" default. */
const orPlaceholder = (value, fallback) =>
  !value || value === EMPTY_VALUE ? fallback : value;

const row = (icon, label, value, isStatus = false) => ({
  icon,
  label,
  value,
  isStatus,
});

/** Detail rows for the subscription card (`icon` key → Lucide in the card). */
export const subscriptionRows = (details) => {
  const key = subscriptionStatusKey(details);
  const isTrial = key === "TRIAL";
  const ended = hasSubscriptionEnded(details);
  const cancelling = Boolean(details.cancelAtPeriodEnd);
  const endDate = orPlaceholder(details.accessEndsAt || details.renewalDate, EMPTY_VALUE);

  // Trial / FREE has no Stripe billing yet — renewal, cycle, next charge, and
  // payment method stay empty in the API. Show trial end + clear placeholders.
  if (isTrial) {
    return [
      row("plan", "Plan Name", details.planName),
      row("status", "Status", details.status, true),
      row("start", "Start Date", details.startDate),
      row("trial", "Trial Ends", endDate),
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
      row("start", "Start Date", details.startDate),
      row("trial", "Trial Ended", endDate),
    ];
  }

  const endRow = (() => {
    if (ended) return row("access", "Access Ended", endDate);
    if (cancelling) {
      return details.isActive === false
        ? row("access", "Ends On", endDate)
        : row("access", "Access Until", endDate);
    }
    return row("renewal", "Renewal Date", details.renewalDate);
  })();

  return [
    row("plan", "Plan Name", details.planName),
    row("status", "Status", details.status, true),
    row("start", "Start Date", details.startDate),
    endRow,
    row("amount", "Amount", details.amount),
    row("cycle", "Billing Cycle", details.billingCycle),
    row("next", "Next Payment", ended || cancelling ? EMPTY_VALUE : details.nextPayment),
    row("method", "Payment Method", details.paymentMethod),
  ];
};
