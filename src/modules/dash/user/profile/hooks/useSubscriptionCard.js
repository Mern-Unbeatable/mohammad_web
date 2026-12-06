import { useState } from "react";
import {
  canCancelSubscription,
  renewActionLabel,
  subscriptionRows,
  subscriptionStatusKey,
  withSubscriptionDefaults,
} from "../utils/subscription";
import { useCancelSubscription } from "./useCancelSubscription";

/** View model for `SubscriptionDetailsCard`: detail rows, cancel flow and billing modal. */
export function useSubscriptionCard(subscription) {
  const details = withSubscriptionDefaults(subscription);
  const statusKey = subscriptionStatusKey(details);
  const isTrial = statusKey === "TRIAL";
  const canCancel = canCancelSubscription(details);
  const cancel = useCancelSubscription({ canCancel });
  const [billingOpen, setBillingOpen] = useState(false);

  return {
    rows: subscriptionRows(details),
    statusKey,
    isTrial,
    canCancel,
    renewLabel: renewActionLabel(details),
    cancelScheduled: Boolean(details.cancelAtPeriodEnd),
    accessUntil: details.accessEndsAt && details.accessEndsAt !== "—" ? details.accessEndsAt : null,
    cancel,
    billing: {
      open: billingOpen,
      show: () => setBillingOpen(true),
      hide: () => setBillingOpen(false),
    },
  };
}
