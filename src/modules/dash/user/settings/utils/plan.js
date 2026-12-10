import { PLAN_TIERS, planTier } from "@/shared/utils/plan/planTier";

const isTrial = (subscription) =>
  String(subscription?.statusKey || "").toUpperCase() === "TRIAL" || !subscription?.planCode;

/** Content for the cover: the tier's look plus a title and a line under it. Trials are Basic. */
export const planCover = (subscription) => {
  const theme = PLAN_TIERS[planTier(subscription) ?? "BASIC"];
  const trial = isTrial(subscription);
  const cycle = subscription?.billingCycle;
  const hasCycle = cycle && cycle !== "—";
  return {
    ...theme,
    title: trial ? "Free for 1 Year" : `Lab Unity ${theme.label}`,
    subtitle: trial
      ? "Choose a plan any time to keep your access."
      : hasCycle
        ? `${cycle} membership`
        : "Membership",
    status: subscription?.status && subscription.status !== "—" ? subscription.status : null,
  };
};
