import { Crown, Sparkles, Zap } from "lucide-react";

/**
 * Cover colours per tier, the same as the plan cards on /subscription: blue (Basic),
 * magenta (Standard) and orange (Premium).
 */
export const PLAN_COVER = {
  BASIC: {
    label: "Basic",
    Icon: Zap,
    gradient: "from-[#0b4f94] via-[#0876c4] to-[#0a90dc]",
  },
  STANDARD: {
    label: "Standard",
    Icon: Sparkles,
    gradient: "from-[#8f1f7e] via-[#c2185b] to-[#e8236d]",
  },
  PREMIUM: {
    label: "Premium",
    Icon: Crown,
    gradient: "from-[#c9560c] via-[#ee7f12] to-[#f59a1c]",
  },
};

/**
 * Tier behind a subscription, read from its plan code (`MEMBER_STANDARD_MONTHLY`).
 * The original plan codes (`MEMBER_MONTHLY`) and trials are Basic.
 */
export const planTier = (subscription) => {
  const code = String(subscription?.planCode || "").toUpperCase();
  if (code.includes("PREMIUM")) return "PREMIUM";
  if (code.includes("STANDARD")) return "STANDARD";
  return "BASIC";
};

const isTrial = (subscription) =>
  String(subscription?.statusKey || "").toUpperCase() === "TRIAL" || !subscription?.planCode;

/** Content for the cover: theme plus a title and a line under it. */
export const planCover = (subscription) => {
  const theme = PLAN_COVER[planTier(subscription)];
  const trial = isTrial(subscription);
  const cycle = subscription?.billingCycle;
  const hasCycle = cycle && cycle !== "—";
  return {
    ...theme,
    title: trial ? "Free trial" : `Lab Unity ${theme.label}`,
    subtitle: trial
      ? "Choose a plan any time to keep your access."
      : hasCycle
        ? `${cycle} membership`
        : "Membership",
    status: subscription?.status && subscription.status !== "—" ? subscription.status : null,
  };
};
