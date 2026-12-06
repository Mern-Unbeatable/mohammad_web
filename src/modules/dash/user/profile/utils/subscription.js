import {
  EMPTY_SUBSCRIPTION,
  EMPTY_VALUE,
  PAID_MEMBERSHIP_STATUSES,
  SUBSCRIPTION_STATUS_CLASS,
  SUBSCRIPTION_STATUS_FALLBACK_CLASS,
} from "../constant/constants";

/** The profile page shows the card only for members with a paid / trial status. */
export const showsSubscriptionCard = (user) =>
  Boolean(user?.subscription) && PAID_MEMBERSHIP_STATUSES.includes(user?.membershipStatus);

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
  const cancelling = Boolean(details.cancelAtPeriodEnd);

  // Trial / FREE has no Stripe billing yet — renewal, cycle, next charge, and
  // payment method stay empty in the API. Show trial end + clear placeholders.
  if (isTrial) {
    return [
      row("plan", "Plan Name", details.planName),
      row("status", "Status", details.status, true),
      row("start", "Start Date", details.startDate),
      row(
        "trial",
        "Trial Ends",
        orPlaceholder(details.accessEndsAt || details.renewalDate, EMPTY_VALUE),
      ),
      row("amount", "Amount", details.amount),
      row("cycle", "Billing Cycle", orPlaceholder(details.billingCycle, "Not billed yet")),
      row("next", "Next Payment", "After you subscribe"),
      row("method", "Payment Method", orPlaceholder(details.paymentMethod, "None (trial)")),
    ];
  }

  return [
    row("plan", "Plan Name", details.planName),
    row("status", "Status", details.status, true),
    row("start", "Start Date", details.startDate),
    row(
      cancelling ? "access" : "renewal",
      cancelling ? "Access Until" : "Renewal Date",
      cancelling
        ? details.accessEndsAt || details.renewalDate
        : details.renewalDate,
    ),
    row("amount", "Amount", details.amount),
    row("cycle", "Billing Cycle", details.billingCycle),
    row("next", "Next Payment", cancelling ? "—" : details.nextPayment),
    row("method", "Payment Method", details.paymentMethod),
  ];
};
