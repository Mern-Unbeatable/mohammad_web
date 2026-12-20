import { useState } from "react";
import { useBillingPortal } from "@/modules/dash/user/subscription";
import {
  canCancelSubscription,
  canManageBillingSubscription,
  canResumeSubscription,
  renewActionLabel,
  subscriptionPeriodProgress,
  subscriptionRows,
  subscriptionStatusKey,
  withSubscriptionDefaults,
} from "../utils/subscription";
import { useCancelSubscription } from "./useCancelSubscription";
import { useResumeSubscription } from "./useResumeSubscription";
import { useLocale } from "@/i18n";
import { formatDate } from "@/shared/utils/dates/date";

/** View model for `SubscriptionDetailsCard`: detail rows, cancel flow and settings dialog. */
export function useSubscriptionCard(subscription) {
  const { dateLocale } = useLocale();
  const details = withSubscriptionDefaults(subscription);
  const statusKey = subscriptionStatusKey(details);
  const isTrial = statusKey === "TRIAL";
  const canCancel = canCancelSubscription(details);
  const cancel = useCancelSubscription({ canCancel });
  const canResume = canResumeSubscription(details);
  const resume = useResumeSubscription({ canResume });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const portal = useBillingPortal({ toastRefusals: true });

  return {
    canManageBilling: canManageBillingSubscription(details),
    portal,
    rows: subscriptionRows(details),
    periodProgress: subscriptionPeriodProgress(details),
    statusKey,
    isTrial,
    canCancel,
    renewLabel: renewActionLabel(details),
    cancelScheduled: Boolean(details.cancelAtPeriodEnd),
    accessUntil: details.accessAt
      ? formatDate(details.accessAt, { format: "long", locale: dateLocale, fallback: details.accessEndsAt })
      : details.accessEndsAt && details.accessEndsAt !== "—"
        ? details.accessEndsAt
        : null,
    cancel,
    canResume,
    resume,
    planName: details.planName !== "—" ? details.planName : null,
    amount: details.amount && details.amount !== "—" ? details.amount : null,
    settings: {
      open: settingsOpen,
      show: () => setSettingsOpen(true),
      hide: () => setSettingsOpen(false),
    },
  };
}
